// Turns the hand-written Markdown in content/ into what the Astro pages read:
//
//   content/posts/<category>/<slug>/index.md  ->  src/content/posts/<slug>.md
//   content/guides/<topic>/**/*.md            ->  src/generated/guides/*.md
//   images referenced by either               ->  public/media/<same path>
//
// Source files stay GitHub-friendly (a leading "# Title", relative image paths,
// relative links to sibling .md files). This step strips the H1, points images
// at /media/, and turns .md links into site routes. All outputs are gitignored.
import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";

const root = process.cwd();
const contentDir = path.join(root, "content");
const postsOut = path.join(root, "src/content/posts");
const guidesOut = path.join(root, "src/generated/guides");
const mediaOut = path.join(root, "public/media");

// Slugs become filenames and URL segments, so keep them to a safe charset.
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slugify = (v) =>
  String(v ?? "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

async function walk(dir) {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (e.name.endsWith(".md")) out.push(path.relative(contentDir, p).split(path.sep).join("/"));
  }
  return out;
}

function fail(file, message) {
  throw new Error(`content/${file}: ${message}`);
}

function checkSlug(file, slug) {
  if (!SLUG_PATTERN.test(slug)) fail(file, `invalid slug "${slug}" (use lowercase-with-hyphens)`);
  return slug;
}

function toDateString(value) {
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value);
}

async function readDoc(file) {
  const { data, content } = matter(await fs.readFile(path.join(contentDir, file), "utf8"));
  return { file, data, body: content.trim() };
}

function readPost({ file, data, body }) {
  // content/posts/<category>/<slug>/index.md, or <category>/<slug>.md
  const parts = file.split("/");
  const category = parts.length > 2 ? parts[1] : undefined;
  const base = path.posix.basename(file, ".md");
  const slug = checkSlug(file, data.slug ?? (base === "index" ? parts.at(-2) : base));
  for (const field of ["title", "description", "date"]) {
    if (!data[field]) fail(file, `missing "${field}"`);
  }
  return { kind: "post", file, data, body, slug, category, route: `/posts/${slug}/` };
}

function readGuide({ file, data, body }) {
  for (const field of ["title", "description", "topic", "date"]) {
    if (!data[field]) fail(file, `missing "${field}"`);
  }
  const topicSlug = checkSlug(file, slugify(data.topic));
  const groupSlug = data.group ? checkSlug(file, slugify(data.group)) : undefined;
  const slug = checkSlug(file, data.slug ?? slugify(path.posix.basename(file, ".md")));
  // A guide whose pages declare a group renders as a two-level tree: each group
  // is a module with its own URL segment between the topic and the page.
  const route = groupSlug
    ? `/guides/${topicSlug}/${groupSlug}/${slug}/`
    : `/guides/${topicSlug}/${slug}/`;
  return { kind: "guide", file, data, body, slug, topicSlug, groupSlug, route };
}

// Copies a relative image into public/media/ and returns its site path.
async function localizeImage(doc, ref) {
  if (!ref || /^([a-z]+:|\/)/i.test(ref)) return ref;
  const rel = path.posix.normalize(path.posix.join(path.posix.dirname(doc.file), decodeURI(ref)));
  const src = path.join(contentDir, rel);
  try {
    await fs.access(src);
  } catch {
    fail(doc.file, `image not found: ${ref}`);
  }
  const dest = path.join(mediaOut, rel);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.copyFile(src, dest);
  return `/media/${rel}`;
}

async function transformBody(doc, body, routes) {
  const linkRe = /(!?)\[([^\]]*)\]\(([^)\s]+)(\s+"[^"]*")?\)/g;
  const replacements = new Map();
  for (const [match, bang, , target] of body.matchAll(linkRe)) {
    if (replacements.has(match) || /^([a-z]+:|#|\/)/i.test(target)) continue;
    let resolved = target;
    if (bang) {
      resolved = await localizeImage(doc, target);
    } else {
      const [rawPath, anchor] = target.split("#");
      if (rawPath.endsWith(".md")) {
        const rel = path.posix.normalize(path.posix.join(path.posix.dirname(doc.file), rawPath));
        const route = routes.get(rel);
        if (!route) fail(doc.file, `link to unknown or draft page: ${target}`);
        resolved = route + (anchor ? `#${anchor}` : "");
      }
    }
    replacements.set(match, match.replace(`(${target}`, `(${resolved}`));
  }
  return body.replace(linkRe, (m) => replacements.get(m) ?? m);
}

async function resetDir(dir) {
  await fs.rm(dir, { recursive: true, force: true });
  await fs.mkdir(dir, { recursive: true });
}

async function main() {
  const files = (await walk(contentDir)).filter((f) => !f.includes("/_template/"));
  const docs = [];
  for (const file of files) {
    const raw = await readDoc(file);
    if (raw.data.draft) continue;
    if (file.startsWith("posts/")) docs.push(readPost(raw));
    else if (file.startsWith("guides/")) docs.push(readGuide(raw));
  }

  // Each guide's first page (lowest order, else newest) is served at the topic
  // root rather than its own URL; mirrors indexEntryOf() in src/lib/guides.ts.
  const comesFirst = (a, b) => {
    const oa = Number.isFinite(a.data.order) ? a.data.order : null;
    const ob = Number.isFinite(b.data.order) ? b.data.order : null;
    if (oa !== null && ob !== null) return oa < ob;
    if (oa !== null || ob !== null) return oa !== null;
    return new Date(a.data.date) > new Date(b.data.date);
  };
  const firstPages = new Map();
  for (const doc of docs.filter((d) => d.kind === "guide")) {
    const current = firstPages.get(doc.topicSlug);
    if (!current || comesFirst(doc, current)) firstPages.set(doc.topicSlug, doc);
  }
  for (const doc of firstPages.values()) doc.route = `/guides/${doc.topicSlug}/`;

  const routes = new Map();
  const seen = new Map();
  for (const doc of docs) {
    if (seen.has(doc.route)) fail(doc.file, `same URL as content/${seen.get(doc.route)}: ${doc.route}`);
    seen.set(doc.route, doc.file);
    routes.set(doc.file, doc.route);
  }

  await Promise.all([resetDir(postsOut), resetDir(guidesOut), resetDir(mediaOut)]);

  for (const doc of docs) {
    let body = doc.body.replace(/^# .+\n+/, "");
    const { data } = doc;

    if (doc.kind === "post") {
      // The hero renders from frontmatter, so drop a leading body image but keep
      // its (usually descriptive) alt text.
      const leadingAlt = body.match(/^!\[([^\]]*)\]\(/)?.[1]?.trim();
      body = body.replace(/^!\[[^\]]*\]\([^)]*\)[^\n]*\n+/, "");
      const frontmatter = {
        title: data.title,
        description: data.description,
        ...(data.image ? { image: await localizeImage(doc, data.image) } : {}),
        ...(data.imageAlt || leadingAlt ? { imageAlt: data.imageAlt || leadingAlt } : {}),
        date: toDateString(data.date),
        ...(data.updated ? { updated: toDateString(data.updated) } : {}),
        tags: data.tags ?? [],
        ...(doc.category ? { category: doc.category } : {}),
      };
      body = await transformBody(doc, body, routes);
      await fs.writeFile(path.join(postsOut, `${doc.slug}.md`), matter.stringify(body, frontmatter));
    } else {
      const frontmatter = {
        title: data.title,
        description: data.description,
        ...(data.image ? { image: await localizeImage(doc, data.image) } : {}),
        date: toDateString(data.date),
        topic: data.topic,
        topicSlug: doc.topicSlug,
        entrySlug: doc.slug,
        ...(Number.isFinite(data.order) ? { order: data.order } : {}),
        ...(data.group ? { group: data.group, groupSlug: doc.groupSlug, nested: true } : {}),
      };
      body = await transformBody(doc, body, routes);
      const name = [doc.topicSlug, doc.groupSlug, doc.slug].filter(Boolean).join("-");
      await fs.writeFile(path.join(guidesOut, `${name}.md`), matter.stringify(body, frontmatter));
    }
  }

  // Astro caches content collections; clear it so removed posts disappear.
  await fs.rm(path.join(root, ".astro/data-store.json"), { force: true });

  const count = (kind) => docs.filter((d) => d.kind === kind).length;
  console.log(`Built ${count("post")} posts and ${count("guide")} guide pages from content/`);
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
