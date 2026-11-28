---
title: Overview
description: 'From threats to fixes: controls, requirements, and validating the result.'
topic: Threat Modeling
group: Mitigations
order: 60
slug: overview
image: assets/mitigations.svg
date: '2026-07-06'
---

# Overview

Threat modeling is often framed as answering four questions: what are we building, what can go wrong, what are we going to do about it, and did we do a good job? The first two questions produce threats. This group answers the last two. Finding threats feels like progress, but a threat that is never mitigated is just a documented way to get breached. Mitigation is where the work pays off: turning "an attacker could edit another user's notes" into a shipped control, a durable requirement, and a test that proves it holds.

The running example is **Notely**, a notes web app: a browser single-page app over HTTPS to a Node API server, backed by PostgreSQL, with attachments in an S3-style bucket, login via external OIDC, all on a cloud VM behind a load balancer. Its threats have already been enumerated and rated in the sibling group Prioritization. This group takes those rated threats and closes them.

## From Threat To Fix

Mitigation is a short pipeline, and each stage has a dedicated page.

| Stage | Page | Output |
| --- | --- | --- |
| Choose the control | Mapping Threats To Controls | The standard control for each threat category, plus defence in depth. |
| Write it down durably | Security Requirements | Testable requirements developers can build against. |
| Prove it works | Validating Mitigations | Evidence that the control actually closes the threat. |

The stages are ordered but not one-way: writing a requirement often reveals that the chosen control is impractical, sending you back to reconsider the mapping.

## Controls Come From Catalogs, Not Imagination

You rarely need to invent a control. For a given threat category there is almost always a standard, well-understood answer: spoofing is answered by authentication, tampering by integrity controls, and so on. Established catalogs codify these so you are not starting from a blank page. Two are worth knowing: the OWASP Application Security Verification Standard (ASVS), which is close to Notely's web-app world, and NIST SP 800-53, a broad controls catalog common in regulated environments. Mapping Threats To Controls shows how to go from a STRIDE category to a concrete control and how to layer controls so no single failure is fatal.

## Requirements Are The Durable Output

A control drawn on a whiteboard is forgotten by the next sprint. The durable artifact of threat modeling is a **security requirement**: a specific, testable statement that lands in the backlog and gets built like any other requirement. "The API must verify that the authenticated user owns a note before returning or modifying it" outlives the meeting, the diagram, and the people who attended. Security Requirements covers how to phrase these so developers can implement them and testers can verify them, and how to make them stick in the backlog rather than in a report.

## You Have To Check

The fourth question, did we do a good job, is the one teams skip. A requirement can be written and still misimplemented; a control can be present and still bypassable. Validating Mitigations covers testing at every level, from unit tests that pin an authorization check to penetration tests and red teaming, and re-running the threat model after mitigation to confirm the threat is actually gone and no new one was introduced.

## Practical Guidance

1. Treat every rated threat from Prioritization as owing a mitigation decision; do not let enumeration be the end of the process.
2. Reach for a standard control from a catalog such as OWASP ASVS or NIST 800-53 before inventing one; the common threats have known answers.
3. Convert each chosen control into a testable security requirement in the backlog, because a requirement is what survives past the meeting.
4. Layer controls so a single failure is not a breach; defence in depth is covered in Mapping Threats To Controls.
5. Validate every mitigation with a test and re-run the model, as covered in Validating Mitigations; an unverified fix is a hopeful guess.
