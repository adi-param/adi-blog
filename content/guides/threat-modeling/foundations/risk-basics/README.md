---
title: Risk Basics
description: 'Likelihood, impact, and why you cannot fix everything.'
topic: Threat Modeling
group: Foundations
order: 23
slug: risk-basics
image: ../assets/foundations.svg
date: '2026-07-06'
---

# Risk Basics

A threat model that ends with fifty unranked threats is a to-do list nobody can act on. You have finite time and budget, so the point of risk thinking is not to eliminate danger but to spend your limited attention where it does the most good. Risk basics give you a shared language for "how bad is this, really" so a team can agree on what to fix first and what to consciously leave alone.

This is question three of [The Four Questions](#): once you know what can go wrong, risk tells you what to do about it and in what order.

## Risk As Likelihood Times Impact

The working definition of risk is:

```text
risk ~= likelihood x impact
```

**Likelihood** is how probable it is that a threat is exploited, driven by how easy the attack is and whether a motivated [attacker](#) exists. **Impact** is how much it hurts if it happens, across confidentiality, integrity, availability, and reputation. A threat needs both to matter: a catastrophic-but-impossible event and a trivial-but-constant annoyance can share a similar risk.

| Threat (Notely) | Likelihood | Impact | Rough risk |
| --- | --- | --- | --- |
| Cross-user note read via missing auth check | High | High | Critical |
| Credential stuffing on login | High | Medium | High |
| Attachment upload exhausts storage | Medium | Medium | Medium |
| OIDC provider brief outage | Medium | Low | Low |
| Data-center physical breach | Very low | High | Low |

## The Estimation Problem

The formula is a thinking aid, not a calculator, and its inputs are estimates. Three traps to avoid:

- **False precision.** A "risk score of 7.4" implies a rigor the underlying guesses do not have. Coarse bands (high / medium / low) are honest and usually enough.
- **Impact is multidimensional.** Reducing "leaks every user's notes" and "one-hour outage" to the same single number hides what actually differs about them.
- **Likelihood shifts.** New tooling, a public exploit, or growth in your user base can turn a low-likelihood threat high overnight, so estimates need revisiting.

Use the numbers to sort and discuss, never to pretend the ranking is exact. A ranking the team believes and can defend is worth more than a spreadsheet nobody trusts.

## The Four Responses To Risk

For every threat you choose one of four responses. "Fix it" is only one of them.

| Response | Meaning | Notely example |
| --- | --- | --- |
| Mitigate | Reduce likelihood or impact | Enforce owner checks to stop cross-user reads |
| Accept | Acknowledge and live with it | Tolerate a rare short OIDC outage |
| Transfer | Shift the cost to someone else | Buy cyber insurance; use a managed database with an SLA |
| Avoid | Remove the feature or exposure | Drop public note-sharing rather than secure it |

Acceptance is a real, respectable choice when the risk is genuinely low or the cost of mitigation exceeds the harm, provided the decision is explicit and owned. The danger is *implicit* acceptance, where a threat is simply forgotten.

## Why Unranked Threat Lists Fail

An unranked list treats a critical cross-user data leak and a cosmetic error message as equals, so the team either tries to fix everything (and burns out or ships late) or picks arbitrarily (and misses the important ones). Ranking by risk does two things: it puts the critical items at the top where they get done, and it makes the low items an explicit, defensible "not now" rather than an accidental omission. Without ranking, question four of [The Four Questions](#) has nothing to check the work against.

## Practical Guidance

1. Score every threat with a coarse band (high / medium / low) for likelihood and impact, then sort. Precision beyond that is usually false.
2. Attach one of the four responses (mitigate, accept, transfer, avoid) to each threat. A threat with no decision is an accident waiting to happen.
3. Make acceptance explicit and owned. Write down who accepted the risk and when, so it can be revisited rather than forgotten.
4. Re-rank when circumstances change. A new public exploit or a jump in user count can move a low-risk threat to the top of the list.
5. Fix from the top down and stop when risk drops below what you are willing to tolerate. The goal is good-enough, not zero.
