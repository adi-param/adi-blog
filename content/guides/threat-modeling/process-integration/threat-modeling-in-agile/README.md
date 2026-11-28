---
title: Threat Modeling In Agile
description: Fitting threat modeling into sprints without a two-day workshop.
topic: Threat Modeling
group: Process Integration
order: 71
slug: threat-modeling-in-agile
image: ../assets/process-integration.svg
date: '2026-07-06'
---

# Threat Modeling In Agile

The classic threat modeling workshop assumes you can gather five people in a room for two days and model the whole system. Agile teams have neither the whole system (it is still being built) nor two spare days per sprint. If threat modeling only works as a heavyweight event, it will happen once, produce a document, and never repeat. The goal in an agile setting is to make each session small enough to run inside a sprint, so it becomes routine rather than exceptional.

## Model the delta, not the world

The single most important shift is to stop re-modeling the entire system every time. Once Notely has an initial baseline model, each subsequent session asks a narrower question: **what did this change add or move?**

Consider a sprint that adds shared notes, letting one user grant another read access. You do not re-model the login flow or the attachment upload. You model the delta:

- A new data flow: user A's note content now crosses a trust boundary to user B.
- A new authorization decision: who may grant access, and can it be forged or replayed?
- A new data class: a sharing grant, which is itself sensitive (it encodes a relationship).

That is a fifteen-minute conversation, not a two-day workshop. The baseline model absorbs the delta, and the model stays current because it grew alongside the feature.

## Triggers: when a story needs a threat conversation

Not every story needs modeling. A copy change or a CSS fix does not. The trick is a small set of triggers that a team can apply during backlog refinement without a security expert present. If a story touches any of these, it earns a threat conversation.

| Trigger | Example in Notely |
|---------|-------------------|
| A new trust boundary | Adding a webhook that calls an external service |
| A new data class | Storing user location on notes |
| A new dependency | Pulling in a Markdown rendering library |
| A change to authn or authz | Adding an admin role |
| A new entry point | Exposing a public read-only API |
| Handling of secrets or credentials | Integrating a third-party OIDC provider |

These triggers map directly onto the boundaries and elements you learned to draw in a data flow diagram. A new trust boundary is exactly the kind of edge STRIDE-per-element analysis focuses on.

## Who is in the room, and for how long

Keep the group small and cross-functional:

- **The engineer building the feature.** They know the real data flows, not the idealized ones.
- **A peer engineer or tech lead.** A second perspective catches assumptions.
- **A security-minded facilitator when available.** Not required for every session; a team fluent in STRIDE can self-serve.

Time-box hard. A per-feature session should be fifteen to thirty minutes. If it runs longer, that is a signal the change is bigger than the story implied, and the design itself may need splitting. Capture the output as a few threats with owners, ideally as new tickets or acceptance criteria, so mitigations are tracked like any other work.

## Worked example: the sharing feature

Running STRIDE over just the new sharing flow in Notely:

- **Spoofing:** Can user A forge a grant as if it came from user B? Mitigation: grants are created only by the authenticated resource owner.
- **Tampering:** Can a grant be modified in transit or at rest to widen access? Mitigation: server-side authorization check on every read, never trusting a client-supplied grant.
- **Information disclosure:** Does listing shares leak who else a note is shared with? Mitigation: scope share listings to the note owner.
- **Elevation of privilege:** Can a read grant be escalated to write? Mitigation: explicit permission level enforced server-side, defaulting to read.

Four concrete threats, four mitigations, one short session. That is threat modeling at agile cadence.

## Practical Guidance

1. Establish a baseline model once, then only ever model deltas so each session fits in a sprint.
2. Encode triggers (new boundary, new data class, new dependency, authn/authz change) into your definition of ready so modeling happens during refinement.
3. Time-box sessions to under thirty minutes and treat overruns as a signal to split the story.
4. Turn identified threats into tracked tickets or acceptance criteria so mitigations do not get lost.
5. Do not require a security specialist for every session; train the team in STRIDE so they can self-serve and escalate only the hard cases.
6. See **Keeping Models Alive** for how these per-feature deltas roll up into a model that stays trustworthy over time.
