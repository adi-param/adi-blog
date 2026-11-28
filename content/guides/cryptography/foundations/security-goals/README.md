---
title: Security Goals
description: >-
  Confidentiality, integrity, authenticity, and non-repudiation: what crypto can
  and cannot promise.
topic: Cryptography
group: Foundations
order: 21
slug: security-goals
image: ../assets/foundations.svg
date: '2026-07-06'
---

# Security Goals

Most cryptographic mistakes are not broken math; they are the wrong goal for the job. A team encrypts data and assumes it is now tamper-proof, or checks a signature and assumes the content is secret. Naming the goal you actually need is the first and most important design step, because each goal is delivered by a different primitive and failing to get one does not imply you got the others.

## The four goals, and what each failure looks like

| Goal | Plain-language meaning | Concrete failure when it is missing |
| --- | --- | --- |
| Confidentiality | Only intended parties can read the content | An eavesdropper on shared WiFi reads your session cookie |
| Integrity | Any modification is detectable | A proxy flips a bit in a transferred file and no one notices |
| Authenticity | You know who the message really came from | An attacker sends a "from the bank" message and you trust it |
| Non-repudiation | The sender cannot later deny having sent it | A signer claims "I never approved that transaction" and wins |

The failures are worth internalizing. Confidentiality without integrity is dangerous: an attacker who cannot read your ciphertext may still be able to alter it in predictable ways. Integrity without authenticity is weak: you can prove data was not corrupted in transit but not that it came from the right party, because an attacker could recompute a plain hash over their own content.

## Which primitive provides which goal

There is a clean mapping from goals to primitives, and it explains why real systems combine several.

| Goal | Primitive | Example |
| --- | --- | --- |
| Confidentiality | Symmetric or public-key encryption | AES-GCM, ChaCha20-Poly1305, RSA-OAEP |
| Integrity (no key) | Cryptographic hash | SHA-256 |
| Integrity + authenticity (shared key) | MAC | HMAC-SHA-256 |
| Integrity + authenticity + non-repudiation (public key) | Digital signature | Ed25519, ECDSA |

A plain hash gives integrity but not authenticity: anyone can recompute it, so it only detects accidental corruption, not a deliberate attacker who also updates the hash. Adding a shared secret turns it into a MAC, which proves the message came from someone holding that secret. But because both parties share the key, either could have produced the tag, so a MAC gives no non-repudiation. Only a digital signature, where the private key belongs to exactly one party, lets a third party later confirm who signed.

You can watch the authenticity gap directly. A hash matches for anyone; an HMAC requires the key:

```bash
cd ~/crypto-lab
echo "transfer 500 to alice" > txn.txt
openssl dgst -sha256 txn.txt
openssl dgst -sha256 -hmac "shared-secret-key" txn.txt
```

Expected output:

```text
SHA2-256(txn.txt)= b1c9e0...a4
HMAC-SHA2-256(txn.txt)= 7f3d21...e8
```

Anyone can reproduce the first line from the file alone. Only someone who knows `shared-secret-key` can reproduce the second, which is exactly the authenticity that a plain hash lacks. Modern encryption modes such as AES-GCM fold confidentiality and integrity-plus-authenticity into one operation, which is why "authenticated encryption" is the default recommendation in the Symmetric sections.

## What crypto does not solve

It is just as important to know the boundary of these guarantees. Cryptography protects data, not the systems around it.

- **Endpoints.** If the attacker controls your laptop, they read your plaintext before you encrypt it and your keystrokes as you type the passphrase. No cipher helps.
- **Metadata.** Encryption hides message content, not that a message occurred, its size, timing, or who talked to whom. Traffic analysis can reveal a great deal from metadata alone.
- **Coercion.** A signature proves you signed, but not that you signed willingly. Cryptography cannot distinguish a free choice from one made at gunpoint or under a subpoena.
- **Availability.** None of these goals stop an attacker from deleting or blocking your data; that is a separate concern.

Keeping this boundary in mind prevents the most common category of overreach: assuming that "it's encrypted" means "it's safe."

## Practical Guidance

1. State the specific goal (confidentiality, integrity, authenticity, non-repudiation) before choosing any primitive.
2. Never assume encryption provides integrity; use authenticated encryption (AES-GCM, ChaCha20-Poly1305) so you get both.
3. Use a MAC, not a bare hash, whenever you need to prove a message came from a party who holds a shared secret.
4. Reach for a digital signature only when you genuinely need non-repudiation from a single, identifiable signer.
5. Remember what crypto cannot cover: secure the endpoints, consider metadata leakage, and do not promise protection against coercion.
