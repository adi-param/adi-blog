---
title: "Post-Quantum Cryptography Is Where Quantum Readiness Begins"
description: "What quantum computers change about cryptography, and how to turn new standards into a migration plan."
date: 2026-11-28
image: assets/quantum-safe-hero.webp
imageAlt: "A brass-locked archive box leads to a blueprint for a new lock and a row of upgraded archive drawers."
tags:
  - cybersecurity
  - cryptography
  - post-quantum
  - security-strategy
---
# Post-Quantum Cryptography Is Where Quantum Readiness Begins

Imagine your organization needs to keep a set of sensitive records confidential for 20 years. Every time those records move between systems, encryption protects the connection. Someone who can record the traffic today can keep a copy and wait.

If a future quantum computer can break the public-key exchange that protected one of those sessions, the attacker could recover its session keys and read the captured data. By then, the organization might already have upgraded every server. That upgrade protects new traffic. The old recording was made under the old rules.

This is **harvest now, decrypt later**. It changes the question from “When will a cryptographically relevant quantum computer arrive?” to “How long do we need the information we send today to stay private?”

## What Quantum Computers Change

A sufficiently capable, fault-tolerant quantum computer running Shor’s algorithm could break the mathematical problems behind RSA, traditional Diffie–Hellman and elliptic-curve cryptography. Those algorithms help secure two different things. Key establishment lets systems agree on a secret. Digital signatures let systems verify who signed a message or software update.

That difference matters. Captured traffic creates a confidentiality problem that can start today. A vulnerable signing key creates a future authenticity problem if a verifier still trusts it when an attacker gains the ability to forge signatures. Think about a device that will accept updates for 15 years. Whether it can adopt a new signing algorithm is a design question worth answering while the device can still be updated.

Symmetric encryption has a different risk profile. Shor’s algorithm doesn’t break AES. Grover’s algorithm offers a theoretical speedup for brute-force key search, with practical costs that depend on how the attack is implemented. AES-256 provides a substantial margin. For many systems, the first job is to find where public-key cryptography protects the keys and establishes trust.

## Post-Quantum Cryptography and Quantum-Safe Cryptography

**Post-quantum cryptography (PQC)** refers to algorithms designed to resist known attacks from both classical and quantum computers. They run on ordinary computers. NIST’s first three finalized PQC standards cover two jobs.

| Standard | What it does |
| --- | --- |
| **ML-KEM (FIPS 203)** | Establishes a shared secret that applications can use to derive symmetric keys. |
| **ML-DSA (FIPS 204)** | Creates and verifies digital signatures using a module-lattice construction. |
| **SLH-DSA (FIPS 205)** | Creates and verifies digital signatures using a stateless hash-based construction. |

**Quantum-safe cryptography** is often used as a synonym for PQC. In a migration plan, I find it helpful to use *quantum-safe* for the broader security objective. That objective includes the algorithms, how protocols use them, which keys and certificates are trusted, and whether old systems can be upgraded. A gateway can support ML-KEM while an older client still negotiates a classical-only connection. The algorithm is available. The connection’s protection depends on what the two ends actually negotiate.

## Where I Would Start

1. **Map where cryptography is used.** Start with TLS termination, VPNs, certificate authorities, code signing, key management services and vendor-managed connections. Record the algorithm, the owner, how long the data or device must be protected, and how the component gets upgraded.
2. **Prioritize by lifetime and lead time.** Give early attention to long-lived sensitive data crossing networks where traffic could be captured. Track long-lived signing systems separately, especially firmware and devices whose trust anchors are difficult to replace.
3. **Pilot supported protocol upgrades.** Where the platform supports an interoperable hybrid TLS key exchange, pilot it with representative clients. Hybrid key exchange combines classical and post-quantum components. Measure what gets negotiated and check how larger handshakes behave through proxies, load balancers and older clients. Track certificate and signature migration separately.
4. **Make the next change easier.** Ask vendors which protocol versions and algorithms they support, how to verify adoption, and how upgrades and rollbacks work. Put a named owner and a migration window against each dependency.

If I had to start with one system, I’d pick a connection that carries sensitive data with a long shelf life. I’d trace it through the client, gateway and backend, then check which key exchange each connection actually negotiates. That gives the team a concrete place to start and a way to measure progress.

## Further Reading

- [NIST Post-Quantum Cryptography project](https://csrc.nist.gov/projects/post-quantum-cryptography)
- [NIST FIPS 203, ML-KEM](https://csrc.nist.gov/pubs/fips/203/final)
- [NIST FIPS 204, ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)
- [NIST FIPS 205, SLH-DSA](https://csrc.nist.gov/pubs/fips/205/final)
- [CISA, NSA and NIST guidance on quantum readiness](https://www.cisa.gov/resources-tools/resources/quantum-readiness-migration-post-quantum-cryptography)
