// Shared helpers for building a topic's documentation tree (the left-hand
// index) from the generated foundation entries. Used by the topic landing
// route and the per-page route so both render the same sidebar.

export interface FoundationFrontmatter {
  topic: string;
  topicSlug: string;
  entrySlug: string;
  title: string;
  description: string;
  order?: number;
  group?: string;
  groupSlug?: string;
  nested?: boolean;
  image?: string;
  date: string;
}

export interface FoundationEntry {
  frontmatter: FoundationFrontmatter;
  Content?: unknown;
  headings?: { depth: number; slug: string; text: string }[];
}

export interface TreeItem {
  title: string;
  href: string;
  key: string;
}

export interface TreeSection {
  title: string;
  items: TreeItem[];
}

export interface TopicTree {
  slug: string;
  title: string;
  nested: boolean;
  rootHref: string;
  sections: TreeSection[];
  // Key of the entry rendered at the topic root (its lowest-order page).
  indexKey: string;
}

// Stable identifier for an entry within its topic.
export function entryKey(fm: FoundationFrontmatter): string {
  return `${fm.groupSlug ?? ""}/${fm.entrySlug}`;
}

function normalizeBase(base: string): string {
  return base.endsWith("/") ? base : `${base}/`;
}

// URL an entry publishes at. The topic's index entry is served at the topic
// root, so it has no page of its own.
export function entryHref(
  base: string,
  fm: FoundationFrontmatter,
  isIndex: boolean
): string {
  const b = normalizeBase(base);
  if (isIndex) return `${b}foundations/${fm.topicSlug}/`;
  if (fm.nested && fm.groupSlug) {
    return `${b}foundations/${fm.topicSlug}/${fm.groupSlug}/${fm.entrySlug}/`;
  }
  return `${b}foundations/${fm.topicSlug}/${fm.entrySlug}/`;
}

function orderOf(fm: FoundationFrontmatter): number | null {
  return typeof fm.order === "number" ? fm.order : null;
}

// Entries with an order sort first (ascending); the rest fall in after, newest
// first, so a topic reads as an intended sequence when one is given.
function compareEntries(a: FoundationEntry, b: FoundationEntry): number {
  const oa = orderOf(a.frontmatter);
  const ob = orderOf(b.frontmatter);
  if (oa !== null && ob !== null) return oa - ob;
  if (oa !== null) return -1;
  if (ob !== null) return 1;
  return (
    new Date(b.frontmatter.date).valueOf() -
    new Date(a.frontmatter.date).valueOf()
  );
}

export function topicEntries(
  entries: FoundationEntry[],
  topicSlug: string
): FoundationEntry[] {
  return entries.filter((e) => e.frontmatter.topicSlug === topicSlug);
}

// The entry shown at the topic root: lowest order, else the first once sorted.
export function indexEntryOf(entries: FoundationEntry[]): FoundationEntry {
  return [...entries].sort(compareEntries)[0];
}

export function buildTopicTree(
  entries: FoundationEntry[],
  topicSlug: string,
  base: string
): TopicTree {
  const items = topicEntries(entries, topicSlug);
  const nested = items.some((e) => e.frontmatter.nested);
  const title = items[0]?.frontmatter.topic ?? topicSlug;
  const indexEntry = indexEntryOf(items);
  const indexKey = entryKey(indexEntry.frontmatter);

  // Bucket by group (module for nested topics, section for flat ones).
  const buckets = new Map<
    string,
    { title: string; entries: FoundationEntry[]; rank: number }
  >();
  for (const e of items) {
    const name = e.frontmatter.group ?? "";
    if (!buckets.has(name)) {
      buckets.set(name, { title: name, entries: [], rank: Infinity });
    }
    const bucket = buckets.get(name)!;
    bucket.entries.push(e);
    const o = orderOf(e.frontmatter);
    if (o !== null) bucket.rank = Math.min(bucket.rank, o);
  }

  const sections = [...buckets.values()]
    .sort((a, b) => a.rank - b.rank)
    .map((bucket) => ({
      title: bucket.title,
      items: [...bucket.entries].sort(compareEntries).map((e) => ({
        title: e.frontmatter.title,
        href: entryHref(base, e.frontmatter, entryKey(e.frontmatter) === indexKey),
        key: entryKey(e.frontmatter),
      })),
    }));

  return {
    slug: topicSlug,
    title,
    nested,
    rootHref: `${normalizeBase(base)}foundations/${topicSlug}/`,
    sections,
    indexKey,
  };
}
