---
title: Randomness & Entropy
description: Why secure randomness matters and where systems get it.
topic: Cryptography
group: Foundations
order: 22
slug: randomness-and-entropy
image: ../assets/foundations.svg
date: '2026-07-06'
---

# Randomness & Entropy

Randomness is the quiet foundation under every other topic in this guide. Keys, nonces, salts, and session identifiers are all just random numbers, and if an attacker can predict them, the strongest cipher in the world protects nothing. A striking number of real breaches trace back not to broken math but to broken randomness, which is why it earns its own page.

## CSPRNGs versus ordinary PRNGs

Not all "random" is equal. There are two categories, and using the wrong one is a classic, catastrophic mistake.

| Property | Ordinary PRNG (e.g. C `rand`, `Math.random`) | CSPRNG (cryptographically secure) |
| --- | --- | --- |
| Goal | Statistically even spread for simulations, games | Unpredictability even to an attacker |
| Predictable from output? | Yes, internal state is recoverable | No, next output is infeasible to guess |
| Seed sensitivity | Same seed gives same stream | Continuously reseeded from system entropy |
| Safe for keys/nonces? | Never | Yes, this is its purpose |

An ordinary PRNG is built to look random to a statistics test, not to resist an adversary. Given a few outputs, an attacker can often reconstruct its internal state and predict every future value. A CSPRNG is designed so that seeing past output tells you nothing about future output. The single most common randomness bug is reaching for the convenient language built-in (`Math.random`, `rand()`) to make something that must be secret.

You get proper CSPRNG output from OpenSSL, which draws from the operating system's secure source:

```bash
cd ~/crypto-lab
openssl rand -base64 24
```

Expected output:

```text
Qk8v3mZp1sYd0aG7uHc2fN9jLxRt5bWe
```

## /dev/urandom, getrandom, and common myths

On modern systems, the operating system runs the CSPRNG for you and exposes it through a few interfaces. Use these rather than assembling your own.

| Interface | Platform | Notes |
| --- | --- | --- |
| `getrandom()` | Linux | Preferred syscall; blocks only until first seeded |
| `/dev/urandom` | Linux, macOS, BSD | Reliable CSPRNG output; safe for keys |
| `getentropy()` | macOS, BSD | Simple, blessed API |
| `BCryptGenRandom` | Windows | The correct Windows call |

Two myths deserve correcting because they still circulate. The first is that `/dev/urandom` is "less secure" than `/dev/random` and should be avoided. On any current Linux kernel, once the pool has been seeded at boot, `/dev/urandom` is a fully secure CSPRNG and is the recommended source; the old `/dev/random` mainly blocks pointlessly. The second myth is that you should stir in your own entropy, mouse movements, timestamps, and so on. The kernel already does this well; hand-rolled entropy mixing usually reduces quality. Just ask the OS.

You can read the OS source directly to see it is byte output like any other:

```bash
head -c 16 /dev/urandom | xxd
```

Expected output:

```text
00000000: e3a1 47f0 9c2b 5d81 a6e4 0f7c 33b9 d502  ..G..+]....|3...
```

The one situation that needs care is early boot, freshly cloned virtual machines, and embedded devices, where the entropy pool may not be seeded yet. That gap is precisely where the real breaches below came from.

## Real breaches caused by bad randomness

These are not hypotheticals. Weak randomness has caused some of the most consequential failures in the field.

- **Debian OpenSSL, 2008.** A well-meaning code change removed the entropy source feeding the PRNG, so key generation drew from only about 32,768 possibilities. Every SSH and TLS key made on affected Debian systems for nearly two years was guessable, and all had to be regenerated.
- **Android Bitcoin wallets, 2013.** A flaw in the platform `SecureRandom` produced repeated values, so some ECDSA signatures reused the per-signature random nonce. Reusing that nonce leaks the private key by simple algebra, and attackers drained the affected wallets.
- **Netscape SSL, 1996.** An early browser seeded its PRNG from the time of day and process IDs, all guessable, so session keys could be recovered in seconds.
- **Sony PlayStation 3, 2010.** Sony's ECDSA code used a fixed constant instead of a fresh random value for the signature nonce, exposing the master signing key that secured the console.

The pattern repeats: the algorithms (RSA, ECDSA, TLS) were sound, and the randomness feeding them was not. This is why the Keys & Key Sizes page stresses that a key is only as strong as the randomness that produced it, and why the correct habit is always to draw secrets from the OS CSPRNG and never to reuse a value meant to be one-time.

## Practical Guidance

1. Never use a language's general-purpose random (`Math.random`, `rand()`) for keys, nonces, salts, or tokens; use a CSPRNG.
2. Get randomness from the OS: `getrandom`, `/dev/urandom`, `getentropy`, or `BCryptGenRandom`, or from a vetted library that wraps them.
3. Do not fear `/dev/urandom` or try to add your own entropy; the kernel CSPRNG is the right tool once seeded.
4. Watch the danger zones: early boot, cloned VMs, and embedded devices may lack entropy; ensure seeding before generating keys.
5. Treat any value that must be unique per use (a nonce or signature random) as one-time; reuse can leak the key outright.
