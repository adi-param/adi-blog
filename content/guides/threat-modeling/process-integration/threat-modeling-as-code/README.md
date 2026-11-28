---
title: Threat Modeling As Code
description: 'Models in version control, reviewed and diffed like everything else.'
topic: Threat Modeling
group: Process Integration
order: 72
slug: threat-modeling-as-code
image: ../assets/process-integration.svg
date: '2026-07-06'
---

# Threat Modeling As Code

A threat model drawn in a diagramming tool and exported to a PDF has the same problem as any binary document: you cannot diff it, you cannot review it in a pull request, and it drifts away from the code the moment either changes. Threat modeling as code treats the model as a text artifact that lives beside the source it describes. When the architecture changes in a commit, the model can change in the same commit, be reviewed by the same reviewer, and be checked by the same CI pipeline. This is the mechanism that keeps **Threat Modeling In Agile** honest: deltas modeled per feature only stay current if they land somewhere that changes are enforced.

## Text-based model formats

Two families of tooling dominate:

| Tool | Language | Output | Style |
|------|----------|--------|-------|
| pytm | Python | DFD, sequence diagram, threat list | Imperative: you declare elements and dataflows in code |
| Threagile | YAML | Data flow diagram, risk report | Declarative: you describe the model in a structured file |

Both share the same idea: the model is source, not a picture. With pytm you write Python that instantiates a `Boundary`, some `Server` and `Datastore` elements, and the `Dataflow` edges between them; running the script generates the diagram and a candidate threat list. With Threagile you write a YAML file describing the same assets and communication links, and the tool produces a risk report and diagram from it.

## A pytm sketch of Notely

Expressed as code, the core of the Notely model reads roughly as a set of declarations:

```text
tm = TM("Notely")

internet   = Boundary("Internet")
dmz        = Boundary("DMZ / Load balancer")
app_tier   = Boundary("Application tier")
data_tier  = Boundary("Data tier")

user   = Actor("User",        inBoundary=internet)
spa    = Server("Browser SPA", inBoundary=internet)
api    = Server("Node API",    inBoundary=app_tier)
db     = Datastore("PostgreSQL", inBoundary=data_tier)
bucket = Datastore("Attachment bucket", inBoundary=data_tier)
oidc   = Server("OIDC provider", inBoundary=internet)

spa_to_api  = Dataflow(spa, api, "HTTPS: note CRUD",  protocol="HTTPS")
api_to_db   = Dataflow(api, db,  "SQL: note storage", protocol="TLS")
api_to_s3   = Dataflow(api, bucket, "Attachment put/get")
spa_to_oidc = Dataflow(spa, oidc, "OIDC login")

spa_to_api.data = "note content, session token"
api_to_db.data  = "note content, user records"
```

The diagram, the sequence of flows, and a starter threat list all fall out of running this. Because it is text, a reviewer can see in a diff that a new `Dataflow` to an external analytics service was added, and ask the obvious question: what boundary does it cross, and what data is on it?

## Models living next to the architecture

Put the model file in the same repository as the code, ideally near the component it describes (for example `docs/threat-model.py` or a `threatmodel.yaml` at the service root). This buys three things:

1. **Same review gate.** A pull request that adds an external dependency shows the reviewer both the code change and the model change together.
2. **Same history.** `git blame` on the model tells you when a flow was added and why, linked to the commit that introduced it.
3. **Same locality.** A new engineer finds the model where they find the code, not in a wiki they have never opened.

## Running it in CI, and the limits

You can run the model generator in CI so that every pull request regenerates the diagram and threat list, and fails the build if the model file no longer parses or if a rule flags a high-severity risk (for example, a plaintext protocol crossing a trust boundary). This catches an entire class of regressions cheaply.

But be clear about the limits. **Tools generate candidate threats from patterns; they do not do the thinking.** pytm knows that an HTTP flow crossing a boundary suggests tampering and information disclosure, because that is a rule. It does not know that your sharing feature has a subtle authorization bypass, because that requires understanding intent. Automated threat lists are a floor, not a ceiling:

- They enumerate the generic threats so humans can spend their attention on the specific ones.
- They regress-test the diagram against reality so drift is caught early.
- They cannot replace the human judgment that ranks threats and spots design flaws.

Treat the CI output the way you treat a linter: valuable for catching the obvious, silent about the interesting.

## Practical Guidance

1. Represent the model as a text file (pytm or Threagile) checked into the same repository as the code it describes.
2. Review model changes in the same pull request as the architecture change, so the two never diverge.
3. Regenerate diagrams and threat lists in CI, and fail the build on parse errors or newly introduced high-severity pattern matches.
4. Treat auto-generated threat lists as a baseline that frees humans to hunt for design-specific flaws, never as the whole analysis.
5. Keep the model minimal and readable; a model so detailed that no one edits it will rot exactly like a PDF.
