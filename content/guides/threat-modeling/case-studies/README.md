---
title: Overview
description: 'Worked examples: applying everything to real architectures.'
topic: Threat Modeling
group: Case Studies
order: 80
slug: overview
image: assets/case-studies.svg
date: '2026-07-06'
---

# Overview

Every technique in this guide (data flow diagrams, trust boundaries, STRIDE, ranking, mitigation, and process integration) is only worth learning if it produces a better system. This group is the payoff: three complete, worked threat models on architectures you will actually meet. Reading the method is not the same as running it, and the friction only becomes visible when you push a real system through end to end. These case studies exist to be imitated.

## The three systems

| Case study | System | Emphasis |
|------------|--------|----------|
| Web Application | Notely, a three-tier web app | The full method, start to finish |
| Kubernetes Cluster | A cluster hosting Notely | Mapping threats to hardening controls |
| CI/CD Pipeline | The pipeline that ships Notely | Supply-chain threats and SLSA |

**Web Application** is the anchor. It takes Notely (browser single-page app over HTTPS to a Node API, backed by PostgreSQL, attachments in an S3-style bucket, OIDC authentication, running on a cloud VM behind a load balancer) and works the whole method: a data flow diagram, a STRIDE-per-element table, a prioritized threat list, and mitigations. If you read only one, read this one.

**Kubernetes Cluster** models the platform Notely runs on. It leans on the separate Kubernetes Security guide: for each boundary in the cluster, it names the threat and then points to the hardening control that answers it, showing how threat modeling justifies each piece of cluster hardening rather than applying controls by checklist.

**CI/CD Pipeline** models the machinery that builds and ships Notely. Pipelines are high-privilege and often under-scrutinized: they hold signing keys, deploy credentials, and the ability to alter what runs in production. This study covers poisoned dependencies, compromised runners, and tampered artifacts, and maps mitigations to the SLSA supply-chain framework.

## How to read a worked model

Each study follows the same shape so you can compare them:

1. **Scope and assumptions.** What is in and out, and what we take for granted.
2. **Data flow diagram.** Elements, flows, and trust boundaries, drawn as text.
3. **STRIDE pass.** Threats enumerated per element or per boundary.
4. **Prioritized threats.** The handful that actually matter, ranked.
5. **Mitigations.** Concrete controls tied to each top threat.

The point is not to memorize Notely's threats. It is to internalize the rhythm: draw the system, walk the boundaries, enumerate with STRIDE, rank honestly, mitigate deliberately.

## Practical Guidance

1. Read **Web Application** first; it exercises the complete method and the others assume that fluency.
2. Treat each diagram as a starting point and redraw it for your own system rather than transcribing ours.
3. Notice how the same system appears at three altitudes (app, cluster, pipeline) and how the trust boundaries differ at each.
4. Use the Kubernetes and CI/CD studies to see how threat modeling justifies specific hardening controls instead of applying them by rote.
5. Carry the five-step rhythm into your next real design review, since the value is in the repetition, not in these examples.
