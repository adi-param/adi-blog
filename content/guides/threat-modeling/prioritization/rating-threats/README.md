---
title: Rating Threats
description: 'DREAD, bug bars, and simpler ways to rank threats.'
topic: Threat Modeling
group: Prioritization
order: 51
slug: rating-threats
image: ../assets/prioritization.svg
date: '2026-07-06'
---

# Rating Threats

A rating scheme exists to settle arguments, not to start them. When two engineers disagree about whether a threat matters, a good scheme gives them a shared vocabulary and a shared rubric so the disagreement resolves into a defensible number instead of a stalemate. A bad scheme invents precision it cannot support, so people either game it or ignore it. This page explains why DREAD, once the standard, fell out of favor, why bug bars and simple qualitative scales survive real teams, and how to rate threats on **Notely** consistently.

## The Core Model: Likelihood Times Impact

Strip away the branding and every serious rating scheme measures two things: how likely the threat is to be realized, and how much damage it does if it is. Risk is their product. Likelihood folds in how easy the attack is, how many attackers could attempt it, and whether the preconditions are common. Impact folds in the harm to confidentiality, integrity, and availability, plus reputational and regulatory fallout. A three-by-three matrix is usually enough.

| Likelihood \ Impact | Low | Medium | High |
| --- | --- | --- | --- |
| High | Medium | High | Critical |
| Medium | Low | Medium | High |
| Low | Low | Low | Medium |

For Notely's cross-user note-tampering threat (an authenticated user changes a note ID in an API request and edits someone else's note), likelihood is High (only an account and a guessed or enumerated ID are needed) and impact is High (integrity and confidentiality of user data), placing it in the Critical cell. Compare a threat where an attacker floods an unauthenticated health-check endpoint: likelihood Medium, impact Low, so it lands at Low. The matrix makes the gap obvious without pretending to two-decimal accuracy.

## DREAD And Why It Fell Out Of Favor

DREAD scored five factors (Damage, Reproducibility, Exploitability, Affected users, Discoverability) each 1 to 10, then averaged them. It felt rigorous and produced a tidy number. In practice it failed for concrete reasons.

| Problem | What went wrong |
| --- | --- |
| Subjective anchors | Nobody agreed whether Damage of Notely note tampering was a 6 or an 8; the 1 to 10 scale had no shared definitions. |
| False precision | Averaging five guesses to one decimal place implied accuracy the inputs never had. |
| Discoverability is dubious | Rewarding hard-to-find bugs assumes security by obscurity, which does not hold once a determined attacker looks. |
| Non-comparable scores | The same threat scored differently by two people, so scores could not be compared across a backlog. |

Microsoft, which popularized DREAD, moved away from it toward bug bars. Treat DREAD as history: understand it so you recognize it, but do not adopt it.

## Bug Bars: Definitions That Survive Arguments

A bug bar is a table of severity levels with concrete, product-specific definitions written in advance. Instead of asking "how bad is this on a scale of 1 to 10," you ask "which of these described situations does it match." Because the definitions are agreed before any specific threat is on the table, they are hard to argue with in the heat of triage.

| Severity | Notely bug bar definition |
| --- | --- |
| Critical | Unauthenticated remote takeover, or any user reading/modifying another user's notes or attachments at scale. |
| High | Authenticated privilege escalation, disclosure of another user's data requiring some effort, or auth bypass on a single endpoint. |
| Medium | Disclosure of non-sensitive data, denial of service recoverable by restart, or CSRF on a low-value action. |
| Low | Information leak of non-secret metadata, or issues requiring implausible preconditions. |

The cross-user tampering threat matches the Critical row directly, and no averaging is needed.

## Simple And Consistent Beats Precise And Uneven

For most teams the winning move is a three-level high/medium/low scale (or the four-level bar above) applied to every threat by the same rubric. Consistency is what lets you say threat A outranks threat B and be believed. A precise scheme applied unevenly, where one reviewer is harsh and another lenient, produces numbers that cannot be compared and therefore cannot sequence work. When you need an external, portable score for a specific vulnerability, reach for the sibling page CVSS, but recognize it answers a narrower question than your threat rating does.

## Practical Guidance

1. Write your bug bar before you rate anything; agreeing definitions in the abstract is far easier than in the middle of a triage fight.
2. Always rate on both axes, likelihood and impact, and record the reasoning for each so the score is inspectable later.
3. Do not adopt DREAD; if you inherit DREAD scores, re-rate them against a bug bar or a likelihood-times-impact matrix.
4. Keep the scale coarse (three or four levels) and apply it uniformly; resist the urge to add decimals the inputs cannot justify.
5. Route each rating into a decision (see the sibling page Risk Decisions) rather than leaving it as a label on a wiki.
