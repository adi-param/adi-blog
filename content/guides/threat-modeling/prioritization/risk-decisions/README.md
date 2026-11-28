---
title: Risk Decisions
description: 'Accept, mitigate, transfer, avoid, and recording the decision.'
topic: Threat Modeling
group: Prioritization
order: 53
slug: risk-decisions
image: ../assets/prioritization.svg
date: '2026-07-06'
---

# Risk Decisions

A rating tells you how bad a threat is. A risk decision says what you are going to do about it, and just as importantly, who said so. This is where threat modeling either produces action or evaporates. An unassigned "high" threat with no decision behind it is worse than useless, because it creates the illusion of diligence while nothing actually changes. This page covers the four responses to a rated threat, who owns each call, and how to keep those decisions alive as **Notely** evolves.

## The Four Responses To Risk

Every rated threat resolves to exactly one of four decisions. Naming them explicitly stops teams from defaulting to silent acceptance.

| Decision | What it means | Notely example |
| --- | --- | --- |
| Mitigate (reduce) | Add a control that lowers likelihood or impact. | Add server-side ownership checks so a user cannot edit another user's notes. |
| Eliminate (avoid) | Remove the feature or asset that creates the threat. | Drop a rich-text HTML preview feature whose sanitization risk is not worth the payoff, removing the XSS threat entirely. |
| Transfer | Shift the risk to another party. | Move attachment storage to a managed S3-style service so the provider owns storage-layer durability and some access controls; buy cyber insurance for breach costs. |
| Accept | Consciously decide to live with the risk. | Accept the low-rated denial-of-service against an internal metrics endpoint that is not internet-facing. |

Eliminate is the strongest and most underused option: a feature that does not exist cannot be attacked. Transfer never fully removes accountability, because Notely still owns the customer relationship even when a provider owns the infrastructure.

## Who Owns The Call

The single most important rule is that risk acceptance is a business decision, not an engineering one. An engineer can and should recommend, but the person who accepts a risk must be someone with the authority to answer for the consequences to users and to the business.

| Decision | Typical owner | Why |
| --- | --- | --- |
| Mitigate | Engineering lead or the team | It is a technical implementation choice within their remit. |
| Eliminate | Product owner | Removing a feature is a product tradeoff. |
| Transfer | Product owner plus finance/legal | Contracts, insurance, and liability are involved. |
| Accept | Product owner or a designated risk owner | Someone accountable to the business absorbs the consequence. |

The reason this must be explicit is accountability. If Notely accepts a risk that later becomes an incident, the organization needs to know that a named, authorized person weighed it, not that it slipped through. "The developer decided not to fix it" is not a defensible position; "the product owner accepted this documented risk on this date" is.

## Risk Registers That Stay Alive

The record of these decisions is the risk register (or risk log). Most registers die because they are write-only artifacts nobody revisits. A living register has a few properties.

- Each entry ties to a specific threat, its rating, the decision, the owner, and a date.
- Accepted risks carry an expiry or review date so acceptance is time-boxed, not permanent by default.
- Mitigated risks link to the tracking ticket and, later, to the test that proves the fix (see the sibling group Mitigations, especially Validating Mitigations).
- The register is reviewed on a cadence, not just at audit time.

A workable Notely register row looks like this:

| Threat | Rating | Decision | Owner | Date | Review by |
| --- | --- | --- | --- | --- | --- |
| Cross-user note tampering | Critical | Mitigate (ticket NOTE-482) | Eng lead | 2026-07-06 | On fix |
| DoS on internal metrics endpoint | Low | Accept | Product owner | 2026-07-06 | 2027-01-06 |

## Revisiting Accepted Risks

Acceptance is a snapshot, valid for the system as it was when the decision was made. Systems change, and change can silently invalidate an acceptance. Notely's metrics-endpoint DoS was acceptable because the endpoint was internal; the day someone puts it behind the public load balancer, the accepted risk is now a live exposure the register still marks "accepted." This is why review dates and change triggers matter. Re-open the relevant register entries whenever the architecture shifts, a new integration lands, the data classification rises, or the threat landscape changes. Tie a lightweight risk review into the same trigger that causes you to re-run the threat model itself.

## Practical Guidance

1. Force every rated threat to one of the four decisions; "no decision" is silent acceptance without an owner and must not be allowed.
2. Assign risk acceptance to a named person with business authority, never to whoever happened to be closest to the code.
3. Record decisions in a register with owner, date, and (for acceptances) a review-by date, so acceptance is time-boxed rather than forever.
4. Prefer eliminate over mitigate when a feature's risk outstrips its value; the cheapest control is a deleted attack surface.
5. Re-open accepted risks on architectural change, and link mitigations to the tests that prove them, as covered in the sibling group Mitigations.
