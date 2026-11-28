---
title: Threat Modeling Checklist
description: A single actionable checklist for running a solid threat model.
topic: Threat Modeling
group: Summary
order: 110
slug: threat-modeling-checklist
image: ../assets/summary.svg
date: '2026-07-06'
---

# Threat Modeling Checklist

Everything in this guide compresses into one working checklist. The value of a checklist is not that it tells experts something new: it is that it stops anyone, expert or not, from skipping a step under pressure. Use this to run a model, and hand it to a colleague to review someone else's. The four groups below follow the guide's phases: preparation, decomposition, analysis, and follow-through.

## Preparation

- [ ] The scope is written down: what system, which version, in and out of scope.
- [ ] Assumptions are explicit (trusted providers, trusted operators, valid certificates), because an unstated assumption is an unchecked one.
- [ ] The four framing questions are answered: what are we building, what can go wrong, what are we going to do about it, and did we do a good enough job.
- [ ] The right people are in the room: someone who knows the real data flows, not just the intended ones.
- [ ] The session is time-boxed appropriately (short for a feature delta, longer for a new system).

## Decomposition

- [ ] A data flow diagram exists showing external entities, processes, data stores, and data flows.
- [ ] Trust boundaries are drawn wherever privilege or trust changes.
- [ ] Every data flow that crosses a boundary is labeled with the data it carries.
- [ ] Sensitive data is classified (credentials, tokens, personal data, secrets).
- [ ] The diagram matches reality, not the architecture doc; someone who operates the system has confirmed it.

## Analysis

- [ ] A structured method (STRIDE per element, or another named technique) has been applied, not ad hoc brainstorming.
- [ ] Each element or boundary crossing has been considered against every relevant threat category.
- [ ] Threats are described concretely (attacker, action, asset, impact), not as one-word categories.
- [ ] Threats are ranked by likelihood and impact, so effort follows risk.
- [ ] Authorization and authentication have been examined specifically; broken access control is the most common serious flaw.

## Follow-through

- [ ] Each top-ranked threat has a decision: mitigate, transfer, accept, or eliminate.
- [ ] Mitigations are captured as tracked work (tickets or acceptance criteria), not as prose in a report.
- [ ] Accepted risks are recorded with who accepted them and why.
- [ ] The model is stored in version control next to the code it describes.
- [ ] The model has a named owner and a last-reviewed date.
- [ ] Update triggers are defined (new boundary, new dependency, new data class, authn/authz change, incident).

## Quality signals for a finished model

A model is good enough when:

- The diagram is one that a new engineer could use to understand the system.
- The threats read as specific scenarios, not generic STRIDE labels.
- The prioritization is defensible: a reviewer agrees the top threats are the top threats.
- Every top threat maps to a concrete, tracked mitigation or a recorded accepted risk.
- The model can be updated cheaply when the system changes.

## Practical Guidance

1. Run the checklist top to bottom the first few times; skipping preparation is where most models go wrong.
2. Reject any model whose threats are single words; demand attacker, action, asset, and impact.
3. Use the follow-through section as the real test, since a model with no tracked mitigations changed nothing.
4. Hand this checklist to a peer to review your model, and treat the quality signals as the passing bar.
5. Keep the checklist itself short enough to actually use; a checklist no one runs is as dead as a stale model.
