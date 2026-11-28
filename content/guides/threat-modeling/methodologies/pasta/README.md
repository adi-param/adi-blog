---
title: PASTA
description: >-
  The seven-stage, risk-centric methodology for business-aligned threat
  modeling.
topic: Threat Modeling
group: Methodologies
order: 43
slug: pasta
image: ../assets/methodologies.svg
date: '2026-07-06'
---

# PASTA

PASTA (Process for Attack Simulation and Threat Analysis) is a heavier, seven-stage methodology that starts from business objectives rather than from a diagram. It exists because a technical threat list, however complete, does not tell a business what to spend money on. PASTA's whole point is to end with threats ranked by the business risk they create, backed by evidence, so that security investment is defensible to the people who fund it. That rigor costs real time, so PASTA earns its place only on high-stakes systems, as noted in the Methodologies Overview.

## When to Use It

Use PASTA when the audience is the business and the stakes are high enough that "trust us, this is risky" will not do: regulated products, revenue-critical services, or anything where you must justify security spend to executives. For a small internal tool, PASTA is overkill; STRIDE alone suffices. PASTA also assumes you have the inputs (business context, real threat intelligence, testing capacity) to feed its later stages; without them the process stalls.

## The Seven Stages

Each stage produces an artifact that feeds the next, moving from business context down to technical attacks and back up to risk.

| # | Stage | Question | Notely artifact |
| --- | --- | --- | --- |
| 1 | Define objectives | What business goals and compliance needs are at stake? | "Users trust Notely with private notes; a breach ends the product" |
| 2 | Define technical scope | What is the system, its stack and dependencies? | The DFD, tech list (Node, PostgreSQL, S3, OIDC, cloud VM, LB) |
| 3 | Application decomposition | How does data flow and where are the trust boundaries? | The labelled DFD and boundary overlay from Decomposition |
| 4 | Threat analysis | What threats are real for this kind of system, per intelligence? | "Credential stuffing and token theft are common against note and SaaS apps" |
| 5 | Vulnerability analysis | Which weaknesses actually exist here? | "Attachment upload lacks type validation; admin route missing tenant check" |
| 6 | Attack modeling | How would an attacker chain these into an attack? | An attack tree for "read another tenant's notes" |
| 7 | Risk and impact analysis | What is the business risk, and what do we fix first? | Ranked list: tenant-isolation gap = critical, fix now; DoS = medium |

Stage 6 is where PASTA reuses the technique from Attack Trees, and stages 4 and 5 are where it demands external threat intelligence and real testing that STRIDE never asks for.

## What PASTA Adds Over STRIDE, and What It Costs

| Dimension | STRIDE | PASTA |
| --- | --- | --- |
| Starting point | The diagram | Business objectives |
| Output | Categorized threat list | Business-risk-ranked, evidence-backed threats |
| Uses threat intelligence | No | Yes (stage 4) |
| Uses real vulnerability testing | No | Yes (stage 5) |
| Effort | Hours to a day | Days to weeks, multiple roles |
| Audience | Engineers | Engineers plus business and risk owners |

PASTA does not replace STRIDE; it wraps a STRIDE-style technical analysis inside a business-risk framework and grounds it in evidence. The added value is prioritization the business can act on. The cost is that it needs business stakeholders, threat intelligence, and testing effort, so it is slow and hard to sustain across many systems.

## Worked Slice: Notely, Stages 1, 4, and 7

To make the weight concrete, three stages against Notely.

- Stage 1 (objectives): Notely's business runs on the promise of confidential notes. A disclosure of one tenant's notes to another is an existential, not merely technical, risk. Compliance: personal data means GDPR-style obligations apply (handed to LINDDUN for the privacy view).
- Stage 4 (threat analysis): Threat intelligence for SaaS note apps highlights token theft, credential stuffing against the OIDC login, and broken object-level authorization. These are prioritized as realistic, not hypothetical.
- Stage 7 (risk): Combining the missing tenant check found in stage 5 with the attack path modeled in stage 6, the "cross-tenant note read" threat is rated critical (high likelihood, existential impact) and scheduled for immediate remediation, while a request-flood DoS is rated medium and queued. The output is a ranked backlog a product owner can sign off on.

## Practical Guidance

1. Reserve PASTA for high-stakes or regulated systems; use STRIDE for everything else and do not force the seven stages where they are not warranted.
2. Begin at stage 1 with real business objectives from a business owner, not from engineering assumptions; the ranking at the end is only as good as this input.
3. Reuse your decomposition artifacts for stages 2 and 3 rather than redrawing; PASTA builds on the DFD and boundaries you already have.
4. Feed stage 4 with actual threat intelligence for your system class, so the analysis reflects real adversaries, not a generic checklist.
5. Model stage 6 with attack trees, carrying the highest-value goals straight from your STRIDE pass.
6. End every engagement at stage 7 with a business-risk-ranked, owned remediation backlog; that ranked output is the entire reason to pay PASTA's cost.
