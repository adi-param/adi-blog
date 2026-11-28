---
title: Keys & Key Sizes
description: >-
  What a key actually is, how sizes map to security levels, and comparing across
  algorithms.
topic: Cryptography
group: Foundations
order: 23
slug: keys-and-key-sizes
image: ../assets/foundations.svg
date: '2026-07-06'
---

# Keys & Key Sizes

"Use a 256-bit key" is advice everyone repeats and few can justify. Understanding what those bits actually buy you is what lets you compare a 256-bit AES key against a 3072-bit RSA key without being misled by the raw numbers. This page connects key size to a single common currency: the security level, measured in bits.

## What a key is

A key is just a number, chosen so unpredictably that an attacker's only option is to guess. A 256-bit AES key is a random 256-bit integer, one of roughly 1.16 x 10^77 possibilities. Its strength comes entirely from that unpredictability, which is why the Randomness & Entropy page matters so much: a key generated from a weak random source has far fewer effective possibilities than its length suggests. You can generate one and see it is nothing more than bytes:

```bash
cd ~/crypto-lab
openssl rand -hex 32
```

Expected output:

```text
9f2c8a1b4e7d0356f8a9b2c1d4e7f0a3b6c9d2e5f8a1b4c7d0e3f6a9b2c5d8e1
```

That hex string is a 256-bit key. There is nothing special about it beyond having been chosen at random from an enormous space.

## Security levels in bits

The security level is the base-2 logarithm of the effort needed for the best known attack. A "128-bit security level" means the fastest attack takes about 2^128 operations, which is comfortably beyond any conceivable computing power. This is the real meaning of a claim like "AES-128 is secure": brute-forcing a 128-bit key means trying up to 2^128 keys, and no machine that could exist will finish that in the age of the universe.

Bits of security compound intuitively. Each added bit doubles the attacker's work, so the gap between 100-bit and 128-bit security is a factor of 2^28, roughly 268 million. This is also why 112-bit security is considered marginal today and 128-bit is the floor for new systems: the margin below 128 is uncomfortably thin against future improvements.

## Why RSA keys dwarf AES keys

Here is the number that confuses people: a 128-bit AES key and a 3072-bit RSA key provide roughly the same 128-bit security level. The 24x difference in size is not waste; it reflects completely different attacks.

- A symmetric key like AES has no internal structure to exploit, so the best attack is brute force. Its security level is essentially its length: a 128-bit key gives 128-bit security.
- An RSA key is a large number with mathematical structure (a product of two primes). Attackers do not brute-force it; they factor it, and factoring algorithms are far faster than trying every key. So an RSA key must be enormous for the factoring shortcut to still cost 2^128 operations.

Elliptic-curve keys (used by Ed25519, ECDSA, X25519) sit between these extremes. Their math resists shortcuts better than RSA's, so a 256-bit EC key delivers 128-bit security, close to the ideal ratio and far smaller than the equivalent RSA key. This size advantage is a major reason modern systems favor elliptic curves.

## Current size recommendations

The table below maps sizes to security levels, following NIST SP 800-57 and matching the guidance at keylength.com. Use it to compare across algorithm families on the common bits-of-security scale.

| Security level | Symmetric (AES) | RSA / DH modulus | Elliptic curve | Status |
| --- | --- | --- | --- | --- |
| 112-bit | 3DES (2-key) | 2048 | 224 | Legacy, avoid for new systems |
| 128-bit | AES-128 | 3072 | 256 | Recommended minimum today |
| 192-bit | AES-192 | 7680 | 384 | High-assurance |
| 256-bit | AES-256 | 15360 | 512 | Long-term / defense in depth |

Two caveats keep this honest. First, these are classical-computer figures; large quantum computers would sharply reduce the security level of RSA and elliptic curves (though not symmetric ciphers as severely), which is what the post-quantum discussion elsewhere addresses. Second, bigger is not automatically better in practice: RSA-15360 is painfully slow, so most systems standardize on 128-bit or 192-bit levels and choose elliptic curves when they want strong security without the size and speed cost.

## Practical Guidance

1. Target a 128-bit security level as the minimum for anything new; drop to 112-bit only for legacy compatibility.
2. Compare algorithms by security level in bits, never by raw key length; 256-bit AES and 3072-bit RSA are peers.
3. Prefer elliptic curves (Ed25519, X25519, P-256) when you want strong security with small, fast keys.
4. Do not reach reflexively for the largest key; AES-256 and RSA-15360 buy margin most systems never need and pay for in speed.
5. Remember a key is only as strong as the randomness that made it; see Randomness & Entropy before generating real keys.
