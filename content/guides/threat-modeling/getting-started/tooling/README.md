---
title: Tooling
description: 'Whiteboards, draw.io, OWASP Threat Dragon, and when tools help or hurt.'
topic: Threat Modeling
group: Getting Started
order: 12
slug: tooling
image: ../assets/getting-started.svg
date: '2026-07-06'
---

# Tooling

Beginners often ask which tool they should use before they have modeled anything, as if the tool were the skill. It is not. Threat modeling is a thinking discipline, and the best tool is whatever lets your team have the conversation and capture the result with the least friction. This page maps the tool spectrum so you can pick deliberately, and warns you off the trap of mistaking a polished diagram for a good analysis.

## The Tool Spectrum

Tools trade setup and formality against effort. More structure buys repeatability and automation but costs time and can dampen discussion.

| Tool | Strengths | Weaknesses | Best for |
| --- | --- | --- | --- |
| Whiteboard / paper | Zero friction, maximises discussion | Hard to version or share | First passes, live sessions |
| draw.io / diagrams.net | Free, shareable, exports to files | No threat knowledge built in | Diagrams you keep and edit |
| OWASP Threat Dragon | Diagrams plus STRIDE threat suggestions, open source | Light process, small ecosystem | Teams wanting structure without cost |
| Threats-as-code (pytm, Threagile) | Model lives in version control, diffable, automatable | Learning curve, less visual brainstorming | Repeatable, CI-integrated models |
| Enterprise platforms | Governance, reporting, large libraries | Cost, heavier process | Large orgs with compliance needs |

You do not climb this ladder in order. A seasoned team may whiteboard the discussion and then encode the result as code; a beginner should start at the whiteboard and stay there until it feels limiting.

## A Look At Three Structured Tools

**OWASP Threat Dragon** is a free, open-source diagramming tool that understands trust boundaries and suggests STRIDE threats per element. You draw Notely's browser, API, database, and boundaries, and it prompts you with candidate threats for each. It stores the model as JSON you can commit alongside code.

**pytm** expresses the model as Python, so threats are code you can review and diff. A sketch of Notely:

```python
from pytm import TM, Server, Datastore, Dataflow, Boundary, Actor

tm = TM("Notely")
internet = Boundary("Internet")
cloud = Boundary("Cloud VM")

user = Actor("User"); user.inBoundary = internet
api = Server("API Server"); api.inBoundary = cloud
db = Datastore("PostgreSQL"); db.inBoundary = cloud

login = Dataflow(user, api, "HTTPS request")
query = Dataflow(api, db, "SQL query")
query.protocol = "TCP"

tm.process()  # generates a report and data-flow diagram
```

**Threagile** takes a similar threats-as-code approach but uses a declarative YAML model. You describe assets, data, and communication links, and it runs a rule engine to output risks and diagrams:

```yaml
title: Notely
technical_assets:
  api-server:
    type: process
    technology: web-application
    communication_links:
      db-access:
        target: postgres
        protocol: sql-access-protocol
  postgres:
    type: datastore
    technology: database
```

Both let a threat model live in the repository, be reviewed in pull requests, and run in CI, which is their real advantage over a drawing.

## Why The Discussion Matters More Than The Artifact

The value of threat modeling is created in the conversation, when people with different views of the system argue about what could go wrong. The diagram or file is a record of that conversation, not a substitute for it. A beautiful Threat Dragon model produced by one person in isolation is worth less than a smudged whiteboard photo three engineers argued over. Choose tools that keep the discussion flowing; if a tool makes people stop talking and start fiddling with layout, it is hurting more than helping in that moment.

## Storing Models Next To The Code They Describe

Wherever you land on the spectrum, keep the model with the system it describes, ideally in the same repository. This has concrete payoffs:

- The model is versioned with the code, so you can see when the design (and its threats) changed.
- Pull requests can update the threat model alongside the change that affects it, which is how question four of [The Four Questions](#) stays honest.
- New team members find the model where they find everything else.

A whiteboard photo committed as `threat-model.png`, a draw.io file, a pytm script, or a Threagile YAML all satisfy this. The format matters less than the model living beside the code and being updated when the code is.

## Practical Guidance

1. Start on a whiteboard or paper. Do not shop for tools until you have modeled something and felt a concrete limitation.
2. Match the tool to the moment: whiteboard for live brainstorming, draw.io or Threat Dragon to capture and share, threats-as-code when you want CI and diffs.
3. Never let tool mechanics stall the discussion. If layout fiddling is killing the conversation, drop back to a whiteboard and re-encode later.
4. Commit the model into the repository next to the code, whatever its format, and update it in the same pull requests that change the design.
5. Prefer free, open tools (draw.io, Threat Dragon, pytm, Threagile) while learning. Enterprise platforms solve governance problems you do not have yet.
