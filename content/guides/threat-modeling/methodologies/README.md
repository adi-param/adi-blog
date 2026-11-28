---
title: Overview
description: 'Structured ways to find threats: STRIDE, attack trees, and friends.'
topic: Threat Modeling
group: Methodologies
order: 40
slug: overview
image: assets/methodologies.svg
date: '2026-07-06'
---

# Overview

Once you have decomposed the system, you need a repeatable way to walk it and surface threats, so that finding them does not depend on the cleverness or mood of whoever is in the room. That is what a methodology provides: a structured prompt that turns a diagram into a threat list. The methods differ in what they optimize for. Some are broad and cheap, some are deep and expensive, and some look for threats the others cannot see. Picking the right one for the job is the difference between a useful afternoon and a wasted week. This group covers four: STRIDE, Attack Trees, PASTA, and LINDDUN.

## The Four Methods at a Glance

| Method | Question it asks | Direction | Strength | Cost | Best for |
| --- | --- | --- | --- | --- | --- |
| STRIDE | "What can go wrong with each element?" | Forward, element by element | Broad, systematic coverage | Low to medium | The default first pass on any system |
| Attack Trees | "Every way to achieve this goal?" | Backward from a goal | Depth on one high-value target | Medium | Drilling into a critical asset |
| PASTA | "What business risk does this threat create?" | Forward, risk and business first | Business alignment, prioritization | High (7 stages) | High-stakes systems needing executive buy-in |
| LINDDUN | "What privacy harm can occur?" | Forward, privacy-focused | Finds privacy threats STRIDE misses | Medium to high | Systems handling personal data |

These are complementary, not competing. A realistic program uses STRIDE for breadth, an attack tree to go deep on the one or two scariest goals STRIDE surfaces, LINDDUN when personal data is in scope, and PASTA only when the business context demands rigorous, risk-ranked output.

## Category-Based Versus Goal-Based

The methods split into two families, and knowing which family you are in explains their strengths.

| Family | Direction | Members | Trade-off |
| --- | --- | --- | --- |
| Category-based | Forward: walk the system, apply a fixed set of categories | STRIDE, LINDDUN | Systematic coverage, but shallow on any single path |
| Goal-based | Backward: fix an attacker goal, find every path | Attack Trees | Deep on one goal, but does not scale to a whole system |
| Risk-based wrapper | Business context first, technical analysis inside | PASTA | Business-aligned and prioritized, but slow and input-hungry |

Category-based methods answer "have we looked everywhere?" Goal-based methods answer "how exactly would they get in?" Most engagements need both: breadth first, then depth on what breadth surfaced.

## STRIDE as the Default

STRIDE is the recommended starting point because it is the cheapest way to get systematic coverage. It gives you six threat categories (Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege) and a mechanical procedure: apply the relevant categories to each element of your DFD. Because it is anchored to the diagram from Data Flow Diagrams, it is hard to skip a component, and the categories keep a mixed team from tunnelling on their favourite threat. Start here on almost any system. See STRIDE.

## Attack Trees for Depth

STRIDE tells you a category applies to an element; it does not tell you the full chain of steps an attacker would take to exploit it. Attack trees do. You pick one goal ("read another tenant's notes"), make it the root, and decompose it into the AND/OR combinations of sub-steps that achieve it, down to leaves you can judge for feasibility and cost. Trees are the right tool when a single asset is valuable enough to justify deep, adversarial analysis, and they pair naturally with STRIDE: STRIDE finds the goal, the tree explores the paths. See Attack Trees.

## When Heavier Frameworks Earn Their Cost

PASTA and LINDDUN cost more and should be reached for deliberately.

| Signal | Reach for |
| --- | --- |
| Personal data, regulatory exposure (GDPR-style), consent flows | LINDDUN |
| High-stakes system, need to rank threats by business impact and win executive support | PASTA |
| A small internal tool with no PII and modest impact | Neither; STRIDE alone is enough |

PASTA earns its seven stages when the audience is the business and threats must be tied to money and mission, not just to technical categories. See PASTA. LINDDUN earns its weight the moment personal data is involved, because security-focused methods systematically overlook privacy harms such as linkability and non-repudiation of a user's actions. See LINDDUN.

## A Layered Workflow for Notely

To make the combination concrete, a realistic pass over the sample Notely system layers the methods:

1. Run STRIDE over the level-1 DFD for breadth. It surfaces, among others, an elevation-of-privilege risk: a user reaching an admin route and reading every tenant's notes.
2. Take that scariest goal into an attack tree. The tree reveals the cheapest paths (a missing authorization check and a missing admin tenant check) and ranks them ahead of costlier token-theft paths.
3. Run LINDDUN because Notely stores personal data. It adds privacy threats STRIDE never raised: audit logs enabling user profiling, and deleted notes surviving in backups.
4. If Notely were a regulated, revenue-critical product, wrap all of the above in PASTA so the final output is a business-risk-ranked, defensible backlog.

Each layer feeds the next, and no single method would have produced the whole picture on its own. The lesson is to treat the methods as a toolkit, not a menu: pick the layers the system's stakes and data justify, run them in breadth-then-depth order, and let the output of one seed the next.

## How to Choose in Practice

1. Always run STRIDE first for breadth; it is the cheapest path to systematic coverage and it structures everything after it.
2. Add LINDDUN whenever the system stores or processes personal data, because STRIDE will not surface privacy harms.
3. Build an attack tree for each of the one or two highest-value goals STRIDE reveals, to understand real exploit paths and defenses.
4. Reserve PASTA for high-stakes systems where output must be risk-ranked and defensible to business stakeholders.
5. Combine rather than compete: use each method for the layer it is best at and feed findings from one into the next.
6. Match effort to stakes; a low-impact internal tool does not need PASTA, and forcing it wastes the goodwill you will need for the systems that do.
