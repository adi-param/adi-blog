---
title: LINDDUN
description: 'Privacy threat modeling: linking, identifying, and the threats STRIDE misses.'
topic: Threat Modeling
group: Methodologies
order: 44
slug: linddun
image: ../assets/methodologies.svg
date: '2026-07-06'
---

# LINDDUN

LINDDUN is a threat modeling methodology for privacy, structured like STRIDE but pointed at a different failure mode. Security asks "can an attacker do something they should not?" Privacy asks "does the system itself harm people by how it handles their data, even when it is working exactly as designed?" Those are different questions, and STRIDE cannot answer the second, so any system holding personal data needs LINDDUN alongside it. That is the trigger from the Methodologies Overview: personal data in scope means privacy threats are in scope. LINDDUN runs on the same DFD from Data Flow Diagrams.

## When to Use It

Use LINDDUN whenever the system stores or processes personal data, especially under a regulatory regime like GDPR. Notely qualifies: it holds user emails, note content that may reveal anything about a person, and access logs. Run it as a companion to STRIDE, not a replacement; STRIDE covers the attacker, LINDDUN covers the data subject.

## The Seven Privacy Threat Categories

LINDDUN's letters name privacy harms. Note that several are the inverse of security goals: security wants non-repudiation, but privacy often wants a user to be able to deny an action.

| Category | Meaning | Notely example |
| --- | --- | --- |
| Linking | Associating data items or actions to the same person | Correlating note-edit timestamps to profile a user's daily routine |
| Identifying | Tying data to a real identity that should stay anonymous | Log entries that turn a pseudonymous session into a named person |
| Non-repudiation | The user cannot deny an action they should be able to | Immutable logs prove a user viewed a sensitive note, later used against them |
| Detecting | Inferring that data about someone exists at all | A distinct error on "note not found" vs "no access" reveals a note exists |
| Data disclosure | Excessive or unauthorized exposure of personal data | Sharing full profiles with an analytics vendor beyond what is needed |
| Unawareness | The user does not know or cannot control how data is used | No notice that attachments are scanned, no way to opt out |
| Non-compliance | The system violates policy, law, or its own stated practices | Retaining deleted notes in backups past the promised deletion window |

The three categories security modeling most often overlooks are Linking, Unawareness, and Non-compliance, because none of them involve an attacker at all. They are harms the well-behaved system inflicts by design.

## Privacy Threats Security Modeling Overlooks

| Threat | STRIDE view | LINDDUN view |
| --- | --- | --- |
| Every action logged with user id and timestamp | Good: supports non-repudiation and audit | Bad: enables Linking and profiling; removes user's ability to repudiate |
| Attachments scanned for malware | Good: prevents malicious uploads | Needs Unawareness check: is the user told, can they consent? |
| Deleted notes kept in backups | Good: aids recovery | Non-compliance if the privacy policy promised deletion |
| Rich error messages | A minor Information disclosure question | Detecting: confirms a specific person's data exists |

The tension is real: the same audit log that a security reviewer praises is a privacy liability. LINDDUN surfaces that trade-off so it can be decided deliberately rather than by default.

## Worked Slice: LINDDUN over Notely

Applying the categories to Notely's personal data flows:

| Element / flow | Category | Threat | Mitigation |
| --- | --- | --- | --- |
| Access logs (data store) | Linking | Timestamps and IDs allow reconstructing a user's activity pattern | Minimize logged fields, pseudonymize IDs, short retention |
| OIDC email in DB | Identifying | Pseudonymous notes become linkable to a named person | Separate identity from content, store minimal profile data |
| Audit log of note views | Non-repudiation | User cannot deny having viewed content | Log only what is legally needed, define retention |
| "Note not found" response | Detecting | Response difference confirms a note exists | Uniform responses for missing vs forbidden |
| Analytics export | Data disclosure | More PII shared than the feature needs | Data minimization, aggregate not raw, contractual limits |
| Attachment scanning | Unawareness | Users unaware their files are processed | Clear notice, consent where required |
| Backup retention | Non-compliance | Deleted data survives past policy | Propagate deletion to backups, enforce retention limits |

## Mapping LINDDUN Findings to GDPR-Style Obligations

LINDDUN categories line up cleanly with common data-protection principles, which is what makes it useful to a compliance team.

| LINDDUN category | Related obligation |
| --- | --- |
| Linking, Identifying | Data minimization, purpose limitation |
| Data disclosure | Purpose limitation, lawful sharing, processor agreements |
| Unawareness | Transparency, lawful basis and consent |
| Non-compliance | Storage limitation, right to erasure, accountability |
| Detecting | Confidentiality by design |
| Non-repudiation | Proportionality of retained records |

This mapping lets you hand a LINDDUN finding directly to whoever owns compliance, and it dovetails with PASTA's stage 1 objectives when a formal, business-facing analysis is also underway.

## Practical Guidance

1. Run LINDDUN on any system with personal data, as a companion to STRIDE rather than a substitute; the two cover different harms.
2. Reuse the DFD and pay special attention to data stores and flows that carry PII, following data into logs and backups.
3. Watch for the harms with no attacker: Linking, Unawareness, and Non-compliance are the ones security reviews miss.
4. Treat the security-versus-privacy tension (for example audit logs) as a deliberate trade-off to be decided, not ignored.
5. Map each finding to a data-protection obligation and route it to the compliance owner, connecting to PASTA stage 1 where relevant.
6. Prefer data minimization first; the cheapest fix for most privacy threats is simply not collecting or retaining the data.
