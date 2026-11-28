---
title: Entry Points & Data
description: Enumerating how attackers and data enter the system.
topic: Threat Modeling
group: Decomposition
order: 33
slug: entry-points-and-data
image: ../assets/decomposition.svg
date: '2026-07-06'
---

# Entry Points & Data

An entry point is any place data can get into the system, and every entry point is a candidate attack surface. A piece of sensitive data is anything worth attacking for. Threat modeling lives at the intersection: the highest-risk work is where an attacker-controlled entry point can reach high-sensitivity data. Enumerating both, and mapping one onto the other, is the last decomposition step before you pick a methodology. It builds directly on the Data Flow Diagrams (each flow that enters from outside is an entry point) and Trust Boundaries (entry points are boundary crossings).

## Cataloguing Interfaces

Walk the DFD and list every flow that originates outside a trust boundary. Do not stop at the obvious HTTP API; entry points hide in queues, uploads, and management planes.

| Entry point type | Notely example | Attacker control |
| --- | --- | --- |
| Public API | The REST endpoints the SPA calls | High: anyone on the internet |
| Web UI | The SPA itself (client-side code and forms) | High: fully attacker-controlled once loaded |
| File upload | Attachment upload to the API, stored in S3 | High: arbitrary bytes and filenames |
| Auth callback | The OIDC redirect returning a token | Medium: attacker can attempt forged or replayed tokens |
| Admin path | A console for disabling users or reading any note | Medium: internal but high-privilege |
| Async / queue | A background job processing uploaded attachments | Medium: fed by an upstream entry point |
| Configuration | Environment variables, feature flags | Low but high-impact if reachable |

Each row is something a methodology will interrogate. The upload path, for example, is a single entry point that touches multiple boundaries: it enters the API, gets written to S3, and may be re-read by a background job, so it deserves attention out of proportion to its size.

## Classifying Data Sensitivity as It Flows

Sensitivity is not a property of a data store; it is a property of the data, and it travels with the data across flows. Classify each kind of data, then trace where it goes.

| Data | Sensitivity | Where it lives in Notely | Where it flows |
| --- | --- | --- | --- |
| ID token / session | Critical (credential) | Browser storage, API memory | Browser to API on every request |
| Note bodies | High (user content) | PostgreSQL, backups | API to DB, API to browser, into backups |
| User email / profile | Medium (PII) | PostgreSQL, OIDC provider | OIDC to API to DB |
| Attachments | High (user content, unknown type) | S3 bucket | Browser to API to S3, and back |
| Audit / access logs | Medium (contains PII) | Log store | API to logs to backups |

The important move is following the data past its home. A note is high sensitivity in PostgreSQL, but it is equally sensitive in the nightly backup, in a JSON response cached by a proxy, and in an application log that accidentally records the request body. A classification that stops at the database understates the exposure.

## The Forgotten Entry Points

The entry points that cause incidents are usually the ones nobody drew, because they do not look like part of the application.

| Forgotten entry point | Why it is missed | Risk |
| --- | --- | --- |
| Dependencies | Code you run but did not write | A malicious or compromised package runs with full process privilege |
| Backups and exports | Data at rest, out of band | Often less protected than the primary store, yet holds the same data |
| Support / break-glass access | A human procedure, not an endpoint | Can read or impersonate any tenant, bypassing normal authorization |
| Build and deploy pipeline | Feels internal | Injects code directly into production |
| Error and log sinks | Write-only, seem harmless | Third-party log services become a copy of your sensitive data |

For Notely, the honest entry-point list therefore includes the npm dependency tree of the Node server, the nightly PostgreSQL backup, the support tool that lets staff view a user's notes, and the third-party log aggregator. Each corresponds to a boundary from Trust Boundaries, which is why the two exercises reinforce each other.

## Mapping Entry Points to Data: the Risk Grid

The payoff is a grid crossing entry points with the data they can reach. High-control entry points that touch critical or high data are where the methodology starts.

| Entry point | Reaches token | Reaches notes | Reaches attachments | Reaches PII |
| --- | --- | --- | --- | --- |
| Public API | yes | yes | yes | yes |
| File upload | no | no | yes | no |
| Admin path | no | yes (all tenants) | yes (all tenants) | yes |
| Backups | no | yes | no | yes |
| Dependencies | yes | yes | yes | yes |

Reading the grid, the public API and the dependency tree can reach everything, so they are the priority surfaces. The admin path is second because it reaches all tenants' data at once, breaking the tenant boundary.

## Practical Guidance

1. Derive entry points from the DFD: every flow crossing a trust boundary inward is one, including queues and callbacks, not just the HTTP API.
2. Classify data by sensitivity and then follow it past its home into responses, logs, and backups; sensitivity travels with the data.
3. Add the forgotten entry points explicitly: dependencies, backups, support access, the deploy pipeline, and log sinks.
4. Build the entry-point-by-data grid and start the methodology on the cells with high attacker control and critical data.
5. Give the tenant boundary special attention, since admin paths and support tooling routinely reach across all tenants at once.
6. Re-run this enumeration when a new interface ships; a new upload field or webhook is a new entry point that changes the grid.
