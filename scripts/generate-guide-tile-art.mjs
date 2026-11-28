import fs from "node:fs/promises";
import path from "node:path";

// Run from the adi-blog root: node scripts/generate-guide-tile-art.mjs
const ROOT = process.cwd();

const palette = {
  ink: "#24383b",
  muted: "#6f7b7b",
  teal: "#6fb6b2",
  tealDark: "#347c7a",
  blue: "#b9d2e7",
  blueDark: "#5b82b1",
  gold: "#efc66f",
  coral: "#e48d72",
  green: "#a8cdb4",
  paper: "#fbf5e9",
};

// NOTE: the guide topic tiles in public/guides/ are
// hand-crafted (dark neon style) and intentionally NOT generated here — this
// script only produces the in-repo doc illustrations.
const assets = [
  {
    out: "content/guides/kubernetes-security/overview/assets/overview.svg",
    title: "Kubernetes Security",
    labels: ["Cluster", "Risk", "Controls"],
    scene: "shield-cluster",
  },
  {
    out: "content/guides/kubernetes-security/getting-started/assets/getting-started.svg",
    title: "Getting Started",
    labels: ["Local", "Cluster", "Verify"],
    scene: "cluster-build",
  },
  {
    out: "content/guides/kubernetes-security/identity/assets/identity.svg",
    title: "Identity",
    labels: ["User", "Token", "API"],
    scene: "identity-flow",
  },
  {
    out: "content/guides/kubernetes-security/authorization/assets/authorization.svg",
    title: "Authorization",
    labels: ["Role", "Binding", "Access"],
    scene: "access-gates",
  },
  {
    out: "content/guides/kubernetes-security/admission-control/assets/admission-control.svg",
    title: "Admission Control",
    labels: ["Request", "Policy", "Admit"],
    scene: "policy-gate",
  },
  {
    out: "content/guides/kubernetes-security/cluster-hardening/assets/cluster-hardening.svg",
    title: "Cluster Hardening",
    labels: ["API", "etcd", "Baseline"],
    scene: "hardened-towers",
  },
  {
    out: "content/guides/kubernetes-security/network-security/assets/network-security.svg",
    title: "Network Security",
    labels: ["Ingress", "Policy", "Egress"],
    scene: "network-path",
  },
  {
    out: "content/guides/kubernetes-security/secrets-management/assets/secrets-management.svg",
    title: "Secrets Management",
    labels: ["Secret", "Vault", "Mount"],
    scene: "secret-vault",
  },
  {
    out: "content/guides/kubernetes-security/workload-security/assets/workload-security.svg",
    title: "Workload Security",
    labels: ["Pod", "Context", "Kernel"],
    scene: "workload-boxes",
  },
  {
    out: "content/guides/kubernetes-security/supply-chain-security/assets/supply-chain-security.svg",
    title: "Supply Chain",
    labels: ["Build", "Scan", "Sign"],
    scene: "supply-chain",
  },
  {
    out: "content/guides/kubernetes-security/detection-response/assets/detection-response.svg",
    title: "Detection & Response",
    labels: ["Signal", "Triage", "Act"],
    scene: "detection-loop",
  },
  {
    out: "content/guides/kubernetes-security/summary/assets/summary.svg",
    title: "Summary",
    labels: ["Checklist", "Gaps", "Next"],
    scene: "summary-board",
  },
  {
    out: "content/guides/networking/concepts/assets/osi-model.svg",
    title: "OSI Model",
    labels: ["Layers", "Wrap", "Unwrap"],
    scene: "osi-stack",
  },
  {
    out: "content/guides/networking/concepts/assets/physical-and-data-link.svg",
    title: "Physical & Data Link",
    labels: ["Bits", "Frames", "Switch"],
    scene: "local-link",
  },
  {
    out: "content/guides/networking/concepts/assets/network-layer.svg",
    title: "Network Layer",
    labels: ["Packet", "Router", "Path"],
    scene: "network-path",
  },
  {
    out: "content/guides/networking/concepts/assets/transport-layer.svg",
    title: "Transport Layer",
    labels: ["Port", "TCP", "UDP"],
    scene: "transport-lanes",
  },
  {
    out: "content/guides/networking/concepts/assets/application-layer.svg",
    title: "Application Layer",
    labels: ["DNS", "TLS", "HTTP"],
    scene: "app-services",
  },
  {
    out: "content/guides/networking/concepts/assets/proxies.svg",
    title: "Proxies",
    labels: ["Client", "Proxy", "Server"],
    scene: "proxy-flow",
  },
  // Two retired slots (the old threat-modeling docs/ layout). Kept as null so
  // every later asset keeps its seed and palette rotation.
  null,
  null,
  {
    out: "content/guides/linux-security/overview/assets/overview.svg",
    title: "Linux Security",
    labels: ["Host", "Risk", "Controls"],
    scene: "shield-cluster",
  },
  {
    out: "content/guides/linux-security/getting-started/assets/getting-started.svg",
    title: "Getting Started",
    labels: ["Lab VM", "Explore", "Verify"],
    scene: "cluster-build",
  },
  {
    out: "content/guides/linux-security/users-and-permissions/assets/users-and-permissions.svg",
    title: "Users & Permissions",
    labels: ["User", "Mode", "Sudo"],
    scene: "identity-flow",
  },
  {
    out: "content/guides/linux-security/processes-and-privileges/assets/processes-and-privileges.svg",
    title: "Processes & Privileges",
    labels: ["Process", "Caps", "Syscall"],
    scene: "workload-boxes",
  },
  {
    out: "content/guides/linux-security/filesystem-security/assets/filesystem-security.svg",
    title: "Filesystem Security",
    labels: ["Mount", "LUKS", "Integrity"],
    scene: "secret-vault",
  },
  {
    out: "content/guides/linux-security/network-hardening/assets/network-hardening.svg",
    title: "Network Hardening",
    labels: ["Firewall", "SSH", "Ports"],
    scene: "network-path",
  },
  {
    out: "content/guides/linux-security/mandatory-access-control/assets/mandatory-access-control.svg",
    title: "Mandatory Access Control",
    labels: ["Label", "Policy", "Deny"],
    scene: "policy-gate",
  },
  {
    out: "content/guides/linux-security/system-hardening/assets/system-hardening.svg",
    title: "System Hardening",
    labels: ["Boot", "Sysctl", "CIS"],
    scene: "hardened-towers",
  },
  {
    out: "content/guides/linux-security/logging-and-auditing/assets/logging-and-auditing.svg",
    title: "Logging & Auditing",
    labels: ["Journal", "Auditd", "Detect"],
    scene: "detection-loop",
  },
  {
    out: "content/guides/linux-security/summary/assets/summary.svg",
    title: "Summary",
    labels: ["Checklist", "Gaps", "Next"],
    scene: "summary-board",
  },
  {
    out: "content/guides/cryptography/overview/assets/overview.svg",
    title: "Cryptography",
    labels: ["Goals", "Primitives", "Protocols"],
    scene: "shield-cluster",
  },
  {
    out: "content/guides/cryptography/getting-started/assets/getting-started.svg",
    title: "Getting Started",
    labels: ["Toolkit", "Encrypt", "Verify"],
    scene: "cluster-build",
  },
  {
    out: "content/guides/cryptography/foundations/assets/foundations.svg",
    title: "Foundations",
    labels: ["Goals", "Entropy", "Keys"],
    scene: "access-gates",
  },
  {
    out: "content/guides/cryptography/symmetric-encryption/assets/symmetric-encryption.svg",
    title: "Symmetric Encryption",
    labels: ["Key", "Mode", "AEAD"],
    scene: "secret-vault",
  },
  {
    out: "content/guides/cryptography/hashing-and-integrity/assets/hashing-and-integrity.svg",
    title: "Hashing & Integrity",
    labels: ["Hash", "HMAC", "Argon2"],
    scene: "supply-chain",
  },
  {
    out: "content/guides/cryptography/asymmetric-cryptography/assets/asymmetric-cryptography.svg",
    title: "Asymmetric Cryptography",
    labels: ["Public", "Private", "Sign"],
    scene: "identity-flow",
  },
  {
    out: "content/guides/cryptography/pki-and-tls/assets/pki-and-tls.svg",
    title: "PKI & TLS",
    labels: ["Cert", "Chain", "Handshake"],
    scene: "proxy-flow",
  },
  {
    out: "content/guides/cryptography/key-management/assets/key-management.svg",
    title: "Key Management",
    labels: ["Generate", "Rotate", "KMS"],
    scene: "policy-gate",
  },
  {
    out: "content/guides/cryptography/attacks-and-pitfalls/assets/attacks-and-pitfalls.svg",
    title: "Attacks & Pitfalls",
    labels: ["Oracle", "Timing", "PQC"],
    scene: "threat-map",
  },
  {
    out: "content/guides/cryptography/summary/assets/summary.svg",
    title: "Summary",
    labels: ["Checklist", "Gaps", "Next"],
    scene: "summary-board",
  },
  {
    out: "content/guides/threat-modeling/overview/assets/overview.svg",
    title: "Threat Modeling",
    labels: ["Assets", "Threats", "Controls"],
    scene: "threat-map",
  },
  {
    out: "content/guides/threat-modeling/getting-started/assets/getting-started.svg",
    title: "Getting Started",
    labels: ["Target", "Model", "Tools"],
    scene: "cluster-build",
  },
  {
    out: "content/guides/threat-modeling/foundations/assets/foundations.svg",
    title: "Foundations",
    labels: ["Assets", "Attackers", "Risk"],
    scene: "access-gates",
  },
  {
    out: "content/guides/threat-modeling/decomposition/assets/decomposition.svg",
    title: "Decomposition",
    labels: ["DFD", "Boundary", "Entry"],
    scene: "network-path",
  },
  {
    out: "content/guides/threat-modeling/methodologies/assets/methodologies.svg",
    title: "Methodologies",
    labels: ["STRIDE", "Trees", "PASTA"],
    scene: "threat-map",
  },
  {
    out: "content/guides/threat-modeling/prioritization/assets/prioritization.svg",
    title: "Prioritization",
    labels: ["Rate", "Score", "Decide"],
    scene: "risk-journey",
  },
  {
    out: "content/guides/threat-modeling/mitigations/assets/mitigations.svg",
    title: "Mitigations",
    labels: ["Control", "Require", "Validate"],
    scene: "policy-gate",
  },
  {
    out: "content/guides/threat-modeling/process-integration/assets/process-integration.svg",
    title: "Process Integration",
    labels: ["Sprint", "As Code", "Review"],
    scene: "detection-loop",
  },
  {
    out: "content/guides/threat-modeling/case-studies/assets/case-studies.svg",
    title: "Case Studies",
    labels: ["Web App", "Cluster", "Pipeline"],
    scene: "supply-chain",
  },
  {
    out: "content/guides/threat-modeling/summary/assets/summary.svg",
    title: "Summary",
    labels: ["Checklist", "Gaps", "Next"],
    scene: "summary-board",
  },
];

function esc(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function label(x, y, text, w = 160) {
  return `<g class="label" transform="translate(${x} ${y})">
    <rect x="0" y="0" width="${w}" height="46" rx="10"/>
    <text x="${w / 2}" y="30" text-anchor="middle">${esc(text)}</text>
  </g>`;
}

function node(x, y, fill = palette.teal, icon = "shield") {
  const icons = {
    shield: `<path d="M0 -38 L36 -24 L36 10 Q36 44 0 60 Q-36 44 -36 10 L-36 -24 Z" fill="${fill}" stroke="${palette.ink}"/><path d="M-15 13 L-3 26 L21 -10" class="thin"/>`,
    server: `<rect x="-44" y="-38" width="88" height="76" rx="8" fill="${fill}" stroke="${palette.ink}"/><path d="M-25 -10 H25 M-25 12 H25" class="thin"/><circle cx="-24" cy="-25" r="5" fill="${palette.paper}" stroke="${palette.ink}"/>`,
    doc: `<path d="M-32 -44 H18 L36 -26 V44 H-32 Z" fill="${fill}" stroke="${palette.ink}"/><path d="M18 -44 V-26 H36 M-15 -8 H16 M-15 12 H20" class="thin"/>`,
    lock: `<rect x="-38" y="-10" width="76" height="58" rx="9" fill="${fill}" stroke="${palette.ink}"/><path d="M-22 -10 V-26 Q-22 -48 0 -48 Q22 -48 22 -26 V-10" class="thin"/><circle cx="0" cy="17" r="8" fill="${palette.paper}" stroke="${palette.ink}"/>`,
    cloud: `<path d="M-52 28 H42 Q61 28 61 8 Q61 -12 42 -14 Q36 -42 5 -42 Q-20 -42 -31 -20 Q-55 -20 -59 4 Q-62 28 -52 28Z" fill="${fill}" stroke="${palette.ink}"/>`,
    magnify: `<circle cx="-10" cy="-10" r="34" fill="${fill}" stroke="${palette.ink}"/><path d="M17 17 L48 48" class="thin"/><path d="M-24 -8 H5 M-24 9 H12" class="thin"/>`,
  };
  return `<g class="node" transform="translate(${x} ${y})">${icons[icon] ?? icons.shield}</g>`;
}

function scene(name) {
  const baseFlow = `
    <path class="dash" d="M190 268 C315 205 430 325 570 236 S810 205 990 275"/>
    ${node(220, 248, palette.blue, "server")}
    ${node(500, 255, palette.gold, "shield")}
    ${node(780, 238, palette.teal, "cloud")}
    ${node(980, 275, palette.coral, "doc")}`;
  const scenes = {
    "shield-cluster": `
      <path class="dash" d="M190 250 C320 180 440 180 540 235 S760 290 955 190"/>
      ${node(330, 245, palette.blue, "server")}
      ${node(590, 220, palette.teal, "shield")}
      ${node(835, 205, palette.gold, "lock")}
      <path class="accent-line" d="M565 115 Q620 82 690 115"/>`,
    "network-path": baseFlow,
    "threat-map": `
      <path class="dash" d="M205 240 C320 125 460 300 590 190 S780 125 960 250"/>
      ${node(235, 250, palette.teal, "doc")}
      ${node(500, 205, palette.coral, "magnify")}
      ${node(785, 220, palette.gold, "shield")}
      <path class="accent-line" d="M865 140 q50 30 8 75"/>`,
    "cluster-build": `
      <path class="dash" d="M225 250 H430 C500 250 510 180 585 180 H840"/>
      ${node(260, 250, palette.green, "server")}
      ${node(535, 185, palette.blue, "cloud")}
      ${node(835, 180, palette.teal, "shield")}`,
    "identity-flow": `
      <path class="dash" d="M190 240 H420 Q510 240 575 178 T930 185"/>
      ${node(220, 240, palette.gold, "doc")}
      ${node(535, 190, palette.teal, "lock")}
      ${node(865, 185, palette.blue, "server")}`,
    "access-gates": `
      <path class="dash" d="M190 250 C355 170 500 175 635 245 S835 300 990 205"/>
      ${node(240, 250, palette.blue, "doc")}
      ${node(520, 190, palette.gold, "lock")}
      ${node(825, 245, palette.teal, "shield")}`,
    "policy-gate": `
      <path class="dash" d="M190 245 H405 M690 245 H960"/>
      ${node(245, 245, palette.blue, "doc")}
      <g transform="translate(545 242)"><rect x="-72" y="-82" width="144" height="164" rx="14" fill="${palette.paper}" stroke="${palette.tealDark}" stroke-width="4"/><path d="M-38 -25 H38 M-38 8 H38 M-38 41 H20" class="thin"/><path d="M-86 -96 L86 96" class="accent-line"/></g>
      ${node(880, 245, palette.green, "shield")}`,
    "hardened-towers": `
      <path class="dash" d="M170 285 H1010"/>
      <rect x="250" y="175" width="92" height="110" class="tower" fill="${palette.blue}"/>
      <rect x="455" y="118" width="92" height="167" class="tower" fill="${palette.teal}"/>
      <rect x="660" y="76" width="92" height="209" class="tower" fill="${palette.gold}"/>
      ${node(875, 235, palette.green, "shield")}`,
    "secret-vault": `
      <path class="dash" d="M220 255 C390 120 610 120 770 255"/>
      ${node(260, 255, palette.gold, "lock")}
      <g transform="translate(560 210)"><rect x="-76" y="-64" width="152" height="128" rx="12" fill="${palette.blue}" stroke="${palette.ink}" stroke-width="4"/><circle cx="0" cy="0" r="35" fill="${palette.paper}" stroke="${palette.ink}" stroke-width="4"/><path d="M0 -22 V22 M-22 0 H22" class="thin"/></g>
      ${node(865, 255, palette.teal, "doc")}`,
    "workload-boxes": `
      <path class="dash" d="M195 250 C340 190 485 298 620 225 S805 155 970 240"/>
      ${node(255, 245, palette.blue, "cloud")}
      ${node(515, 258, palette.teal, "server")}
      ${node(785, 218, palette.gold, "shield")}`,
    "supply-chain": `
      <path class="dash" d="M185 245 H375 H565 H755 H965"/>
      ${node(215, 245, palette.blue, "doc")}
      ${node(430, 245, palette.green, "server")}
      ${node(645, 245, palette.coral, "magnify")}
      ${node(865, 245, palette.gold, "shield")}`,
    "detection-loop": `
      <path class="dash" d="M270 290 C145 155 360 70 535 135 C760 218 940 90 930 265 C920 385 705 360 610 270"/>
      ${node(300, 260, palette.blue, "server")}
      ${node(565, 165, palette.coral, "magnify")}
      ${node(830, 245, palette.teal, "shield")}`,
    "summary-board": `
      <path class="dash" d="M210 300 C365 215 490 275 620 195 S790 135 970 240"/>
      ${node(250, 270, palette.blue, "doc")}
      ${node(540, 210, palette.gold, "magnify")}
      ${node(820, 225, palette.green, "shield")}`,
    "osi-stack": `
      <path class="dash" d="M230 285 H940"/>
      ${[0,1,2,3,4].map((i) => `<rect x="${365 + i * 70}" y="${245 - i * 34}" width="220" height="32" rx="8" fill="${[palette.coral,palette.gold,palette.green,palette.blue,palette.teal][i]}" stroke="${palette.ink}" stroke-width="3" opacity=".95"/>`).join("")}
      ${node(250, 255, palette.blue, "cloud")}
      ${node(905, 230, palette.teal, "server")}`,
    "local-link": `
      <path class="dash" d="M185 260 H405 M585 260 H995"/>
      ${node(235, 260, palette.gold, "server")}
      <g transform="translate(500 260)"><rect x="-58" y="-34" width="116" height="68" rx="9" fill="${palette.teal}" stroke="${palette.ink}" stroke-width="4"/><path d="M-30 0 H30 M-12 -16 V16 M12 -16 V16" class="thin"/></g>
      ${node(850, 260, palette.blue, "server")}`,
    "transport-lanes": `
      <path class="dash" d="M200 205 H960 M200 285 H960"/>
      ${node(250, 205, palette.blue, "server")}
      ${node(530, 245, palette.teal, "lock")}
      ${node(875, 285, palette.gold, "cloud")}`,
    "app-services": `
      <path class="dash" d="M210 265 C340 155 460 170 555 255 S780 330 970 205"/>
      ${node(250, 265, palette.gold, "doc")}
      ${node(540, 235, palette.teal, "lock")}
      ${node(835, 220, palette.blue, "cloud")}`,
    "proxy-flow": `
      <path class="dash" d="M190 250 H415 M635 250 H980"/>
      ${node(240, 250, palette.blue, "server")}
      ${node(525, 250, palette.gold, "shield")}
      ${node(870, 250, palette.teal, "cloud")}`,
    "risk-journey": `
      <path class="dash" d="M190 282 C300 152 470 155 575 245 S760 335 970 182"/>
      ${node(250, 260, palette.blue, "doc")}
      ${node(540, 235, palette.coral, "magnify")}
      ${node(830, 210, palette.gold, "shield")}`,
  };
  return scenes[name] ?? baseFlow;
}

function svg(asset, index) {
  const blobColors = [palette.teal, palette.blue, palette.gold, palette.coral, palette.green];
  const a = blobColors[index % blobColors.length];
  const b = blobColors[(index + 2) % blobColors.length];
  const c = blobColors[(index + 4) % blobColors.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="525" viewBox="0 0 1200 525" role="img" aria-label="${esc(asset.title)}">
  <defs>
    <filter id="paper-${index}" x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="4" seed="${index + 7}" result="noise"/>
      <feColorMatrix in="noise" type="saturate" values="0"/>
      <feComponentTransfer>
        <feFuncA type="table" tableValues="0 0.06"/>
      </feComponentTransfer>
      <feBlend in="SourceGraphic" mode="multiply"/>
    </filter>
    <filter id="sketch-${index}" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#24383b" flood-opacity=".12"/>
    </filter>
  </defs>
  <style>
    .paper { fill: ${palette.paper}; filter: url(#paper-${index}); }
    .wash { opacity: .36; }
    .dash, .thin, .accent-line { fill: none; stroke: ${palette.ink}; stroke-linecap: round; stroke-linejoin: round; }
    .dash { stroke-width: 4; stroke-dasharray: 13 16; }
    .thin { stroke-width: 4; }
    .accent-line { stroke: ${palette.tealDark}; stroke-width: 5; }
    .node, .tower, .label { filter: url(#sketch-${index}); }
    .node *,.tower { stroke-width: 4; }
    .tower { rx: 8; }
    .label rect { fill: rgba(251,245,233,.88); stroke: ${palette.tealDark}; stroke-width: 3; }
    .label text { fill: ${palette.ink}; font: 700 24px ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
    .title { fill: ${palette.ink}; font: 800 38px ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
  </style>
  <rect class="paper" width="1200" height="525"/>
  <ellipse class="wash" cx="190" cy="155" rx="118" ry="86" fill="${a}"/>
  <ellipse class="wash" cx="630" cy="305" rx="170" ry="105" fill="${b}"/>
  <ellipse class="wash" cx="980" cy="145" rx="120" ry="86" fill="${c}"/>
  <path d="M85 414 C230 458 312 382 448 425 S715 482 877 414 S1040 390 1122 428" fill="none" stroke="#c8bda8" stroke-width="4" opacity=".45"/>
  <text class="title" x="64" y="72">${esc(asset.title)}</text>
  ${scene(asset.scene)}
  ${label(90, 108, asset.labels[0])}
  ${label(510, 70, asset.labels[1])}
  ${label(885, 365, asset.labels[2])}
</svg>
`;
}

// Offset keeps seeds/palette rotation stable for assets generated before the
// hand-crafted topic tiles were removed from this list.
const INDEX_OFFSET = 3;
for (const [index, asset] of assets.entries()) {
  if (!asset) continue;
  const out = path.join(ROOT, asset.out);
  await fs.mkdir(path.dirname(out), { recursive: true });
  await fs.writeFile(out, svg(asset, index + INDEX_OFFSET), "utf8");
  console.log(asset.out);
}
