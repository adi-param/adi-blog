---
title: Overview
description: 'Making it stick: threat modeling in agile teams, as code, and over time.'
topic: Threat Modeling
group: Process Integration
order: 70
slug: overview
image: assets/process-integration.svg
date: '2026-07-06'
---

# Overview

A threat model that lives in a slide deck from last year is worse than useless: it gives false confidence while the system it described has moved on. The techniques in the earlier parts of this guide (data flow diagrams, STRIDE, ranking and mitigation) tell you how to produce a good model. This group is about the harder problem: making the practice survive contact with a real team that ships every two weeks, under deadline pressure, with people rotating on and off. Process integration is what separates threat modeling as a one-time audit from threat modeling as a habit.

## Why integration is the hard part

Most teams can run a threat modeling workshop once. Few keep doing it. The failure modes are predictable:

- **The two-day workshop.** Heavyweight ceremonies do not fit inside a sprint, so they get scheduled "next quarter" and never happen.
- **The document nobody opens.** A polished report is delivered, filed, and forgotten. The next feature ships without anyone consulting it.
- **The rotting model.** The architecture changes, the diagram does not, and the gap between the two grows until the model actively misleads.
- **The orphaned model.** No one owns it, so no one updates it, and it dies quietly.

The fix is not more discipline. It is designing the practice to be cheap, continuous, and owned.

## The three moves

| Move | Problem it solves | Covered in |
|------|-------------------|------------|
| Model the delta, not the world | Workshops are too big to repeat | Threat Modeling In Agile |
| Put the model in version control | Documents drift and hide | Threat Modeling As Code |
| Attach triggers and owners | Models rot silently | Keeping Models Alive |

Read together, these turn threat modeling from an event into a background process. **Threat Modeling In Agile** shows how to shrink each modeling session to fit a single feature so it can run every sprint. **Threat Modeling As Code** puts diagrams and threat lists next to the source they describe, so they are reviewed, diffed, and run in CI like any other artifact. **Keeping Models Alive** defines the triggers and ownership that stop a model from decaying between changes.

## A running example

Throughout the case studies that follow this group, we use **Notely**, a note-taking service: a browser single-page application talking over HTTPS to a Node API, backed by PostgreSQL, with attachments in an S3-style bucket, OIDC authentication, all running on a cloud VM behind a load balancer. It is deliberately ordinary. If threat modeling cannot be made to fit around a system this normal, it cannot be made to fit anywhere.

## Practical Guidance

1. Pick the lightest ceremony that produces a useful result, and only add weight when a lightweight session repeatedly misses real threats.
2. Store the model where the code lives, so a pull request that changes the architecture can change the model in the same review.
3. Give every model a named owner: a person or a team, not "security."
4. Define explicit triggers for revisiting a model rather than relying on a calendar, since calendars get ignored under pressure.
5. Measure success by whether the model changes when the system changes, not by how polished any single version looks.
