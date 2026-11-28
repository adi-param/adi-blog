---
title: Security Requirements
description: Turning threats into requirements developers can implement and test.
topic: Threat Modeling
group: Mitigations
order: 62
slug: security-requirements
image: ../assets/mitigations.svg
date: '2026-07-06'
---

# Security Requirements

A threat is a story about an attacker. A control is a thing you might build. Neither is something a developer can pick up and implement on a Tuesday. The security requirement is the artifact that bridges the gap: a specific, testable statement of what the system must (or must not) do. It is also the most durable output of the whole exercise. Diagrams get stale and meeting notes get lost, but a requirement in the backlog gets built, reviewed, and tested like any other. This page shows how to convert "an attacker could X" into a requirement developers can implement, how to make requirements stick, and how abuse cases feed them.

## From "Attacker Could X" To A Testable Requirement

A threat and a control together imply a requirement, but you have to write it in a form that can be built and verified. A good security requirement is specific (names the asset and the action), testable (a test can pass or fail against it), and phrased as a system property, not an attacker action.

| Threat (attacker could...) | Chosen control | Security requirement |
| --- | --- | --- |
| Read/edit another user's note by changing an ID | Server-side ownership check | The API must verify that the authenticated user owns a note before reading, updating, or deleting it, and must return 404 (not 403) for notes they do not own. |
| Steal a session token via injected script | Output encoding + CSP + cookie flags | All user-supplied content must be output-encoded for its context; session cookies must be HttpOnly, Secure, and SameSite=Lax; a restrictive Content-Security-Policy header must be set on all HTML responses. |
| Read attachments directly from a public bucket | Least privilege + pre-signed URLs | The attachment bucket must block all public access; the app must serve attachments only via pre-signed URLs expiring within 15 minutes, scoped to the requesting user's own attachments. |

Notice each requirement is falsifiable. "The system should be secure against IDOR" is not a requirement; "the API must return 404 for notes the caller does not own" is, because you can write a test that fails when it does not.

## Positive Requirements And Catalogs

Phrase requirements positively (what the system must do) rather than only negatively (what an attacker must not do), because positive statements are directly buildable and testable. Catalogs give you pre-written, well-vetted positive requirements you can adopt almost verbatim. OWASP ASVS is essentially a numbered list of security requirements for web applications; for Notely you can cite ASVS access-control and session-management verifications directly instead of reinventing wording. NIST SP 800-53 controls play the same role in framework-aligned organizations. Citing a catalog ID (for example, an ASVS verification number) makes the requirement traceable and its intent unambiguous.

## Making Requirements Land In The Backlog, Not A Report

The failure mode is a beautiful threat model PDF that no developer ever opens. Requirements only matter if they enter the same workflow as everything else the team builds.

- Write each requirement as a backlog ticket with acceptance criteria, an owner, and a priority inherited from the threat's rating (see the sibling group Prioritization).
- Attach the acceptance test to the ticket so "done" means "tested," per the sibling page Validating Mitigations.
- Link the ticket back to the threat and to the control mapping (the sibling page Mapping Threats To Controls) so the reasoning is traceable.
- For requirements that apply everywhere (encode all output, authorize every request), promote them to a team-wide checklist or a linting/CI rule rather than repeating them per feature.

A Notely example ticket: "NOTE-482: Enforce note ownership on read/update/delete. Acceptance: request for another user's note returns 404; automated test `notes.spec.ts` covers owner and non-owner cases. Priority: Critical (from threat rating)."

## Abuse Cases And Misuse Stories

Requirements are easier to elicit if you first write the attacker's story. Where a user story says "as a user, I can share a note with a colleague," an abuse case (or misuse story) says "as an attacker, I try to share myself onto notes I was never given, by guessing note IDs." Each abuse case is the negative image of one or more requirements: the abuse case above produces the ownership-check requirement and a requirement that share operations validate the target note belongs to the sharer. Writing abuse cases alongside user stories keeps security requirements flowing from the same backlog grooming the team already does, rather than arriving as a separate audit.

## Practical Guidance

1. Phrase every requirement as a specific, testable system property, not as a restatement of the threat or a vague aspiration.
2. Prefer positive requirements ("the system must...") and adopt catalog wording from OWASP ASVS or NIST 800-53 where it fits, citing the control ID.
3. File each requirement as a backlog ticket with acceptance criteria and a priority inherited from the threat's rating, not as a line in a report.
4. Promote cross-cutting requirements to checklists or CI rules so they are enforced everywhere instead of remembered per feature.
5. Write abuse cases beside your user stories so security requirements emerge from normal grooming and each abuse case maps to a concrete requirement and test.
