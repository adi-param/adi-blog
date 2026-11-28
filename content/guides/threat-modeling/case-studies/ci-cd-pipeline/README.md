---
title: CI/CD Pipeline
description: Modeling the pipeline that builds and ships your software.
topic: Threat Modeling
group: Case Studies
order: 83
slug: ci-cd-pipeline
image: ../assets/case-studies.svg
date: '2026-07-06'
---

# CI/CD Pipeline

The pipeline that builds and ships Notely is the most privileged system in the whole picture, and the one most often left unmodeled. It reads your source, pulls in third-party code, produces the artifacts that run in production, and holds the credentials to deploy them. An attacker who controls the pipeline does not need to breach the running app: they can ship a backdoor through the front door, signed and blessed. High-profile supply-chain incidents (a tampered build system quietly injecting malicious code into thousands of downstream systems) are exactly this threat realized. This study models the pipeline and maps its mitigations to the SLSA supply-chain framework.

## Scope and assumptions

In scope: the source repository, the CI runners that build and test, the dependency and base-image sources feeding the build, the artifact registry, the signing keys, and the deploy credentials that push to the Kubernetes cluster from the previous study. Assumptions: developers are trusted but their accounts can be phished; the CI platform provider is trusted but individual runners may be compromised; third-party dependencies are not trusted by default.

## Pipeline data flow diagram

```text
  Developer                == Trust boundary: source ==
     | push (commit, signed?)
     v
  +----------------+     webhook      +------------------------+
  | Source repo    | ---------------> |  CI orchestrator       |
  | (branch, PR)   |                  +-----------+------------+
  +----------------+                              | schedules
============================ Trust boundary: build =============
                                       +----------v-----------+
   Dependency registry  ------>        |     Build runner     |
   Base image registry  ------>        |  (fetches deps,      |
   (untrusted inputs)                  |   compiles, tests)   |
                                       +----------+-----------+
                                                  | produces + signs
========================= Trust boundary: artifacts ============
                                       +----------v-----------+
                                       |  Artifact registry   |
                                       |  (signed image)      |
                                       +----------+-----------+
                                                  | deploy (creds)
========================= Trust boundary: production ===========
                                       +----------v-----------+
                                       | Kubernetes cluster   |
                                       | (runs Notely)        |
                                       +----------------------+
```

The boundaries: source (who can push, and is it really them), build (what runs on the runner and what it can reach), artifacts (what is published and whether it is authentic), and production (who can deploy). Secrets, signing keys, and deploy credentials live inside the build and artifact boundaries and are the crown jewels.

## Threats: STRIDE on a high-privilege system

| Threat | STRIDE | Description |
|--------|--------|-------------|
| Poisoned dependency | Tampering | A malicious or typosquatted package is pulled into the build and executes with build privileges |
| Compromised base image | Tampering | The base container image carries a backdoor that ships to production |
| Stolen or malicious runner | Elevation | A compromised runner exfiltrates secrets or injects code into every build |
| Tampered artifact | Tampering | An image is modified between build and deploy, or an unsigned image is deployed |
| Leaked signing key | Spoofing | An attacker signs malicious artifacts that pass verification |
| Stolen deploy credentials | Elevation | Deploy creds push attacker-controlled workloads straight to the cluster |
| Malicious commit / account takeover | Spoofing | A phished developer account pushes a backdoor that looks legitimate |
| Missing provenance | Repudiation | No verifiable record of how an artifact was built, so tampering cannot be detected |
| Build cache poisoning | Tampering | A shared cache is seeded with malicious intermediate artifacts |

The pattern to notice: Tampering and Elevation dominate, because a pipeline's whole job is to transform inputs into privileged outputs. Compromise anywhere in the chain flows downstream.

## Prioritized threats

1. **Poisoned dependency (T).** By far the highest likelihood: every build pulls dozens of transitive packages, any of which could be compromised or typosquatted.
2. **Stolen deploy credentials / over-privileged runner (E).** High impact: direct write access to production. A runner that can deploy is as sensitive as production itself.
3. **Tampered or unsigned artifact (T).** Breaks the link between what was reviewed and what runs.
4. **Developer account takeover (S).** A phished account with merge rights is a legitimate-looking backdoor path.
5. **Leaked signing key (S).** Lower likelihood with good key management, but it defeats every downstream verification if it happens.

## Mapping mitigations to SLSA

SLSA (Supply-chain Levels for Software Artifacts) frames pipeline hardening as progressive levels, and the mitigations map cleanly onto them:

| Threat | Mitigation | SLSA idea |
|--------|------------|-----------|
| Poisoned dependency | Pin and verify dependencies (lockfiles, hashes); scan for known vulnerabilities; vendor or mirror | Dependencies as tracked, verified inputs |
| Missing provenance | Generate signed build provenance describing source, builder, and inputs | Provenance generation (a core SLSA requirement) |
| Tampered artifact | Sign artifacts and verify signatures at deploy; verify provenance before running | Provenance verification |
| Stolen / malicious runner | Ephemeral, isolated, hermetic build environments; no persistent runner state | Isolated, hermetic builds (higher SLSA levels) |
| Stolen deploy credentials | Short-lived, scoped, workload-identity credentials; no long-lived static secrets | Least-privilege, non-falsifiable identity |
| Leaked signing key | Keyless signing or hardware-backed keys; scoped, rotated | Protected build and signing infrastructure |
| Account takeover | Enforced MFA, signed commits, required review, protected branches | Source integrity |

The through-line: as you climb SLSA levels, you move from "trust the build happened correctly" to "prove the build happened correctly, in isolation, with verifiable provenance." Threat modeling tells you which level you actually need: a hobby project may stop at pinned dependencies and MFA, while software that ships to others should reach for provenance and hermetic builds.

This study meets the **Kubernetes Cluster** model at the registry: unsigned-image and tampered-artifact threats here are the same threat the cluster sees when it pulls an image. Signing on this side and verification on that side are two halves of one control.

## Practical Guidance

1. Model the pipeline as production-adjacent, because credentials that deploy to production are as sensitive as production itself.
2. Prioritize poisoned dependencies and over-privileged deploy credentials; they are the highest-likelihood and highest-impact threats respectively.
3. Adopt SLSA incrementally: pin dependencies and enforce MFA first, then add provenance and hermetic builds as the stakes rise.
4. Sign artifacts on the build side and verify them on the deploy side, and treat the pair as a single end-to-end control shared with the cluster model.
5. Replace long-lived static secrets in the pipeline with short-lived, scoped workload identity wherever the platform supports it.
