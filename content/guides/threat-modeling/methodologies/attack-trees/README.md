---
title: Attack Trees
description: Working backwards from an attacker goal through every path to reach it.
topic: Threat Modeling
group: Methodologies
order: 42
slug: attack-trees
image: ../assets/methodologies.svg
date: '2026-07-06'
---

# Attack Trees

An attack tree starts from what the attacker wants and works backward through every way to get it. Where STRIDE walks the system forward and asks "what could go wrong here?", an attack tree fixes a single goal and decomposes it into the concrete steps and choices an adversary faces. This backward, goal-first view is what makes trees good at depth: they expose the full chain of an attack, including the cheapest path, in a way a category checklist never does. They are the depth tool from the Methodologies Overview, and they pair naturally with a STRIDE finding.

## When Trees Beat Category-Based Methods

| Situation | Prefer |
| --- | --- |
| First, broad look at a whole system | STRIDE (category-based, covers everything) |
| One asset or goal is valuable enough to study deeply | Attack tree |
| You need to compare the cost or likelihood of different attack paths | Attack tree |
| You need privacy coverage or business-risk ranking | LINDDUN or PASTA |

Trees do not scale to a whole system (a tree per goal, dozens of goals, is unmanageable), so use them selectively on the one or two goals your STRIDE pass flagged as scariest.

## Anatomy: Root, AND/OR Nodes, Leaves

- The root is the attacker's goal, stated as an outcome, for example "read another tenant's notes."
- Interior nodes are sub-goals. They combine in two ways:
  - An OR node succeeds if any child succeeds (alternative paths). This is the default.
  - An AND node succeeds only if all children succeed (steps that must all happen).
- Leaves are atomic actions you can assess for feasibility: cost, skill, detectability, or a simple possible/hard/infeasible.

You annotate leaves and propagate upward. For cost, an OR node takes the cheapest child (the attacker picks the easy path); an AND node sums its children (all steps must be paid for). The cheapest complete path from root to leaves is the one to defend first.

## Hands-On: An Attack Tree for Notely

The high-value goal carried over from the STRIDE pass in STRIDE is the elevation-of-privilege threat: an attacker reading another tenant's notes. That becomes the root. Interior nodes are OR unless marked AND.

- Goal: Read another tenant's notes
  - OR 1: Break tenant isolation in the API
    - Exploit a missing authorization check on an endpoint (guess or enumerate note IDs) [cheap, high skill not required]
    - Exploit SQL injection to query across tenants [medium cost, needs an injectable query]
  - OR 2: Steal the victim's session
    - AND (both required):
      - Obtain the victim's token
        - OR: Intercept it over a non-TLS path [hard, TLS enforced]
        - OR: Phish the OIDC login [medium cost, depends on user]
        - OR: Read it from an XSS in the SPA [medium, needs an injection flaw]
      - Replay the token before it expires [cheap if token is long-lived]
  - OR 3: Read the data at rest directly
    - Access a misconfigured public S3 bucket [cheap if misconfigured, else infeasible]
    - Obtain a database backup [medium, needs access to backup store]
    - Compromise the CI/CD pipeline and deploy code that exfiltrates notes [high cost, high impact]
  - OR 4: Abuse a legitimate high-privilege path
    - Reach an admin endpoint missing a tenant check [cheap if the check is absent]
    - Misuse support or break-glass tooling [medium, needs insider access]

Reading the tree against Notely's likely posture, the cheapest complete paths are the missing authorization check (OR 1) and the missing tenant check on the admin endpoint (OR 4). Both are single-step, low-skill, and directly enabled by an authorization gap, so they are the first things to fix. The S3 misconfiguration (OR 3) is cheap only if the bucket is public, which reduces to a configuration control. Token theft (OR 2) is an AND path requiring two successes, so it is more expensive for the attacker and lower priority given the others exist.

## Turning the Tree into Defenses

Each leaf suggests a control, and because you can see the cheapest path, you know where a control buys the most.

| Cheapest path (leaf) | Defense | Effect on the tree |
| --- | --- | --- |
| Missing endpoint authorization | Enforce object-level access checks, deny by default | Removes OR 1 easy path |
| Missing admin tenant check | Scope admin actions to a tenant, audit them | Removes OR 4 easy path |
| Public S3 bucket | Block public access, use signed URLs | Prunes an OR 3 leaf |
| Long-lived token | Short expiry, bind token to session | Raises cost of the OR 2 AND path |

Notice the tree tells you sequencing: fixing the two authorization gaps collapses the two cheapest branches at once, which a flat STRIDE list would not have prioritized as sharply. This is why attack trees feed naturally into PASTA's stage 6 attack modeling.

## Practical Guidance

1. Build a tree only for a goal worth the depth, typically one or two high-value targets surfaced by a STRIDE pass; do not tree the whole system.
2. State the root as an attacker outcome, not a vulnerability, so every path to that outcome is in scope.
3. Be explicit about AND versus OR; the distinction changes which path is cheapest and therefore what you defend first.
4. Annotate leaves with cost, skill, or feasibility and propagate upward (cheapest child at OR, sum at AND) to find the path of least resistance.
5. Defend the cheapest complete path first; a control on an expensive path leaves the easy one open.
6. Feed the tree into PASTA stage 6 when a formal, business-facing analysis is running, and keep it updated as the system's controls change.
