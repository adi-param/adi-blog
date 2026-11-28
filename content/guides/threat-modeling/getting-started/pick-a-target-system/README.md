---
title: Pick A Target System
description: 'Choosing a small, real system to model throughout this guide.'
topic: Threat Modeling
group: Getting Started
order: 10
slug: pick-a-target-system
image: ../assets/getting-started.svg
date: '2026-07-06'
---

# Pick A Target System

You learn threat modeling by doing it on something concrete, not by reading about it in the abstract. The single most common way beginners stall is by choosing a target that is too big, too fuzzy, or too unfamiliar, and then drowning before they reach a single threat. This page helps you pick a target that will carry you through the whole guide, because every later exercise (assets, boundaries, threats, mitigations) assumes you have one in mind.

## Criteria For A Good First Target

The best first target is small, real, and known to you. Each of those three words is doing work.

| Criterion | Why it matters | Warning sign |
| --- | --- | --- |
| Small | Fits on one diagram you can hold in your head | You cannot draw it in ten minutes |
| Real | Threats connect to consequences you care about | You keep inventing hypothetical features |
| Known to you | You can answer "how does this actually work" | You are guessing at the data flows |

A good first target has roughly three to seven components, at least one trust boundary, some data worth protecting, and at least one external dependency. That is enough to exercise every core concept without overwhelming you. Avoid your entire company platform, a system you have only read about, or anything so trivial it has no boundaries (a static single-page site with no backend teaches little).

## A Provided Sample Architecture

If you do not have a suitable system of your own, use **Notely**, the running example throughout this guide. Notely is a small notes web application:

```text
[Browser SPA] --HTTPS--> [Load Balancer] --> [API Server (Node)] --> [PostgreSQL]
                                                     |
                                                     +--> [Object Storage bucket] (attachments)
                                                     |
                                                     +--> [External OIDC provider] (auth)
```

Notely deliberately hits every criterion: it is small (a handful of components), realistic (a shape you have seen many times), and fully specified here so you are never guessing. It has a client/server boundary, a network edge, a database, and two external dependencies (object storage and an identity provider). Users sign in through OIDC, create private notes stored in PostgreSQL, and upload attachments to the object store. Every worked example in later pages uses Notely, so if you adopt it you can check your answers against the text.

## Gathering The Inputs

Before you can model, collect three inputs. You do not need formal documents; notes on a page are fine.

- **Architecture.** The components and how data flows between them. A rough box-and-arrow sketch is the goal, the same one that answers "what are we building" in [The Four Questions](#). For Notely this is the diagram above.
- **Data.** What information the system stores, processes, and transmits, and how sensitive each item is. For Notely: user identities and emails, private note contents, and file attachments, with note contents being the crown jewels. This feeds directly into [Assets & Trust Boundaries](#).
- **Users and actors.** Who uses the system and in what roles, plus external systems that interact with it. For Notely: anonymous visitors, registered users, and the external OIDC provider. Knowing the actors sets up [Attacker Profiles](#).

| Input | Notely answer | Feeds into |
| --- | --- | --- |
| Architecture | 5 components, 4 trust boundaries | What are we building |
| Data | Identities, note contents, attachments | Assets and boundaries |
| Users/actors | Anonymous, registered, OIDC provider | Attacker profiles |

If you can fill in that table for your chosen system, you have enough to start. If you cannot, that gap is itself a finding: you do not fully understand the system you are about to build or run, and threat modeling has already earned its keep.

## Practical Guidance

1. Prefer a system you can fully describe over an impressive one you cannot. Familiarity beats scale for a first model.
2. If in doubt, adopt Notely. It is sized for learning and matches every worked example in this guide.
3. Timebox the input-gathering to an hour. Rough sketches are enough; you will refine them when you draw the diagram in [Your First Threat Model](#).
4. Write down what you are unsure about. Gaps in your understanding of the architecture are early findings, not embarrassments.
5. Keep the target the same across every page. The concepts compound only if you apply them to one system consistently.
