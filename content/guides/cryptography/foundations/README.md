---
title: Overview
description: >-
  The concepts everything else builds on: security goals, randomness, keys, and
  attacker models.
topic: Cryptography
group: Foundations
order: 20
slug: overview
image: assets/foundations.svg
date: '2026-07-06'
---

# Overview

Before you can judge whether a system's cryptography is sound, you need a shared vocabulary for what "sound" even means. This Foundations section is that vocabulary. It is deliberately concept-first: the hands-on tools in later sections make sense only once you know what goal a primitive is meant to achieve, what a key really is, and what an attacker is assumed to be able to do.

## What cryptography can and cannot promise

Cryptography delivers a small, precise set of guarantees, and confusing them is a common source of bugs. Encryption hides content but not that a message was sent. A signature proves authorship but does not keep the content secret. Nothing on this list protects a compromised endpoint or a user who is coerced into handing over a key.

| Section page | Question it answers |
| --- | --- |
| Security Goals | What can crypto promise, and which primitive delivers each promise? |
| Randomness & Entropy | Where does the unpredictability every key depends on come from? |
| Keys & Key Sizes | What is a key, and how does its size map to real-world strength? |
| Attack Models | What is the attacker assumed to be able to do, and what does "broken" mean? |

Read these four pages before the applied sections. Each later topic (symmetric encryption, hashing, public-key crypto, protocols) assumes you already have these concepts.

## Why randomness and key size underpin everything

Two ideas sit beneath every other topic. The first is randomness: a key is only secret if it was unpredictable when generated, so a weak random number generator quietly undermines an otherwise perfect cipher. The Randomness & Entropy page shows real systems that failed exactly this way. The second is key size: security is ultimately a claim that brute force is infeasible, and that claim depends entirely on the key being large enough that trying every possibility is out of reach. The Keys & Key Sizes page translates those sizes into concrete "bits of security."

These two together explain a recurring theme: a strong algorithm with a weak key or weak randomness is a weak system. The chain is only as strong as its inputs.

## How attacks on crypto are classified

Attacks are not judged by "did someone break in" but by what the attacker was allowed to do and how much effort a break required. The Attack Models page lays out the capability hierarchy, from an attacker who sees only ciphertext up to one who can choose ciphertexts and observe how the system decrypts them. It also draws the crucial line between a theoretical break (a shortcut faster than brute force, but still infeasible) and a practical one (an attack you could actually run). Underlying all of it is Kerckhoffs's principle: assume the attacker knows your design, and rely only on the secrecy of the key.

## Practical Guidance

1. Work through all four Foundations pages before touching the applied sections; they are prerequisites, not optional reading.
2. When evaluating a system, name the specific security goal it needs before judging its choice of primitive.
3. Treat randomness and key size as the foundation of every other guarantee; check them first when something looks weak.
4. Classify any claimed "break" by attacker capability and by theoretical-versus-practical before you react to it.
5. Assume the attacker knows your design; if a system's safety depends on secret algorithms, treat that as a red flag.
