---
title: Overview
description: 'Deciding what matters: rating threats and choosing what to fix first.'
topic: Threat Modeling
group: Prioritization
order: 50
slug: overview
image: assets/prioritization.svg
date: '2026-07-06'
---

# Overview

A threat model that finds thirty threats has not helped anyone until the team knows which three to fix this sprint. Prioritization is the bridge between enumeration and action. Engineering time is finite, so every threat competes for the same budget as features and bug fixes. Without a shared way to rank threats, the loudest voice or the most recent incident wins, and genuinely dangerous flaws sit behind cosmetic ones. This group covers how to rate threats, how to read industry scores like CVSS, and how to turn a rating into an explicit, owned decision.

Consider **Notely**, a notes web application: a browser single-page app talking over HTTPS to a Node API server, which reads and writes PostgreSQL, stores attachments in an S3-style bucket, and delegates login to an external OIDC provider, all running on a cloud VM behind a load balancer. A single threat modeling session on Notely can easily surface two dozen threats. Prioritization is what lets the team spend its next two weeks on the tampering threat that lets one user edit another user's notes rather than on a theoretical denial-of-service against an internal metrics endpoint.

## Why Rating Comes Before Fixing

Two forces make rating unavoidable. First, threats are not equally serious: a spoofing threat that hands an attacker another user's session is worse than an information-disclosure threat that leaks a non-secret build number. Second, mitigations are not equally cheap: adding an authorization check on one endpoint is hours of work, while re-architecting attachment storage is weeks. Rating gives you the numerator (how bad) so you can weigh it against the denominator (how costly to fix) and sequence work sensibly.

## What This Group Covers

| Page | Question it answers |
| --- | --- |
| Rating Threats | How do we score a threat's severity so the team agrees and the score survives argument? |
| CVSS | What does the industry-standard vulnerability score measure, and where does it fall short for threat modeling? |
| Risk Decisions | Once a threat is rated, who decides to fix, avoid, transfer, or accept it, and how is that recorded? |

## Risk As Likelihood Times Impact

The durable core of every rating scheme is the same relationship: risk rises with both the **likelihood** that a threat is realized and the **impact** if it is. A threat that is trivial to exploit but harmless is low risk; so is a catastrophic threat that requires physical access to a locked data center. The danger lives in the top-right corner where both are high. Notely's cross-user note-tampering threat scores high on both axes: it needs only an authenticated account and a changed ID in a request (high likelihood), and it breaches the confidentiality and integrity users trust the product with (high impact). Rating Threats develops this into a usable qualitative matrix and explains why the once-popular DREAD scheme has largely been abandoned.

## Feeding Decisions, Not Reports

The output of prioritization is not a ranked list for its own sake. It is the input to a decision recorded against an owner. A rating of "high" means little until someone with authority chooses to mitigate it and a requirement lands in the backlog, or chooses to accept it and signs their name to that choice. Risk Decisions covers who holds that authority and how accepted risks stay visible instead of quietly evaporating. Everything rated here flows into the sibling group Mitigations, where threats become controls, security requirements, and validated fixes.

## Practical Guidance

1. Rate every threat you enumerate, even quickly, so nothing leaves the session unranked and therefore invisible to planning.
2. Prefer a consistent coarse scale (high/medium/low) applied uniformly over a precise scheme applied unevenly; consistency is what makes ratings comparable.
3. Always rate on two axes, likelihood and impact, rather than a single gut-feel number, so the reasoning is inspectable and debatable.
4. Treat any external score such as CVSS as an input to your rating, not a replacement for it; your rating must reflect Notely's context.
5. Do not let a rating sit as data; route every rated threat to a named owner who makes and records a decision, as described in Risk Decisions.
