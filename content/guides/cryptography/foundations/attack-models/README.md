---
title: Attack Models
description: >-
  Brute force, known plaintext, chosen ciphertext: how attacks on crypto are
  classified.
topic: Cryptography
group: Foundations
order: 24
slug: attack-models
image: ../assets/foundations.svg
date: '2026-07-06'
---

# Attack Models

When a headline says a cipher was "broken," it rarely means what a non-specialist assumes. Cryptographers judge security against a precise threat model: what the attacker is allowed to do, and how much effort a successful attack requires. Learning this vocabulary lets you read a security claim and know whether it is an academic curiosity or a reason to stop using something today.

## The attacker-capability hierarchy

Attacks are ranked by how much power the attacker is granted. A scheme that resists a stronger attacker is more trustworthy, and modern designs are expected to withstand the strongest models below.

| Model | Attacker can | Example scenario |
| --- | --- | --- |
| Ciphertext-only | See only encrypted output | Passive wiretap capturing traffic |
| Known-plaintext | See some plaintext/ciphertext pairs | Fixed file headers of known format |
| Chosen-plaintext (CPA) | Get plaintexts of their choosing encrypted | Attacker triggers messages the victim encrypts |
| Chosen-ciphertext (CCA) | Also submit ciphertexts and observe decryption | A server that decrypts and reveals success or errors |

The hierarchy is cumulative: a scheme secure against chosen-ciphertext attack is secure against all the weaker models too. This is why "CCA-secure" is the bar modern encryption aims for, and why authenticated encryption modes like AES-GCM are the default. They reject tampered ciphertext outright, which shuts down the chosen-ciphertext games (such as padding-oracle attacks) that broke many older systems.

The strongest models can feel unrealistic, but they are conservative on purpose. Real attackers routinely gain chosen-plaintext or chosen-ciphertext power in ways designers did not anticipate: a web form that encrypts attacker-supplied input, or an error message that leaks whether decryption succeeded. Designing against the strong model means the surprises are covered in advance.

## What "broken" actually means

The word "broken" spans a huge range, and the difference is the whole story.

- A **theoretical break** is any attack faster than brute force, even if it is still hopelessly expensive. If breaking a 128-bit cipher takes 2^126 operations instead of 2^128, that is a break in the academic sense and worth a paper, but no one can run it. It is an early warning, not an emergency.
- A **practical break** is an attack you could actually execute with realistic resources. This is the kind that means "stop using this now."

MD5 illustrates the slide from one to the other. Collisions were theoretical in the mid-1990s, demonstrated in 2004, and cheap enough by 2008 to forge a real certificate authority signature. The lesson is that theoretical breaks tend to get worse over time, never better, so they are a signal to plan migration well before the break becomes practical. When you read that something is "broken," always ask: broken how, and at what cost?

You can feel the scale of brute force that a practical break must beat. Counting through even a tiny 32-bit space takes real time:

```bash
time (for i in $(seq 1 100000); do :; done)
```

Expected output:

```text
real    0m0.42s
user    0m0.39s
sys     0m0.02s
```

That loop did 100 thousand iterations, about 2^17, in under half a second. A 128-bit key space is 2^111 times larger than that. No amount of hardware closes that gap by brute force alone, which is exactly why real breaks come from shortcuts in the algorithm, not from raw guessing.

## Kerckhoffs's principle

All of these models share a founding assumption, stated by Auguste Kerckhoffs in 1883: a system should remain secure even if everything about it except the key is public. In modern form, assume the attacker has your source code, your protocol spec, and your hardware; only the key is secret.

"Security through obscurity," relying on a secret design, fails for concrete reasons. Designs leak through reverse engineering, insider knowledge, and disclosure. Secret algorithms get no outside review, so their flaws are found by attackers rather than defenders. And a secret you can never rotate is far worse than a key you can. This is why the field standardizes on public, heavily analyzed primitives (AES, SHA-2, Ed25519) and connects directly to the guide's rule zero: do not invent your own crypto. A public algorithm that thousands of experts have failed to break is trustworthy precisely because its design was never a secret.

## Practical Guidance

1. When you read that something is "broken," ask whether the break is theoretical or practical, and at what cost, before reacting.
2. Treat theoretical breaks as migration warnings: they only get cheaper, so plan to move off the primitive early.
3. Choose primitives and modes that target the strongest realistic model; authenticated encryption for chosen-ciphertext safety by default.
4. Assume the attacker knows your entire design and rely only on key secrecy; distrust anything whose safety depends on hidden algorithms.
5. Prefer public, well-reviewed primitives over anything custom; open analysis is a feature, not a weakness.
