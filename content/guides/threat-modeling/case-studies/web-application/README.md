---
title: Web Application
description: 'A full threat model of a three-tier web app, end to end.'
topic: Threat Modeling
group: Case Studies
order: 81
slug: web-application
image: ../assets/case-studies.svg
date: '2026-07-06'
---

# Web Application

This is the anchor case study: a complete threat model of Notely, worked from a blank page to a prioritized, mitigated threat list. Notely is deliberately ordinary, a three-tier web application of the kind most teams ship. If you can model this end to end, you can model the systems you actually own. We follow the five-step rhythm from the group overview: scope, diagram, STRIDE pass, prioritize, mitigate.

## Scope and assumptions

Notely lets users write, store, and share notes with file attachments. In scope:

- A browser single-page application (SPA).
- A Node API served over HTTPS behind a load balancer, on a cloud VM.
- PostgreSQL for note and user data.
- An S3-style bucket for attachments.
- An external OIDC provider for authentication.

Assumptions we make explicit (an assumption unstated is an assumption unchecked): the cloud provider's hypervisor and physical security are trusted; TLS certificates are valid and current; the OIDC provider is honest but its tokens can be stolen; developers are trusted but their laptops may be compromised.

## Data flow diagram

```text
                        == Internet (untrusted) ==
   +---------+        HTTPS         +------------------+   OIDC    +---------------+
   |  User   | -------------------> |   Browser SPA    | <-------> | OIDC Provider |
   | (browser)|  <----------------- |  (runs on client)|  redirect +---------------+
   +---------+                      +---------+--------+
                                              |
============= Trust boundary: TLS + load balancer =============
                                              | HTTPS: note CRUD, session token
                                     +--------v---------+
                                     |  Load balancer   |
                                     +--------+---------+
                                              |
=================== Trust boundary: application tier (VM) =====
                                     +--------v---------+
                                     |    Node API      |
                                     +----+--------+----+
                        SQL over TLS |               | put/get object
=================== Trust boundary: data tier ================
              +--------------v-+           +--------v----------+
              |  PostgreSQL     |          | Attachment bucket |
              |  notes, users   |          |  (S3-style)       |
              +-----------------+          +-------------------+
```

Trust boundaries (where privilege or trust changes) are the load balancer edge (untrusted internet to the DMZ), the application tier edge (DMZ to the VM running the API), and the data tier edge (API to the datastores). The OIDC provider sits across an external trust boundary of its own.

## STRIDE per element

Walking each element and flow against Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, and Elevation of privilege:

| Element / flow | S | T | R | I | D | E |
|----------------|---|---|---|---|---|---|
| User to SPA (browser) | Stolen session token used to impersonate | XSS alters DOM and actions | User denies an action they took | Token or note content read by malicious script | Client-side resource exhaustion | Compromised extension gains app privileges |
| SPA to Node API (HTTPS) | Forged requests without valid session | Request body tampered in a proxy | No audit trail of who called what | Sensitive data over a downgraded channel | Flood of requests overwhelms API | Missing authorization lets user reach others' notes |
| SPA to OIDC | Phished credentials at provider | Manipulated redirect / auth code | User denies consent | Token leaked via open redirect | Provider outage blocks all login | Over-broad scopes granted to app |
| Node API (process) | n/a | Poisoned dependency alters logic | Missing logs hide abuse | Verbose errors leak stack and config | Unbounded query exhausts CPU | Vulnerable library yields RCE |
| API to PostgreSQL | API impersonated to DB | SQL injection modifies data | No record of privileged queries | Bulk read of all users' notes | Expensive query locks tables | DB account has excess privilege |
| API to bucket | Forged requests to object store | Overwrite another user's attachment | No access logging on objects | Public or guessable object URLs leak files | Large uploads exhaust storage | Broad bucket policy allows delete-all |

## Prioritized threat list

Not all of these are equal. Ranking by likelihood and impact (see the ranking section of this guide), the threats that actually deserve engineering time:

1. **Broken object-level authorization (E, API to PostgreSQL/bucket).** A user requesting `/notes/{id}` for an id they do not own. High likelihood, high impact: this is the single most common serious web flaw and it leaks all users' data.
2. **Cross-site scripting in note rendering (T/I, User to SPA).** Notes render user-supplied Markdown; unescaped content executes script and steals session tokens. High likelihood given user-controlled rich content.
3. **Session token theft (S, User to SPA).** A stolen token grants full impersonation. Amplified by threat 2.
4. **Guessable or public attachment URLs (I, API to bucket).** Direct object access bypassing the API's authorization entirely. Medium likelihood, high impact.
5. **SQL injection (T/I, API to PostgreSQL).** Lower likelihood with an ORM, but catastrophic impact keeps it on the list.
6. **API denial of service (D, SPA to API).** Medium likelihood, medium impact: an availability concern more than a confidentiality one.

## Mitigations

| Threat | Mitigation |
|--------|------------|
| Broken object-level authorization | Enforce ownership checks server-side on every note and attachment access; never trust a client-supplied id or grant. Default-deny. |
| Cross-site scripting | Render Markdown through a sanitizing library with an allowlist; set a strict Content-Security-Policy; store session tokens in `HttpOnly`, `Secure`, `SameSite` cookies so script cannot read them. |
| Session token theft | Short token lifetimes with refresh; bind tokens to the session; the CSP and HttpOnly cookie above cut the main theft vector. |
| Guessable attachment URLs | Serve attachments only via the API with per-request authorization, or use short-lived signed URLs; keep the bucket private with no public read. |
| SQL injection | Use parameterized queries or an ORM exclusively; grant the DB account only the privileges the API needs. |
| API denial of service | Rate-limit per user and per IP at the load balancer and API; bound query cost and pagination; set request size limits. |

Two mitigations from earlier in the analysis are worth stating as design-wide invariants: authorization is always enforced on the server, never in the SPA, and the data tier accounts hold least privilege so a compromised API cannot delete everything.

## The finished model as a reference artifact

The output above is not a one-time report. Stored as text next to the code (see **Threat Modeling As Code**), it becomes the baseline that per-feature deltas amend (see **Threat Modeling In Agile**) and that a named owner keeps current (see **Keeping Models Alive**). When someone proposes a public read-only API next quarter, this diagram is where they start.

## Practical Guidance

1. Write down assumptions before drawing anything; the trust you grant silently is the trust an attacker inherits.
2. Draw trust boundaries first, then let STRIDE-per-element follow the boundaries, since crossings are where the interesting threats cluster.
3. Rank ruthlessly: broken authorization and XSS earn engineering time long before exotic threats do.
4. Enforce authorization server-side as a system-wide invariant rather than a per-endpoint afterthought.
5. Keep the finished model in version control as the living baseline, not as a delivered document.
