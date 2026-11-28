---
title: STRIDE
description: >-
  Spoofing, Tampering, Repudiation, Information disclosure, Denial of service,
  Elevation of privilege.
topic: Threat Modeling
group: Methodologies
order: 41
slug: stride
image: ../assets/methodologies.svg
date: '2026-07-06'
---

# STRIDE

STRIDE is the default threat modeling methodology because it converts a vague "what could go wrong?" into six concrete questions you can ask about every part of the system. Each letter names a category of threat, and each category is the mirror image of a security property you want. That symmetry is what makes STRIDE learnable and hard to game: you cannot quietly skip a category without leaving a security property undefended. It is the recommended first pass described in the Methodologies Overview, and it runs directly on the diagram from Data Flow Diagrams.

## When to Use It

Use STRIDE first, on almost any system, when you want broad and systematic coverage cheaply. It is ideal for a team new to threat modeling because the categories do the thinking scaffolding. Reach past it only when you need depth on a single goal (Attack Trees), business-ranked risk (PASTA), or privacy coverage (LINDDUN).

## The Six Categories

| Category | Violates | Plain meaning | Notely example |
| --- | --- | --- | --- |
| Spoofing | Authentication | Pretending to be someone or something else | Forging an OIDC token to log in as another user |
| Tampering | Integrity | Modifying data or code without authorization | Altering a note body in transit or editing a row directly in PostgreSQL |
| Repudiation | Non-repudiation | Denying an action with no evidence to counter | A user deletes a shared note and there is no log proving who did it |
| Information disclosure | Confidentiality | Exposing data to those not entitled to it | The S3 bucket is readable without authorization; notes leak |
| Denial of service | Availability | Making the system unusable | Flooding the API or uploading giant attachments to exhaust storage |
| Elevation of privilege | Authorization | Gaining rights you should not have | A normal user reaching an admin endpoint and reading every tenant's notes |

## STRIDE-per-Element

The practical technique is STRIDE-per-element: not every category applies to every DFD element, so you use a lookup table to know which questions to ask of each. This keeps the pass focused instead of asking all six of everything.

| DFD element | S | T | R | I | D | E |
| --- | --- | --- | --- | --- | --- | --- |
| External entity | yes | | yes | | | |
| Process | yes | yes | yes | yes | yes | yes |
| Data store | | yes | yes* | yes | yes | |
| Data flow | | yes | | yes | yes | |

The asterisk on data-store repudiation applies when the store is itself a log or audit trail. Processes get all six because code is where the most can go wrong. The procedure: walk each element on the DFD, look up its row, and ask the applicable questions, paying special attention to elements adjacent to a trust boundary crossing (see Trust Boundaries).

## Hands-On: A STRIDE Pass over Notely

Working the level-1 DFD from Data Flow Diagrams, element by element.

External entity: Browser (SPA)

| Category | Threat | Mitigation |
| --- | --- | --- |
| S | Attacker submits a forged or replayed session token | Validate token signature and audience; short expiry; bind to session |
| R | User denies creating or deleting a note | Server-side audit log of write actions with user id and timestamp |

Process: API server (Node)

| Category | Threat | Mitigation |
| --- | --- | --- |
| S | Caller impersonates the OIDC provider's token issuer | Verify issuer, signature via provider JWKS, and audience claim |
| T | Malicious upload or SQL injection alters data | Parameterized queries; validate and sandbox attachment handling |
| R | No record of who performed a privileged action | Structured audit logging, tamper-evident storage |
| I | Verbose errors leak stack traces or note contents | Generic error responses; scrub logs of request bodies |
| D | Unbounded upload or request rate exhausts the VM | Rate limiting, request and file size caps, autoscaling |
| E | Missing authorization lets a user hit admin routes | Enforce role and tenant checks on every endpoint, deny by default |

Data store: PostgreSQL

| Category | Threat | Mitigation |
| --- | --- | --- |
| T | Direct row edits bypass application rules | Least-privilege DB accounts; no shared admin credentials |
| I | Backup or snapshot readable exposes all notes | Encrypt at rest and in backups; restrict backup access |
| D | Connection pool exhaustion stalls the API | Connection limits, query timeouts, monitoring |

Data flow: Browser to API (HTTPS + token)

| Category | Threat | Mitigation |
| --- | --- | --- |
| T | Man-in-the-middle alters the request | Enforce TLS, HSTS, certificate validation |
| I | Token or note intercepted on the wire | TLS everywhere; never send tokens over non-TLS or in URLs |
| D | Flood of requests saturates the flow | Load balancer rate limits, WAF |

Data store: S3 bucket (attachments)

| Category | Threat | Mitigation |
| --- | --- | --- |
| I | Bucket misconfigured public; attachments leak | Private by default, signed URLs, block public access |
| T | Attacker overwrites another user's attachment | Namespaced keys per tenant, integrity checks |
| D | Large uploads exhaust storage quota or budget | Size limits, quotas, lifecycle expiry |

The elevation-of-privilege threat on the API (a user reaching admin routes and reading every tenant's notes) is high impact and worth deeper analysis; that is exactly the kind of goal you carry into an attack tree in Attack Trees.

## Practical Guidance

1. Start every threat model with STRIDE; it is the cheapest route to systematic breadth.
2. Use the per-element table so you ask only the categories that apply, keeping the pass efficient and complete.
3. Walk the DFD element by element and give extra scrutiny to elements touching a trust boundary crossing.
4. Record each threat with a concrete mitigation and an owner; an unmitigated threat list is only half the work.
5. Treat processes as the highest-yield elements, since they attract all six categories.
6. Promote the scariest STRIDE findings (typically elevation of privilege on a shared process) into an attack tree for deeper analysis.
