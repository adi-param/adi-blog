---
title: Your First Threat Model
description: A 30-minute end-to-end threat model to see the whole loop before the details.
topic: Threat Modeling
group: Getting Started
order: 11
slug: your-first-threat-model
image: ../assets/getting-started.svg
date: '2026-07-06'
---

# Your First Threat Model

The fastest way to understand threat modeling is to do a whole one badly, quickly, before you learn to do any part of it well. A rough end-to-end pass teaches you how the steps connect, which no amount of reading about individual techniques can. This page walks you through a complete threat model of Notely in about thirty minutes. It will be incomplete and imperfect, and that is the point: done is better than perfect.

We will run the loop from [The Four Questions](#) once, spending roughly ten minutes on the diagram, ten on threats, and ten on mitigations.

## Step 1: Sketch The System And Mark Trust Boundaries (10 min)

Draw the components and the data flowing between them, then draw dotted lines wherever trust changes. Do not aim for beauty; a whiteboard photo is a valid deliverable.

```text
        internet  :          your infrastructure           :   data stores
                  :                                         :
   [Browser SPA] --HTTPS--> [Load Balancer] --> [API Server] --> [PostgreSQL]
        |         :                                  |      :
        |         :                                  +----------> [Object Storage]
   [OIDC provider] <----- auth redirect -------------+      :
                  :                                         :
       (B1)                    (B2)              (B3)  (B4)
```

Boundaries: B1 browser to infrastructure, B2 edge to API, B3 API to database, B4 API to object storage and OIDC. If drawing this raises a question like "wait, does the token go in a cookie or local storage," stop and answer it; you just found your first finding. See [Assets & Trust Boundaries](#) for the fuller treatment.

## Step 2: Brainstorm Threats With The Four Questions (10 min)

Walk each boundary and ask "what can go wrong here." Use STRIDE (Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege) as prompts if you get stuck. Do not filter yet; list everything.

| # | Boundary | Threat | STRIDE |
| --- | --- | --- | --- |
| 1 | B1 | Session token stolen and replayed | Spoofing |
| 2 | B1 | User uploads a malicious file as an attachment | Tampering |
| 3 | B3 | Missing owner check lets one user read another's notes | Information disclosure |
| 4 | B1 | Bulk uploads exhaust the storage bucket | Denial of service |
| 5 | B4 | Manipulated OIDC redirect grants elevated access | Elevation of privilege |
| 6 | B2 | No rate limiting enables credential stuffing | Spoofing |
| 7 | B3 | No audit log; a bad actor's actions are undeniable | Repudiation |

Seven threats in ten minutes is plenty for a first pass. Keep [Attacker Profiles](#) loosely in mind so you skip the truly implausible.

## Step 3: Pick The Top Three And Note Mitigations (10 min)

You will not fix all seven now. Rank quickly by rough risk (likelihood times impact, see [Risk Basics](#)) and take the top three.

| Rank | Threat | Rough risk | Mitigation |
| --- | --- | --- | --- |
| 1 | Cross-user note read (#3) | Critical | Enforce owner check on every note query; add a test |
| 2 | Stolen session token (#1) | High | HttpOnly + Secure cookies, short token lifetime, TLS everywhere |
| 3 | Credential stuffing (#6) | High | Rate-limit login; enable MFA at the OIDC provider |

Write these down as tickets with owners. The remaining four are not gone; they are a documented backlog, which is an explicit decision rather than an oversight.

## What You Just Learned

In half an hour you answered all four questions: you described the system, found what can go wrong, decided what to do, and (by ranking and backlogging the rest) took a first cut at "did we do a good job." That loop is the entire practice. Everything else in this guide makes each step sharper.

```text
Q1 sketch --> Q2 brainstorm --> Q3 rank + mitigate --> (Q4 next time)
```

Do not polish this model now. Its value was teaching you the shape of the process; you will produce a better one after reading [The Four Questions](#) and the rest of Foundations.

## Practical Guidance

1. Timebox hard: ten minutes per step. Running out of time on step one and skipping the rest is the classic failure; a full rough loop teaches more.
2. Photograph the whiteboard and check it into the repo. An ugly artifact that exists beats a clean one you never make.
3. During brainstorming, capture every idea without judging it. Filtering and ranking come in step three, not before.
4. Convert your top three into tickets with named owners before you leave the room. Un-owned mitigations do not ship.
5. Plan to redo this after Foundations. The first model is a learning exercise; the second is the one you keep.
