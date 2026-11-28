---
title: Kubernetes Cluster
description: >-
  Threat modeling a cluster, and how the model maps to the Kubernetes Security
  guide.
topic: Threat Modeling
group: Case Studies
order: 82
slug: kubernetes-cluster
image: ../assets/case-studies.svg
date: '2026-07-06'
---

# Kubernetes Cluster

Notely does not run on a bare VM forever. As it grows, it moves onto a Kubernetes cluster, and the cluster becomes its own system worth modeling. A cluster is a rich attack surface: a control plane that can schedule anything, nodes that run everyone's workloads side by side, a registry that feeds images in, and a web of service accounts and network paths. This case study models that surface and, for each threat, points to the hardening control that answers it. The controls themselves are covered in depth in the separate **Kubernetes Security** guide; here we show why threat modeling justifies each one rather than applying them by checklist.

## Scope and assumptions

In scope: the Kubernetes control plane (API server, etcd, scheduler, controller manager), worker nodes and the kubelet, the workloads running Notely, the container registry, and the RBAC and network configuration binding them. Assumptions: the managed control plane's host OS is maintained by the provider; cluster admin credentials are held by a small trusted group; workloads are multi-tenant in the sense that a compromise of one pod should not compromise others.

## Cluster data flow diagram

```text
   Developer / CI            == External trust boundary ==
        |  kubectl / API (TLS, authn)
        v
========================= Control plane boundary =========================
  +------------------+        +---------+        +---------------------+
  |   API server     | <----> |  etcd   |        | scheduler / ctrl mgr|
  |  (authn, authz,  |        | secrets |        +---------------------+
  |   admission)     |        |  state  |
  +---------+--------+        +---------+
            |  watch / schedule (mTLS)
=============================== Node boundary ============================
  +---------v--------+                         +--------------------+
  |     kubelet      |  pulls images  <------- |  Container registry|
  +---------+--------+                         +--------------------+
            |  runs
  +---------v-----------------------------+
  |  Pods (Notely API, sidecars)          |
  |  each with a ServiceAccount token     |
  +---------+-----------------------------+
            |  egress
========================= Data / external boundary ======================
      PostgreSQL, attachment bucket, OIDC provider (as in the web app model)
```

The trust boundaries that matter: the external edge (developers and CI reaching the API server), the control-plane edge, the node edge (kubelet and the pods it runs), and the pod-to-external edge where workloads reach the datastores from the web application model.

## Threats at each boundary, and the matching control

| Boundary | Threat (STRIDE) | Matching hardening control |
|----------|-----------------|----------------------------|
| External to API server | Spoofing: unauthenticated or weakly authenticated API access | Strong authn (OIDC / short-lived certs), no anonymous auth |
| External to API server | Elevation: over-broad RBAC lets any user do anything | Least-privilege RBAC, no cluster-admin for routine roles |
| API server / etcd | Information disclosure: secrets stored in plaintext in etcd | Encryption at rest for etcd, restricted etcd access |
| API server | Tampering: a malicious workload spec runs privileged containers | Admission control (Pod Security Standards, policy engine) |
| Registry to kubelet | Tampering: a poisoned or unsigned image is pulled and run | Image signing and verification, trusted registries only |
| Kubelet / node | Elevation: container escape to the node compromises all pods | Non-root containers, seccomp/AppArmor, dropped capabilities, read-only root filesystems |
| Pod to pod | Information disclosure: lateral movement across namespaces | Default-deny NetworkPolicies, namespace isolation |
| Pod identity | Spoofing: a stolen ServiceAccount token impersonates a workload | Minimal token scope, disable automount where unused, short-lived tokens |
| Pod to external | Elevation: a compromised pod uses cloud metadata to escalate | Block metadata endpoint, use scoped workload identity |

Each row is a threat first and a control second, in that order deliberately. The control exists because the threat exists, not because a benchmark listed it.

## How threat modeling justifies each control

The value of modeling the cluster is that it turns a long hardening checklist into a set of answered questions. Two examples:

- **Why disable ServiceAccount token automount?** Because the pod-identity boundary carries a spoofing threat: any process that reads the mounted token can call the API server as the workload. If a pod does not need API access, the token is pure attack surface. The model shows the threat; disabling automount is the answer.
- **Why default-deny NetworkPolicies?** Because the pod-to-pod boundary carries an information-disclosure and lateral-movement threat. Flat pod networking means a compromised Notely pod can reach every other service. The model shows the blast radius; a default-deny policy shrinks it.

Applied this way, hardening is not a ritual. Every control has a threat it retires, and any control with no threat behind it is a candidate to question.

## Prioritized threats

Ranking for a Notely-sized cluster:

1. **Over-broad RBAC (E).** The most common real cluster weakness: routine service accounts or users holding far more than they need. High likelihood, cluster-wide impact.
2. **Container escape via privileged/root pods (E).** One workload compromise becoming node compromise. Answered by Pod Security Standards and non-root workloads.
3. **Unsigned images (T).** Supply-chain entry directly into the cluster; connects to the **CI/CD Pipeline** study.
4. **Plaintext secrets in etcd (I).** High impact if the control plane is reached; encryption at rest is cheap insurance.
5. **Flat pod network (I).** Amplifies every other compromise by enabling lateral movement.

## Practical Guidance

1. Model the cluster as its own system with its own boundaries; do not assume the web application model covers it.
2. Order the analysis threat-first, control-second, so every hardening control traces back to a specific threat.
3. Treat over-broad RBAC and privileged containers as the top two threats for most clusters, and prove least privilege deliberately.
4. Use the **Kubernetes Security** guide for the how of each control, and this model for the why.
5. Link image-signing threats here to the **CI/CD Pipeline** study, since the registry is where those two models meet.
