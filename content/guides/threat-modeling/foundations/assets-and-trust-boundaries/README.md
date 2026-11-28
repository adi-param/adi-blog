---
title: Assets & Trust Boundaries
description: Identifying what is worth protecting and where trust levels change.
topic: Threat Modeling
group: Foundations
order: 21
slug: assets-and-trust-boundaries
image: ../assets/foundations.svg
date: '2026-07-06'
---

# Assets & Trust Boundaries

If you do not know what you are protecting, you cannot tell a real threat from a distraction. Two ideas do most of the work of focusing a threat model: **assets**, the things worth protecting, and **trust boundaries**, the places where threats against those assets concentrate. Get these right and question two of [The Four Questions](#) practically writes itself; get them wrong and you will enumerate threats against things that do not matter while missing the ones that do.

## Asset Types

An asset is anything an attacker might want to steal, damage, or abuse, and anything whose loss would hurt you. Assets fall into a few recurring types.

| Asset type | What it means | Notely example |
| --- | --- | --- |
| Data | Information whose confidentiality or integrity matters | Private note contents, user email addresses |
| Capability | An action the system can perform | Sending a password-reset, deleting any note |
| Availability | The service being usable when needed | The API answering requests during business hours |
| Reputation | Trust others place in you | Users believing their notes stay private |

Not every asset is data. The ability to send email from your domain is a capability an attacker covets even though it stores nothing. Availability and reputation are easy to forget precisely because they are not files sitting in a database.

## Trust Boundaries As Where Threats Concentrate

A trust boundary is any line across which the level of trust changes. On one side, data or a request is treated as trusted; on the other, it must be validated, authenticated, or authorized. Boundaries are where one component decides whether to believe another, which is exactly where an attacker tries to insert themselves.

Common boundaries include: the network edge (internet to your infrastructure), the client/server line (browser to API), the application/data-store line (API to database), and any hop to a third party you do not control (an external identity provider or object store).

```text
     internet          your cloud VM                       your data
  ......|.........   ......|...........................   .....|.......
        |          B1     |                    B2             |    B3
 [Browser SPA] --HTTPS--> [Load Balancer] --> [API Server] ------> [PostgreSQL]
        |          B1                              |          B4
 [OIDC provider] <----- redirect ------           +------------> [Object Storage]
```

For Notely the boundaries are:

- **B1 Browser to infrastructure.** Data leaves a device you do not control. Everything arriving here is potentially hostile.
- **B2 Load balancer to API server.** The request enters application logic that trusts authenticated identity.
- **B3 API to PostgreSQL.** Query construction and least-privilege database credentials matter here.
- **B4 API to object storage and OIDC.** Hops to third parties: credentials, signed URLs, and redirect validation live here.

Threats cluster at B1 (untrusted input, stolen tokens) and B4 (misused signed URLs, manipulated auth redirects), which tells you where to spend enumeration time.

## Hands-On: Listing Assets And Boundaries For Notely

The exercise is simple: walk your data-flow diagram, list assets, then list boundaries, then note which assets cross which boundary. That last step is the payoff, because an asset crossing a boundary is a threat waiting to be named.

| Asset | Crosses boundary | Concern |
| --- | --- | --- |
| Note contents | B1, B3 | Exposure in transit; cross-user read at the database |
| Session token | B1, B2 | Theft over the network; replay against the API |
| Attachment files | B1, B4 | Malicious upload; over-broad signed URL |
| Auth identity | B1, B4 | Spoofed or manipulated OIDC response |
| Service availability | B1, B4 | Flooded uploads; third-party outage |

Do this before you enumerate threats. It converts a vague "secure the app" into a short, ranked list of specific things crossing specific lines, which is what [Risk Basics](#) then helps you prioritize.

## Practical Guidance

1. List assets before boundaries. The assets tell you which boundaries actually matter; a boundary with nothing valuable crossing it is low priority.
2. Do not forget non-data assets. Capabilities, availability, and reputation are the ones teams overlook and attackers exploit.
3. Mark every hop to something you do not control as a boundary. Third-party providers deserve the same scrutiny as your own network edge.
4. Draw boundaries on the diagram itself, as dotted lines. A boundary you can point to is one the whole team can reason about.
5. For each asset-crosses-boundary pair, ask "what would an attacker do here." That single question drives most of question two of [The Four Questions](#).
