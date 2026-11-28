---
title: Validating Mitigations
description: 'Answering question four: did we actually do a good job?'
topic: Threat Modeling
group: Mitigations
order: 63
slug: validating-mitigations
image: ../assets/mitigations.svg
date: '2026-07-06'
---

# Validating Mitigations

The fourth threat-modeling question is "did we do a good job?" and it is the one teams most often skip. A requirement can be written and then misimplemented; a control can be present and still bypassable; a fix can close one threat and open another. Validation is how you replace hope with evidence. An unverified mitigation is a guess wearing the costume of a fix. This page covers testing mitigations at every level, re-running the model after you change the system, and the metrics that tell you the process is actually working, all against **Notely**.

## Testing Mitigations At Every Level

Different tests catch different failures, so validation is layered just as controls are. Match the test to the assurance you need.

| Level | What it verifies | Notely example |
| --- | --- | --- |
| Unit test | The specific control logic behaves as specified. | A test that a request for a non-owned note returns 404, covering owner, non-owner, and unauthenticated callers. |
| Integration test | The control holds across component boundaries. | End-to-end: log in via OIDC, attempt cross-user note access through the real API and DB, assert denial. |
| Static analysis / lint | The control is present everywhere it should be. | A CI rule flagging any route handler missing the authorization middleware. |
| Dynamic scan (DAST) | Known vulnerability classes are absent at runtime. | Automated scan for reflected XSS and missing security headers on Notely's endpoints. |
| Penetration test | A skilled human cannot bypass the control as scoped. | A tester attempts IDOR, token replay, and bucket enumeration against staging. |
| Red teaming | The organization detects and responds to a realistic attack. | An unannounced exercise chaining XSS to session theft to data exfiltration, measuring whether Notely's monitoring notices. |

The tests near the top are cheap, fast, and belong in CI so regressions are caught the moment the ownership check is accidentally removed. The tests near the bottom are expensive and periodic, and they find the flaws that automated checks structurally cannot, such as flawed business logic or weak detection.

## The Ownership-Check Fix, Validated

Take Notely's cross-user tampering fix. The security requirement said the API must return 404 for notes the caller does not own (see the sibling page Security Requirements). Validation for that one requirement spans levels: a unit test pins the handler's behavior for owner and non-owner; an integration test proves it holds through the real database; a lint rule ensures every note route carries the authorization middleware so a new endpoint cannot silently omit it; and the next penetration test includes an IDOR attempt as a regression check. Only when the control survives all of these do you record the threat as mitigated in the risk register (see the sibling group Prioritization, Risk Decisions).

## Re-Running The Model After Mitigation

A mitigation changes the system, and a changed system can have new threats. After a significant fix, re-run the relevant slice of the threat model and ask two questions: is the original threat actually gone, and did the fix introduce anything new? Notely's move to pre-signed attachment URLs closes direct bucket access but introduces a new threat: a leaked or over-long-lived pre-signed URL grants access to anyone who holds it. That new threat must be enumerated, rated, and mitigated (short expiry, user scoping) just like any other. Re-running the model also catches the silent-invalidation problem: a refactor that moves the metrics endpoint behind the public load balancer reactivates a risk the register still lists as accepted.

## Metrics That Indicate The Process Works

Process metrics tell you whether threat modeling is a living practice or a compliance ritual. Use a few, and watch trends rather than absolute numbers.

| Metric | What a healthy trend looks like |
| --- | --- |
| Percentage of rated threats with a recorded decision | Approaching 100%; no threat left in limbo. |
| Percentage of mitigations with an automated test | Rising; fixes are pinned against regression. |
| Time from threat identified to mitigation shipped | Falling for high-severity threats. |
| Threats found in pentest that the model missed | Falling; the model's coverage is improving. |
| Accepted risks past their review date | Near zero; acceptance stays time-boxed. |

Beware vanity metrics like raw threat count, which rewards noise. The goal is not more threats found but more real risk closed and kept closed.

## Practical Guidance

1. Validate every mitigation before marking it done; an untested control is an assumption, not a fix.
2. Layer your tests: put fast unit, integration, and lint checks in CI, and reserve periodic penetration tests and red teaming for what automation cannot catch.
3. Pin each fix with an automated regression test so a future refactor cannot silently reopen the threat.
4. Re-run the affected part of the model after any significant mitigation, checking both that the old threat is gone and that no new one was introduced.
5. Track a small set of process metrics (decision coverage, test coverage of mitigations, overdue accepted risks) and act on the trends.
