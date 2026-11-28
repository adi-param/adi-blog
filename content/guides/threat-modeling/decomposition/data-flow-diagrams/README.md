---
title: Data Flow Diagrams
description: 'The DFD notation: processes, data stores, external entities, and flows.'
topic: Threat Modeling
group: Decomposition
order: 31
slug: data-flow-diagrams
image: ../assets/decomposition.svg
date: '2026-07-06'
---

# Data Flow Diagrams

A data flow diagram (DFD) is the standard notation for threat modeling because it captures the one thing attacks are made of: data moving between components that trust each other unevenly. Unlike an architecture diagram, which shows boxes and boxes, a DFD forces you to name what flows and where it crosses from one level of trust to another. That framing is exactly what a methodology like STRIDE needs, so a good DFD is most of the work of a threat model. This page covers the notation, the right altitude, and a worked diagram for Notely.

## The Four Elements

A DFD uses only four kinds of node, plus flows and boundaries. Keeping the vocabulary this small is what makes the diagram threat-relevant rather than an all-purpose architecture sketch.

| Element | Notation | Meaning | Notely example |
| --- | --- | --- | --- |
| External entity | Rectangle | An actor or system outside your control that produces or consumes data | The user's browser, the OIDC provider |
| Process | Circle or rounded box | Code that transforms data | The Node API server |
| Data store | Two parallel lines (open box) | Where data rests | PostgreSQL, the S3 bucket |
| Data flow | Directed arrow | A specific piece of data in transit | The login token, a note body, an attachment blob |

Two more markings turn a plain DFD into a threat model:

- A trust boundary, drawn as a dashed line cutting across flows, marks where trust changes. These get their own page, Trust Boundaries.
- A label on each flow says what moves, because the sensitivity of a flow drives which threats matter. See Entry Points & Data.

The value of the four-element discipline is that each element type attracts a predictable family of threats: external entities can be spoofed, processes can be tampered with or crash, data stores leak, and flows can be intercepted. STRIDE-per-element exploits exactly this.

## Choosing the Right Level of Detail

DFDs come in levels. A context diagram (level 0) shows your system as a single process surrounded by external entities. A level-1 DFD breaks that single process into its major components. Level 2 and below decompose individual components further.

| Level | Shows | Use when |
| --- | --- | --- |
| 0 (context) | System as one process, plus outside actors | Framing scope, briefing stakeholders |
| 1 | Major internal processes and stores | The primary threat modeling altitude |
| 2+ | Internals of one process | A component is complex or high-risk enough to warrant its own model |

Most threat modeling happens at level 1. Go deeper only for a component whose internals hide real risk, for example an authentication broker or a payment handler. The stopping rule from the group Overview applies: decompose until each element sits on one side of a trust boundary.

## Hands-On: A DFD for Notely

Start with the context diagram to fix scope:

```text
   +---------+                          +----------------+
   | Browser |  --- requests/notes -->  |                |
   |  user   |  <-- pages/data -------   |     Notely     |
   +---------+                          |    (system)    |
                                        |                |
   +----------+  <-- auth request ---   |                |
   |  OIDC    |  --- id token ------->  |                |
   | provider |                        +----------------+
   +----------+
```

Now expand Notely into a level-1 DFD with its real internal parts, labelled flows, and a dashed trust boundary at the internet edge:

```text
                                  : = trust boundary

  +---------+                     :
  | Browser |                     :
  |  (SPA)  |                     :
  +----+----+                     :
       |  1. login redirect       :
       v                          :
  +----------+   2. id token      :
  |  OIDC    |--------------------:----------+
  | provider |                    :          |
  +----------+                    :          v
       ^                          :   +-------------+
       | (user authenticates)     :   |  API server |   4. SQL query   +------------+
  +----+----+  3. HTTPS + token   :   |   (Node)    |----------------->| PostgreSQL |
  | Browser |---------------------:-->|  (process)  |<-----------------|  (store)   |
  |  (SPA)  |<--------------------:---|             |   5. rows        +------------+
  +---------+     6. JSON notes   :   |             |
                                  :   |             |  7. put/get blob  +------------+
                                  :   |             |------------------>| S3 bucket  |
                                  :   |             |<------------------|(attachments)|
                                  :   +-------------+   8. blob         +------------+
```

Reading the diagram, the flows and their contents are:

| # | Flow | Contents | Notes |
| --- | --- | --- | --- |
| 1 | Browser to OIDC | Auth request | Redirect, crosses to a third party |
| 2 | OIDC to API | ID token | Bearer credential, high sensitivity |
| 3 | Browser to API | HTTPS request + token | Crosses the internet edge boundary |
| 4/5 | API to/from PostgreSQL | SQL and result rows | Note bodies, user records |
| 6 | API to Browser | JSON notes | User data leaving the trust boundary |
| 7/8 | API to/from S3 | Attachment blobs | Potentially large, potentially malicious uploads |

Even before applying a methodology, the diagram surfaces questions: flow 3 carries a bearer token, so how is it validated? Flow 7 accepts uploads, so what stops a malicious file? Those questions are the seed of the STRIDE pass in the Methodologies group. Note also what is still missing: the load balancer, backups, and any admin path. Those get added when we draw boundaries and enumerate entry points.

## Practical Guidance

1. Use only the four elements; if something does not fit, you are probably drawing an architecture diagram, not a DFD.
2. Label every flow with its actual contents, because the label drives which threats you look for.
3. Work top down: draw the context diagram first to fix scope, then expand to level 1.
4. Stop decomposing when each element sits cleanly on one side of a trust boundary; go to level 2 only for genuinely high-risk components.
5. Draw flows in both directions where data returns (a query and its rows are two flows), since responses leak data too.
6. Review the finished DFD against reality with an operator, then carry it forward into Trust Boundaries and Entry Points & Data.
