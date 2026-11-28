# Adi · Cybersecurity & DevOps

Personal site: posts (opinions and views) and guides (structured technical
walkthroughs). Everything published on the site lives in this repo as Markdown.

Live site: https://adiparamkusam.com

## Layout

```text
content/
  posts/<category>/<slug>/index.md     # one folder per post, images in assets/
  guides/<topic>/<module>/.../*.md     # one folder per guide, then per module
scripts/build-content.mjs              # content/ -> what Astro renders
src/                                   # Astro pages, layouts, styles
```

- **Folders are for you.** A post's category folder is just where you file it;
  moving it does not change its URL (`/posts/<slug>/`).
- **Tags are for readers.** Use as many as you like in a post's frontmatter;
  they drive `/tags`.
- **Guides** take their structure from frontmatter: `topic` names the guide,
  `group` the module, `order` the position, `slug` the last URL segment.

Write Markdown that reads well on GitHub: keep the leading `# Title`, reference
images relatively (`assets/diagram.png`), and link to other pages by their
`.md` path. The build strips the H1, serves images from `/media/`, turns `.md`
links into site URLs, and fails on a missing image or a link to a page that
does not exist.

## Writing

Copy `content/posts/_template/` or `content/guides/_template/README.md`, fill in
the frontmatter, and delete the `draft: true` line to publish. Pushing to
`main` deploys.

## Local development

```bash
npm install
npm run dev       # rebuilds content/ once, then starts Astro
npm run content   # re-run after editing content/ while dev is running
npm run build
```

Old `/foundations/...` URLs redirect to `/guides/...`.
