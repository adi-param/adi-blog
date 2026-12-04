import { getCollection } from "astro:content";

// Post folders (categories) that are linked from elsewhere on the site, such as
// the About page career timeline, but kept out of the posts index, tag pages
// and RSS feed. Their own /posts/<slug>/ pages still build.
const UNLISTED_CATEGORIES = new Set(["career-journey", "about"]);

// Posts that appear in listings, newest first.
export async function getListedPosts() {
  return (await getCollection("posts"))
    .filter((post) => !UNLISTED_CATEGORIES.has(post.data.category ?? ""))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
