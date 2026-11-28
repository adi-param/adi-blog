---
title: Trust Boundaries
description: 'Marking where privilege, ownership, or trust level changes.'
topic: Threat Modeling
group: Decomposition
order: 32
slug: trust-boundaries
image: ../assets/decomposition.svg
date: '2026-07-06'
---

# Trust Boundaries

A trust boundary is any line in your system where the level of trust changes: different owner, different privilege, different assumptions about who is on the other side. They matter because threats cluster at boundary crossings. Data that travels entirely within one trust zone is comparatively safe; the moment it crosses a boundary, someone with different intentions might be sending or receiving it. Drawing boundaries accurately on the Data Flow Diagram is what turns a plain diagram into a threat model, because every flow that crosses a dashed line is a place to apply STRIDE.

## What Counts as a Boundary

A boundary exists wherever the answer to "can I trust what comes from the other side?" changes. Common ones:

| Boundary | Trust change | Notely example |
| --- | --- | --- |
| Internet edge | Anonymous public to your controlled code | Browser to API server |
| Process / user | One OS process or account to another | API process to the PostgreSQL process |
| Tenant | One customer's data to another's | User A's notes vs user B's notes |
| Cloud account / VPC | Your network to the provider's or another account's | API VM to the managed S3 bucket |
| Machine | One host to another over the network | Load balancer to API VM |

The internet edge is the boundary everyone draws. The others are the ones that catch real bugs: a missing tenant check inside a single process is invisible unless you have marked that a boundary exists between one user's data and another's.

## Boundaries That Are Easy to Miss

The dangerous boundaries are the ones that do not correspond to a network hop, so they never show up on a naive architecture diagram.

| Overlooked boundary | Why it is missed | Why it matters |
| --- | --- | --- |
| CI/CD pipeline | Feels internal and trusted | It can deploy arbitrary code to production; a compromised token is game over |
| Admin tooling | Built for insiders, off the main diagram | Admin paths often skip the authorization checks the user paths enforce |
| Third-party dependencies | Code you run but do not write | A malicious package runs with your process's full privilege |
| Backups and exports | Data at rest elsewhere | A note encrypted in the DB may sit in plaintext in a nightly dump |
| Support / break-glass access | Human process, not code | A support engineer impersonating a user crosses the tenant boundary |

For Notely, the honest boundary set is larger than the internet edge alone: the OIDC provider is a third party you trust for identity, the S3 bucket lives in the cloud account boundary, the CI pipeline that deploys the Node app is its own boundary, and any admin console for managing users is another. Each is a place where trust changes and therefore where a threat can live.

## Why Threats Cluster at Crossings

At a crossing, the receiving side must make an assumption about the sending side, and every assumption is an attackable thing. Map the crossing to STRIDE and the pattern is stark:

| Assumption at a crossing | Broken by | STRIDE category |
| --- | --- | --- |
| "This request comes from who it claims" | Forged token | Spoofing |
| "This data was not altered in transit" | Man-in-the-middle edit | Tampering |
| "This caller is allowed to do this" | Missing authorization check | Elevation of privilege |
| "This payload is well-formed" | Malicious upload or injection | Tampering / DoS |

## Notely with Boundaries Overlaid

Taking the level-1 DFD from Data Flow Diagrams and drawing every real boundary as a dashed line:

```text
  ....................  internet edge  ....................
  :                                                       :
  :  +---------+          3. HTTPS + token                :
  :  | Browser |----------------------------->+           :
  :  |  (SPA)  |<-----------------------------+|           :
  :  +---------+          6. JSON notes        |           :
  :       |                                    |           :
  :.......|....................................|...........:
          | 1. redirect                        | (load balancer omitted for clarity)
          v                                     v
  ...............          ..........................................
  : OIDC (3rd  :          :  cloud account                          :
  : party)     :          :   +-------------+   4/5 SQL  +---------+ :
  : +--------+ :  2.token :   |  API server |----------->|Postgres | :
  : | OIDC   |-:----------:-->|   (Node)    |<-----------|         | :
  : +--------+ :          :   |             |            +---------+ :
  ...............         :   |             |  7/8 blob  +---------+ :
                          :   |             |----------->| S3      | :
   ....................   :   |             |<-----------| bucket  | :
   : CI/CD pipeline   :   :   +-------------+            +---------+ :
   : deploys the API  :---:--------^                                 :
   ....................   :........................................ :
```

Now the model shows four distinct boundaries: the internet edge (flows 3 and 6 cross it), the third-party OIDC boundary (flows 1 and 2), the cloud account holding the API, DB, and bucket, and the CI/CD boundary feeding code into that account. Each dashed crossing is a work item for the methodology stage. The tenant boundary is not visible here because it lives inside the API process and the database; note it explicitly so it is not forgotten during STRIDE-per-element.

## Practical Guidance

1. Draw the internet edge first, then keep asking "does trust change here?" at every flow until you have found the non-obvious boundaries.
2. Mark internal boundaries that have no network hop, especially the tenant boundary, since those catch authorization bugs no firewall will.
3. Explicitly add CI/CD, admin tooling, dependencies, backups, and support access; they are boundaries even when they feel internal.
4. Label what assumption each crossing relies on (identity, integrity, authorization), because that label maps directly to a STRIDE category.
5. Revisit boundaries whenever ownership changes, for example when a component moves to a managed service or a new third party is integrated.
6. Prioritize crossings by the sensitivity of what flows across them, using the classification from Entry Points & Data.
