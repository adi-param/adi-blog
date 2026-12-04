type CareerMilestone = {
  id: string;
  date?: string;
  label: string;
  kind: "Role" | "Certification" | "Event";
  title: string;
  story: string;
  logo: string;
  credentialUrl?: string;
  post?: { href: string; title: string };
};

// Keep dated milestones newest first. Add a post link when the article is published.
export const careerTimeline: CareerMilestone[] = [
  {
    id: "sicw",
    date: "2026-10-13",
    label: "13–15 Oct 2026",
    kind: "Event",
    title: "Singapore International Cyber Week (SICW)",
    story: "Singapore’s annual cybersecurity event.",
    logo: "/images/career/sicw.webp",
    post: { href: "/posts/sicw/", title: "What it felt like to attend my first cybersecurity conference" },
  },
  {
    id: "cissp",
    date: "2025-09",
    label: "Sep 2025",
    kind: "Certification",
    title: "Earning the CISSP",
    story: "After years in DevOps, studying for the CISSP gave me a chance to look at incident response and security audits through the lens of business risk.",
    logo: "/images/career/cissp.webp",
    credentialUrl: "https://www.credly.com/badges/476c571e-f011-4772-9669-ad78be597aff/public_url",
    post: { href: "/posts/cissp/", title: "How I earned the CISSP" },
  },
  {
    id: "cks",
    date: "2024-12",
    label: "Dec 2024",
    kind: "Certification",
    title: "Certified Kubernetes Security Specialist",
    story: "I followed the CKA with a closer look at securing the clusters I already knew how to run.",
    logo: "/images/career/cks.webp",
    credentialUrl: "https://www.credly.com/badges/89c0d459-f443-474b-8e81-cf6f07378595/linked_in_profile",
    post: { href: "/posts/cks/", title: "How I passed the CKS on my third attempt" },
  },
  {
    id: "cka",
    date: "2023-11",
    label: "Nov 2023",
    kind: "Certification",
    title: "Certified Kubernetes Administrator",
    story: "I’d worked with Kubernetes in production. The CKA was a chance to build a more systematic understanding of cluster administration.",
    logo: "/images/career/cka.webp",
    credentialUrl: "https://www.credly.com/badges/f4d0366f-4a8b-4d4d-8a8f-149794d5859a/linked_in_profile",
    post: { href: "/posts/cka/", title: "How I prepared for the hands-on Kubernetes administrator exam" },
  },
  {
    id: "minden",
    date: "2023-07",
    label: "Jul 2023",
    kind: "Role",
    title: "Senior DevSecOps Engineer at minden.ai",
    story: "My work spans cloud infrastructure, software delivery, and security operations.",
    logo: "/images/career/minden.webp",
    post: { href: "/posts/minden/", title: "How I brought security into software delivery at minden.ai" },
  },
  {
    id: "contour",
    date: "2022-01",
    label: "Jan 2022",
    kind: "Role",
    title: "Senior DevOps Engineer at Contour",
    story: "I worked on cloud infrastructure, production monitoring, and infrastructure as code.",
    logo: "/images/career/contour.webp",
    post: { href: "/posts/contour/", title: "How I got into DevSecOps at my first startup" },
  },
  {
    id: "bittitan-senior",
    date: "2021-06",
    label: "Jun 2021",
    kind: "Role",
    title: "Senior DevOps Engineer at BitTitan",
    story: "I moved into a senior role after more than two years as a DevOps Engineer II, continuing my work on release reliability and production operations.",
    logo: "/images/career/bittitan.webp",
    post: { href: "/posts/bittitan-senior/", title: "How we brought MigrationWiz to a government cloud" },
  },
  {
    id: "azure",
    date: "2021-01",
    label: "Jan 2021",
    kind: "Certification",
    title: "Azure Solutions Architect Expert",
    story: "I earned this certification while working with Azure at BitTitan, where I helped provision environments and move applications onto managed services.",
    logo: "/images/career/azure.webp",
    credentialUrl: "https://learn.microsoft.com/en-us/users/adithyakalyanarchakamparamkusam-8560/credentials/b41aa726b6c5cf5e?ref=https%3A%2F%2Fwww.linkedin.com%2F",
    post: { href: "/posts/azure/", title: "How working in Azure prepared me for the certification" },
  },
  {
    id: "bittitan",
    date: "2019-02",
    label: "Feb 2019",
    kind: "Role",
    title: "DevOps Engineer II at BitTitan",
    story: "I joined BitTitan in Singapore and worked on cloud infrastructure, deployments, and production reliability.",
    logo: "/images/career/bittitan.webp",
    post: { href: "/posts/bittitan/", title: "What my first job abroad taught me about running production" },
  },
  {
    id: "aws",
    date: "2018-11",
    label: "Nov 2018",
    kind: "Certification",
    title: "AWS Certified Developer – Associate",
    story: "I earned my first AWS certification while using AWS for cloud operations and software delivery at Happiest Minds.",
    logo: "/images/career/aws.webp",
    post: { href: "/posts/aws/", title: "Was my first AWS certification worth a fifth of my salary?" },
  },
  {
    id: "happiest-minds",
    date: "2017-10",
    label: "Oct 2017",
    kind: "Role",
    title: "Senior Software Engineer, DevOps at Happiest Minds",
    story: "I built delivery pipelines and worked on cloud operations and monitoring.",
    logo: "/images/career/happiest-minds.webp",
    post: { href: "/posts/happiest-minds/", title: "What my first production deployment felt like" },
  },
  {
    id: "accenture",
    date: "2013-08",
    label: "Aug 2013",
    kind: "Role",
    title: "Software Engineer, DevOps at Accenture",
    story: "I started my DevOps career in Hyderabad, working on build and deployment automation.",
    logo: "/images/career/accenture.svg",
    post: { href: "/posts/accenture/", title: "What I learned in my first four years at Accenture" },
  },
];
