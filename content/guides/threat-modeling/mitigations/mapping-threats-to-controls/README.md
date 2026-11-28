---
title: Mapping Threats To Controls
description: 'The standard control for each threat category, and defence in depth.'
topic: Threat Modeling
group: Mitigations
order: 61
slug: mapping-threats-to-controls
image: ../assets/mitigations.svg
date: '2026-07-06'
---

# Mapping Threats To Controls

The best-kept secret of mitigation is that you almost never have to be clever. Threats fall into a small number of categories, and each category has a well-understood standard control. If a threat is about spoofing identity, the answer involves authentication; if it is about tampering, the answer involves integrity protection. Knowing the mapping turns an intimidating list of threats into a checklist of controls to consider. This page presents the STRIDE-to-control mapping, the eliminate/reduce/detect/respond ladder, and worked controls for **Notely**'s top threats.

## STRIDE To Control

STRIDE names six threat categories, and each has a matching property to defend and a family of standard controls. The mapping is the backbone of design-level mitigation.

| STRIDE threat | Property violated | Standard control family | Notely example control |
| --- | --- | --- | --- |
| Spoofing | Authentication | Verify identity | Enforce OIDC login; validate ID token signature, issuer, audience, and expiry. |
| Tampering | Integrity | Protect and verify integrity | Server-side authorization checks; TLS in transit; signed/validated attachment uploads. |
| Repudiation | Non-repudiation | Audit and logging | Append-only audit log of note edits with actor, timestamp, and request ID. |
| Information disclosure | Confidentiality | Encryption and access control | TLS everywhere; encrypt PostgreSQL and the bucket at rest; least-privilege bucket policies. |
| Denial of service | Availability | Availability controls | Rate limiting at the load balancer; request timeouts; autoscaling and quotas. |
| Elevation of privilege | Authorization | Authorization and isolation | Deny-by-default access checks; drop process privileges; scope OIDC tokens narrowly. |

Established catalogs expand each cell into verifiable requirements. OWASP ASVS is organized closely along these lines (authentication, session management, access control, and so on) and maps almost directly onto Notely's web-app concerns. NIST SP 800-53 provides a broader control set (families like AC for access control and AU for audit) for teams that need to align with a formal framework.

## The Mitigation Ladder: Eliminate, Reduce, Detect, Respond

For any single threat you have four kinds of response, and they are not mutually exclusive. Think of them as a ladder, strongest first.

| Rung | Goal | Notely tampering example |
| --- | --- | --- |
| Eliminate | Remove the possibility entirely. | Do not expose raw note IDs at all; use unguessable per-user references so cross-user access has no handle. |
| Reduce | Lower likelihood or impact. | Enforce a server-side ownership check on every note operation. |
| Detect | Notice when it happens. | Alert when a user repeatedly requests note IDs they do not own. |
| Respond | Limit damage after the fact. | Lock the account, revoke sessions, and restore tampered notes from audit history. |

Eliminate is the strongest rung because it removes the attack surface, echoing the eliminate decision in the sibling group Prioritization (Risk Decisions). But detect and respond matter because prevention is never perfect: assume a reduce control will sometimes fail and make sure you would notice.

## Defence In Depth

No single control should be load-bearing. Defence in depth means layering independent controls so that one failure is not a breach. For Notely's cross-user tampering threat, the layers are: TLS so the request cannot be tampered in transit; a validated OIDC session so the caller is authenticated; a server-side ownership check so authorization is enforced regardless of what the client sends; database-level row scoping as a backstop; and an audit log so a bypass is at least detectable. If the ownership check is ever accidentally removed in a refactor, the audit log and monitoring give you a chance to catch it before it becomes an incident.

## Worked Controls For Notely's Top Threats

| Threat | Mapped control(s) | Ladder rung |
| --- | --- | --- |
| Cross-user note tampering (EoP/Tampering) | Deny-by-default server-side ownership check on every note operation; audit log. | Reduce + Detect |
| Session token theft via XSS (Spoofing/Info disclosure) | Output encoding and Content Security Policy; HttpOnly, Secure, SameSite cookies. | Reduce |
| Attachment bucket left public (Info disclosure) | Least-privilege bucket policy; block public access; pre-signed time-limited URLs. | Reduce/Eliminate |
| OIDC token replay (Spoofing) | Validate signature, issuer, audience, expiry, and nonce; short token lifetimes. | Reduce |
| API flood (DoS) | Rate limiting at the load balancer; per-user quotas; timeouts. | Reduce + Detect |

Each control in this table becomes a testable statement in the sibling page Security Requirements, and each is later verified per the sibling page Validating Mitigations.

## Practical Guidance

1. Start from the STRIDE category of each threat and reach for its standard control family before inventing anything bespoke.
2. Use a catalog (OWASP ASVS for web apps like Notely, NIST 800-53 for framework alignment) to turn a control family into concrete, verifiable requirements.
3. Climb the ladder: prefer eliminate, then reduce, but always add detect and respond because prevention will occasionally fail.
4. Layer independent controls so no single check is the only thing standing between an attacker and the asset.
5. Hand every chosen control to the Security Requirements page so it becomes a backlog item, and to Validating Mitigations so it gets tested.
