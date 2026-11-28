---
title: The Four Questions
description: >-
  Shostack's frame: what are we building, what can go wrong, what are we doing
  about it, did we do a good job.
topic: Threat Modeling
group: Foundations
order: 24
slug: the-four-questions
image: ../assets/foundations.svg
date: '2026-07-06'
---

# The Four Questions

Threat modeling can feel intimidating because it seems to demand deep security expertise up front. Adam Shostack's four questions dissolve that intimidation by turning the practice into four plain-language prompts anyone on a team can answer. They are the spine of this entire guide: every technique, diagram, and table you will learn is really a tool for answering one of these four questions more precisely.

The questions are, in order:

1. What are we building?
2. What can go wrong?
3. What are we going to do about it?
4. Did we do a good job?

Order matters. You cannot find what goes wrong in a system you have not described, and you cannot judge your work without something to judge it against.

## Question One: What Are We Building?

The first question produces a shared model of the system. Usually this is a data-flow diagram: the elements, the data moving between them, and the trust boundaries the data crosses. See [Assets & Trust Boundaries](#) for how to find those boundaries.

For Notely, a first answer looks like this:

```text
                    trust boundary (internet / cloud)
   [Browser SPA] ---|--HTTPS--> [Load Balancer] --> [API Server] --> [PostgreSQL]
        |           |                                    |
   [OIDC provider]<-|--- redirect auth                   +--> [Object Storage]
                    |
```

The value here is not the picture, it is the conversation that produces it. Teams routinely discover during question one that they disagree about how auth works or where a secret is stored. Those disagreements are findings.

## Question Two: What Can Go Wrong?

With a model in hand, you enumerate threats. Structured prompts keep this from being a blank-page exercise; STRIDE (Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege) is the most common. Walk each element and boundary and ask what could go wrong there, keeping realistic [Attacker Profiles](#) in mind.

| Element / flow | Example threat (Notely) | STRIDE |
| --- | --- | --- |
| Browser to API | Session token stolen and replayed | Spoofing |
| API to PostgreSQL | Injection alters another user's note | Tampering |
| Note contents | One user reads another's private notes | Information disclosure |
| Attachment upload | Huge uploads exhaust storage | Denial of service |
| Auth flow | Manipulated OIDC redirect grants admin rights | Elevation of privilege |

## Question Three: What Are We Going To Do About It?

Every threat gets a decision, not necessarily a fix. The four responses are mitigate, accept, transfer, or avoid, covered in [Risk Basics](#). Rank by risk so effort lands where it matters.

| Threat | Decision | Action |
| --- | --- | --- |
| Stolen session token | Mitigate | Short-lived tokens, Secure and HttpOnly cookies, TLS everywhere |
| Cross-user note read | Mitigate | Enforce owner check on every note query |
| Storage exhaustion | Mitigate | Per-user upload quotas and size limits |
| OIDC provider outage | Accept | Documented; downtime tolerable for now |

## Question Four: Did We Do A Good Job?

The most-skipped question. It has two halves: did we model well (coverage), and did the mitigations actually ship (follow-through). Check that every element and boundary was considered, that decisions have owners and tickets, and that the model still matches the system after design changes. A threat model whose mitigations were never implemented is a false sense of security, which is worse than none.

## The Loop The Whole Guide Follows

The four questions are a loop, not a line. Answering question two often reveals the model from question one was incomplete, sending you back. Shipping a mitigation from question three changes the system, so question four eventually restarts question one.

```text
Q1 build --> Q2 what goes wrong --> Q3 what to do --> Q4 did we do well
  ^                                                        |
  +--------------------- revisit on change ----------------+
```

## Anti-Patterns

| Anti-pattern | Why it fails |
| --- | --- |
| Skipping question one | You model a system nobody agrees on; threats miss real flows |
| Treating question two as the whole exercise | You produce a scary list with no decisions or action |
| Never asking question four | Mitigations silently never ship; the model rots |
| Doing it once, at launch | The system changes and the model no longer describes it |
| One person answers all four alone | You lose the diverse perspectives that catch blind spots |

## Practical Guidance

1. Always start at question one and go in order. If the room is arguing about fixes, you have jumped to question three before agreeing on question two.
2. Timebox each question. A first pass through all four in an hour beats a perfect answer to question one and no time for the rest.
3. Turn question three into tickets with owners. A decision that lives only in the meeting notes will not ship.
4. Put question four on the calendar. Schedule a re-check when the design changes, and verify mitigations landed rather than assuming.
5. Write the four questions on the board at the start of every session. They keep the discussion honest and on track.
