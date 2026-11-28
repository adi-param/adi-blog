---
title: Overview
description: 'The vocabulary: assets, trust boundaries, attackers, and risk.'
topic: Threat Modeling
group: Foundations
order: 20
slug: overview
image: assets/foundations.svg
date: '2026-07-06'
---

# Overview

You cannot reason precisely about a system's security with vague words. "Hackers might break in" is not a threat you can act on; "an attacker who steals a session cookie over an unencrypted link can read another user's private notes" is. This section builds the shared vocabulary that makes threat modeling concrete: what you are protecting, from whom, how likely and how damaging each problem is, and the four questions that hold it all together.

Think of Foundations as the dictionary the rest of the practice depends on. Every later step (enumerating threats, choosing mitigations, prioritizing work) reuses these terms.

## Why Vocabulary Matters

Fuzzy language hides disagreement. When one engineer says "the database is secure," another may hear "encrypted at rest" while a third hears "not reachable from the internet." Precise terms force the disagreement into the open, which is exactly where you want it during design. The four foundational concepts below give you that precision.

## The Core Concepts

| Concept | Question it answers | Page |
| --- | --- | --- |
| Assets and trust boundaries | What are we protecting, and where does trust change? | [Assets & Trust Boundaries](#) |
| Attacker profiles | Who might attack, and what can they do? | [Attacker Profiles](#) |
| Risk basics | How bad is it, and what do we tackle first? | [Risk Basics](#) |
| The four questions | How do we hold the whole process together? | [The Four Questions](#) |

## What You Are Protecting And From Whom

An **asset** is anything worth protecting: data, a capability, availability, or reputation. For Notely, the private contents of users' notes are the headline asset, but so is the integrity of the auth flow and the availability of the service.

A **trust boundary** is any place where the level of trust changes, for example where data crosses from the user's browser into your API server, or from your API server into the object storage bucket. Threats concentrate at boundaries because that is where one component must decide whether to trust another. An **attacker** is anyone whose goals conflict with yours, ranging from a bored opportunist running automated scans to a motivated insider. You defend against realistic attackers, not movie villains.

## Risk As Likelihood Times Impact, And Its Limits

Once you have a list of things that can go wrong, you need to rank them, because you cannot fix everything at once. The usual shorthand is:

```text
risk ~= likelihood x impact
```

A threat that is easy to exploit and leaks every user's notes ranks above one that requires physical access to a data center to cause a cosmetic glitch. This formula is a thinking aid, not a calculator. Both factors are estimates, impact is multidimensional, and false precision (a "risk score of 7.4") can mislead. [Risk Basics](#) covers the estimation problem and the four responses to risk: accept, mitigate, transfer, avoid.

## The Four Questions That Frame Everything

All of the above plugs into a single loop:

1. **What are we building?** Draw the system and its trust boundaries.
2. **What can go wrong?** Enumerate threats against assets at those boundaries, considering realistic attackers.
3. **What are we going to do about it?** Decide on a response for each threat and rank by risk.
4. **Did we do a good job?** Check coverage, verify mitigations shipped, and revisit as the system changes.

See [The Four Questions](#) for the detailed walkthrough. The rest of Foundations gives you the vocabulary each question needs.

## Practical Guidance

1. Learn the four terms (asset, trust boundary, attacker, risk) well enough to use them in a sentence about your own system before moving on.
2. When a security discussion feels stuck, name which concept is unclear. Usually people disagree about the asset or the boundary, not the fix.
3. Keep risk estimates rough and honest. A shared "high / medium / low" that the team believes beats a precise number nobody trusts.
4. Read the four pages in order, but expect to circle back. These concepts reinforce each other, and the second pass is where they click.
5. Tie every concept back to a concrete asset in your target system. Abstract security vocabulary only sticks when attached to something you care about protecting.
