---
title: CVSS
description: The common vulnerability scoring system and its proper role.
topic: Threat Modeling
group: Prioritization
order: 52
slug: cvss
image: ../assets/prioritization.svg
date: '2026-07-06'
---

# CVSS

The Common Vulnerability Scoring System (CVSS) is the number you see attached to almost every published vulnerability: a 0.0 to 10.0 score maintained by FIRST and reported in national vulnerability databases. Because it is standardized and portable, it is tempting to reuse it as your threat rating. It has a real role in prioritization, but it answers a narrower question than a threat model asks. This page walks the base metrics through a worked **Notely** example, explains the gap between scoring a vulnerability and rating a risk, and shows how to pair CVSS with exploitability data.

## What CVSS Measures

CVSS scores the intrinsic severity of a specific, concrete vulnerability, most often a coding flaw with a CVE identifier. Its Base metric group captures how the vulnerability is exploited and what it damages, independent of any particular deployment. There are also Temporal (now Threat) and Environmental groups that adjust for exploit maturity and for your specific environment, but the number that gets published and quoted is almost always the Base score alone.

| Base metric | Values | Meaning |
| --- | --- | --- |
| Attack Vector (AV) | Network, Adjacent, Local, Physical | How remote the attacker can be. |
| Attack Complexity (AC) | Low, High | Whether special conditions are needed. |
| Privileges Required (PR) | None, Low, High | What access the attacker must already hold. |
| User Interaction (UI) | None, Required | Whether a victim must do something. |
| Scope (S) | Unchanged, Changed | Whether the impact crosses a security boundary. |
| Confidentiality/Integrity/Availability (C/I/A) | None, Low, High | The impact on each property. |

## A Worked Score For A Notely Threat

Take Notely's cross-user note-tampering flaw: an authenticated user changes a note ID in an API request and reads or edits another user's note because the server never checks ownership. Mapping it to CVSS v3.1 Base:

| Metric | Value | Why |
| --- | --- | --- |
| Attack Vector | Network | Exploited over HTTPS to the API. |
| Attack Complexity | Low | No special timing or configuration; just change an ID. |
| Privileges Required | Low | Any ordinary logged-in Notely account. |
| User Interaction | None | The victim need do nothing. |
| Scope | Unchanged | Impact stays within the app's authorization scope. |
| Confidentiality | High | Full read of another user's notes. |
| Integrity | High | Full modification of another user's notes. |
| Availability | None | Data is not made unavailable. |

The vector string is `CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:N`, which computes to a Base score of **8.1 (High)**. You do not need to memorize the formula; a calculator produces it from the vector. What matters is that the vector documents your reasoning transparently, and 8.1 aligns with the Critical/High rating the bug bar gave the same threat in the sibling page Rating Threats.

## The Context Gap: Vulnerabilities Are Not Risks

CVSS scores a vulnerability in isolation. Risk depends on your context, which the Base score deliberately ignores.

- A CVSS 9.8 flaw in a library Notely bundles but never calls on a reachable path is a lower risk than its score implies.
- A CVSS 5.3 information disclosure that leaks Notely session tokens may be a higher risk than its score implies, because those tokens unlock everything else.
- CVSS has no concept of how valuable the affected asset is to your business, how many users are exposed, or whether a compensating control already blocks the path.

The Environmental metric group can encode some of this, but it is rarely populated in practice. So treat a published Base score as a strong starting signal, then adjust for Notely's reality using the likelihood-times-impact reasoning from Rating Threats before you decide anything.

## Pairing CVSS With Exploitability Data

CVSS says how bad a flaw could be, not how likely it is to be attacked right now. Two datasets close that gap.

| Source | What it adds |
| --- | --- |
| EPSS (Exploit Prediction Scoring System) | A probability (0 to 1) that a given CVE will be exploited in the wild in the next 30 days. |
| CISA KEV (Known Exploited Vulnerabilities) | A curated list of CVEs confirmed to be actively exploited. |

A vulnerability with a high CVSS score, a high EPSS probability, and a place on the KEV list is a fix-now item; a high CVSS score with a near-zero EPSS and no KEV entry can often wait. This combination brings the missing likelihood axis back into a scheme that, on its own, only measures impact-like severity.

## Practical Guidance

1. Use CVSS for concrete, published vulnerabilities (CVEs in Notely's dependencies), not as the rating scheme for design-level threats, which the sibling page Rating Threats handles better.
2. Always record the full vector string, not just the number, so the reasoning behind a score is auditable and adjustable.
3. Adjust every Base score for Notely's context before acting; ask what the affected asset is worth and whether a control already blocks the path.
4. Combine CVSS with EPSS and the CISA KEV list so you sequence by likely-and-severe, not merely severe.
5. Feed the adjusted result into a recorded decision (see Risk Decisions); a score is an input, not a verdict.
