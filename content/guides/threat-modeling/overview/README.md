---
title: Overview
description: >-
  What threat modeling is, the four questions it answers, and how this
  guide is structured.
topic: Threat Modeling
group: Overview
order: 0
slug: overview
image: assets/overview.svg
date: '2026-07-06'
---

# Overview

Most security failures are not caused by exotic exploits. They are caused by a design decision nobody examined: a trust boundary assumed to be safe, a token nobody thought could be stolen, an input nobody expected to be hostile. Threat modeling is the practice of finding those decisions before an attacker does. It is structured "what can go wrong" thinking applied to a system while you can still change it cheaply, on a whiteboard rather than in an incident postmortem.

This guide teaches threat modeling as a repeatable process, not a checklist. The goal is a habit of mind: given any system, you can sketch it, reason about how it could be abused, decide what to do, and check your work.

## What Threat Modeling Is

Threat modeling is a disciplined way to answer four questions about a system:

1. What are we building?
2. What can go wrong?
3. What are we going to do about it?
4. Did we do a good job?

That frame, popularized by Adam Shostack, is the spine of everything here. Question one produces a shared picture of the system. Question two enumerates threats against that picture. Question three turns threats into decisions (fix, accept, transfer, or avoid). Question four checks that the model matched reality and that the work actually happened. See [The Four Questions](#) for the full treatment.

Threat modeling is a thinking and process discipline. It is mostly conversation and diagrams, not tools or commands. A model produced by three engineers arguing at a whiteboard for an hour is usually worth more than a diagram no one discussed.

## What It Is Not

| Threat modeling is | Threat modeling is not |
| --- | --- |
| Design-time reasoning about abuse | A penetration test or scan |
| A structured conversation | A document you file and forget |
| Continuous, revisited as design changes | A one-time gate before launch |
| Focused on your specific system | A generic security checklist |
| Owned by the people building the thing | Outsourced entirely to a security team |

Scanners and pen tests find flaws in what you already built. Threat modeling finds flaws in what you are about to build, which is far cheaper to fix.

## The Running Example: Notely

Every worked example in this guide uses one consistent target system so the concepts stack instead of resetting each page. That system is **Notely**, a small notes web application:

```text
[Browser SPA] --HTTPS--> [Load Balancer] --> [API Server (Node)] --> [PostgreSQL]
                                                     |
                                                     +--> [Object Storage bucket] (attachments)
                                                     |
                                                     +--> [External OIDC provider] (auth)
```

Notely lets users sign in through an external OIDC identity provider, create and edit private notes, and upload file attachments stored in an S3-style object storage bucket. Notes and metadata live in PostgreSQL. The API server runs on a cloud VM behind a load balancer. This is deliberately ordinary: it has a client, a server, a database, external dependencies, and trust boundaries between all of them, which is enough to exercise every core idea.

You are encouraged to model your own system in parallel, but if you do not have one handy, Notely is your target. See [Pick A Target System](#).

## How This Guide Is Structured

| Group | What you get |
| --- | --- |
| Overview | This page: the frame and the running example |
| Getting Started | Pick a target, learn the tooling, build a first model in 30 minutes |
| Foundations | The vocabulary: the four questions, assets and trust boundaries, attacker profiles, risk |

The recommended path is to read this page, do [Your First Threat Model](#) end to end even though it will feel rough, then return to Foundations to sharpen each concept. Doing a full loop early matters more than getting any single step right.

## Practical Guidance

1. Anchor every session on the four questions, in order. If a discussion drifts, ask which question you are currently answering.
2. Model with the people who build the system. Their mental model is the raw material; a security specialist facilitates but should not be the sole author.
3. Start from a diagram everyone agrees on. Disagreements about "what are we building" surface real bugs before you reach threats.
4. Prefer a rough model now over a polished one later. A whiteboard photo checked into the repo beats a perfect document that never ships.
5. Treat the model as living. Revisit it when the design changes, and use question four to confirm the model still matches reality.
