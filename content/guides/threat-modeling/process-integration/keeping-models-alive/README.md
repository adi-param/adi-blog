---
title: Keeping Models Alive
description: 'Reviews, update triggers, and fighting model rot.'
topic: Threat Modeling
group: Process Integration
order: 73
slug: keeping-models-alive
image: ../assets/process-integration.svg
date: '2026-07-06'
---

# Keeping Models Alive

A stale threat model is more dangerous than no threat model. With no model, a team knows it is flying blind and acts cautiously. With a stale model, the team believes the risks are understood and mitigated, while the system has quietly grown new attack surface the model never saw. The document says the API is internal-only; six months ago someone put a public endpoint on it. Keeping a model alive is the discipline of ensuring the map still matches the territory.

## Why models rot

Models decay for structural reasons, not because people are careless:

- **Systems change faster than documents.** Every sprint adds flows, dependencies, and boundaries. The model is one artifact competing for attention against shipping.
- **The original authors leave.** Institutional memory of why a control exists walks out the door, and the model becomes hieroglyphics.
- **No feedback loop.** Nothing forces the model to be consulted, so nothing reveals that it is wrong.
- **Success is invisible.** A model that prevented an incident produces no visible event, so maintaining it feels unrewarded.

The result is a gap between the documented system and the running one. Every element in that gap is unanalyzed, and unanalyzed elements are where incidents live.

## Review cadence and change-driven triggers

Two forcing functions keep a model current, and you need both.

**Change-driven triggers** are the primary mechanism, because they fire exactly when risk changes. These are the same triggers from **Threat Modeling In Agile**, applied as a maintenance rule: any change that crosses one revisits the relevant slice of the model.

| Trigger | What to re-examine |
|---------|--------------------|
| New trust boundary or entry point | New STRIDE pass on the new edge |
| New external dependency | Supply-chain and tampering threats |
| New data class or classification change | Information disclosure, retention, privacy |
| Change to authn or authz | Spoofing and elevation of privilege |
| Security incident or near miss | The whole affected flow, plus assumptions |
| Major refactor or re-platform | Full baseline refresh |

**Calendar reviews** are the backstop for the slow drift that no single change triggers. A light quarterly review that asks "does this diagram still match production?" catches accumulated small changes. Do not rely on the calendar as the primary mechanism; under deadline pressure, scheduled reviews are the first thing cut.

## Ownership: whose job is the model

The most common cause of death is that no one owns the model. "Security owns it" fails because the security team does not touch the code daily and cannot know when a flow changed. The workable pattern:

- **The team that owns the service owns its model.** The same people who get paged for the service maintain its threat model. Ownership follows operational responsibility.
- **A named individual is accountable per model.** Not a group in the abstract: a person whose name is on it, so the responsibility does not evaporate.
- **Security acts as enabler and reviewer.** They provide the method, review the hard cases, and audit that models exist and are current, but they do not author every model.

Encoding ownership in the model file itself (an owner field, a last-reviewed date) makes staleness visible and auditable.

## Making rot visible

You cannot fight what you cannot see. Cheap signals that a model is decaying:

- A `last-reviewed` date in the model file that a CI check flags when it exceeds, say, six months.
- A diff between the model's declared dataflows and the service's actual routes or network policies, surfacing undocumented endpoints.
- Incident retrospectives that ask "was this threat in the model?" and feed the answer back.

These tie directly to **Threat Modeling As Code**: when the model is a text file in CI, a staleness check is just another pipeline step.

## Practical Guidance

1. Treat a stale model as a liability, not an asset; a wrong map is worse than an acknowledged blank one.
2. Make change-driven triggers the primary update mechanism and a light quarterly review the backstop, never the reverse.
3. Assign every model to the team that operates the service and to a named accountable individual.
4. Record an owner and a last-reviewed date in the model file, and flag staleness automatically in CI.
5. Close the feedback loop in incident retrospectives by asking whether each incident was foreseen in the model, and update accordingly.
6. Position the security team as reviewers and enablers of team-owned models, not as the sole authors.
