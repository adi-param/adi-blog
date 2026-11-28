---
title: Overview
description: >-
  Understanding the system before hunting threats: diagrams, boundaries, and
  data flows.
topic: Threat Modeling
group: Decomposition
order: 30
slug: overview
image: assets/decomposition.svg
date: '2026-07-06'
---

# Overview

You cannot find threats in a system you do not understand. Decomposition is the discipline of taking a running or planned system apart on paper until you can see exactly what talks to what, who owns each piece, and where sensitive data lives. Skip it and every threat you find is accidental; do it well and the threats fall out almost mechanically. This is why every serious methodology, including STRIDE and PASTA, begins with a modeling step: the model is the shared artifact the whole team reasons over.

Decomposition answers three questions in order, and the three pages in this group each take one of them.

## The Three Questions

| Question | Artifact | Page |
| --- | --- | --- |
| What are the moving parts and how do they connect? | A data flow diagram | Data Flow Diagrams |
| Where does trust, ownership, or privilege change? | Boundaries drawn on that diagram | Trust Boundaries |
| How do attackers and data get in, and what is worth stealing? | An entry-point and data catalogue | Entry Points & Data |

These are not independent. You draw the diagram first, then overlay boundaries on it, then walk each entry point across those boundaries. The output of the three together is a model rich enough to drive a methodology.

## The Sample System: Notely

Every page in this guide reasons over one consistent example so the concepts stay concrete. Notely is a notes web application:

- A browser single-page app (SPA) that users load and run client-side.
- An API server written in Node that the SPA calls over HTTPS.
- A PostgreSQL database holding users, notes, and metadata.
- An S3-style object bucket holding file attachments.
- Authentication delegated to an external OIDC provider.
- Everything hosted on a cloud virtual machine behind a load balancer.

A first, coarse sketch of Notely looks like this:

```text
                          :  trust boundary (internet edge)
   +---------+   HTTPS     :   +------------+        +--------------+
   | Browser |------------->  | API server |------->| PostgreSQL   |
   |  (SPA)  |<-------------  |  (Node)    |<-------|  (notes/users)|
   +---------+   JSON      :   +------------+        +--------------+
        |                  :        |
        | OIDC redirect    :        | put/get object
        v                  :        v
   +----------+            :   +--------------+
   |  OIDC    |            :   |  S3 bucket   |
   | provider |            :   | (attachments)|
   +----------+            :   +--------------+
```

That sketch is deliberately incomplete: it has no load balancer, no admin path, no backups, and only one trust boundary. The three pages that follow refine it until it is a working model.

## Level of Detail

The most common decomposition mistake is drawing at the wrong altitude. Too high and every box is "the backend," hiding the boundaries that matter. Too low and you are diagramming individual functions, drowning in detail no attacker cares about. The useful rule: decompose until each element sits clearly on one side of a trust boundary and no element spans two. If a box straddles a boundary, split it. If two boxes are always inside the same boundary and share the same data, consider merging them.

## How the Three Questions Connect

The three sub-pages are a pipeline, and the output of each is the input to the next.

| Step | Input | Activity | Output |
| --- | --- | --- | --- |
| Data Flow Diagrams | The architecture as it really runs | Draw elements and labelled flows | A level-1 DFD |
| Trust Boundaries | The DFD | Mark every place trust changes | Dashed boundaries overlaid on the DFD |
| Entry Points & Data | The DFD plus boundaries | List inward crossings and classify data | An entry-point-by-data risk grid |

That grid is the hand-off to the Methodologies group: STRIDE walks the elements, an attack tree drills into the highest-value goal, and LINDDUN examines the personal data the grid flagged. Without the model, none of those methods have anything to walk.

## Keeping the Model Alive

A decomposition is only as good as its accuracy on the day you use it. Systems drift: a new queue appears, an admin endpoint is added, a third party is integrated. Treat the diagram as living documentation, store it beside the code, and revisit it whenever the architecture changes. A stale model produces confident, wrong threat lists.

## Practical Guidance

1. Draw the data flow diagram before you draw anything else; boundaries and entry points are overlays on it, not substitutes for it.
2. Decompose only until each element sits on one side of a trust boundary, then stop; resist function-level detail.
3. Validate the diagram with someone who runs the system in production, not just the person who designed it, so forgotten queues and admin paths surface.
4. Store the model in version control next to the code and update it on every architecture change.
5. Label every data flow with what actually moves across it (credentials, note bodies, tokens), because sensitivity travels with data, not with boxes.
6. Treat the three questions in order: parts, then boundaries, then entry points and data. Each depends on the one before it.
