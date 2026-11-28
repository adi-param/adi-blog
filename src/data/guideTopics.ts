// Presentation metadata for guide topics: a cover image and a short
// tagline, keyed by the topic slug the sync script derives from each entry's
// `topic` field (e.g. "Networking" -> "networking").
//
// Images live in /public and are referenced without the base prefix; the index
// page adds it. To change a topic's cover, drop a new file in
// public/guides/ and point `image` at it (svg or png both work). Topics
// with no entry here fall back to a generated placeholder tile.
export interface TopicMeta {
  image?: string;
  tagline?: string;
}

export const guideTopics: Record<string, TopicMeta> = {
  networking: {
    image: "guides/networking.svg",
    tagline:
      "How data moves across a network, from cables and bits up to HTTP.",
  },
  "threat-modeling": {
    image: "guides/threat-modeling.svg",
    tagline: "Find and prioritize security risks before attackers do.",
  },
  "kubernetes-security": {
    image: "guides/kubernetes-security.svg",
    tagline:
      "Securing a Kubernetes cluster end to end, from identity and RBAC to runtime detection.",
  },
  "linux-security": {
    image: "guides/linux-security.svg",
    tagline:
      "Hardening a Linux host layer by layer, from accounts and permissions to the kernel.",
  },
  cryptography: {
    image: "guides/cryptography.svg",
    tagline:
      "Understanding and correctly using cryptography, from primitives to protocols.",
  },
};
