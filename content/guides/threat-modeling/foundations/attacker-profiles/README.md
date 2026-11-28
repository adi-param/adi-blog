---
title: Attacker Profiles
description: 'Who attacks systems, what they want, and what they can do.'
topic: Threat Modeling
group: Foundations
order: 22
slug: attacker-profiles
image: ../assets/foundations.svg
date: '2026-07-06'
---

# Attacker Profiles

"Secure against everyone" is not a design goal, it is a way to run out of budget. Defending Notely against a nation-state intelligence agency and against a bored teenager running a scanner calls for very different investments, and pretending both are equally likely wastes effort on the improbable while leaving common attacks open. Attacker profiles keep your threat model grounded by forcing you to name who you are actually defending against and what they can realistically do.

This connects directly to [Risk Basics](#): the likelihood half of risk depends heavily on which attackers find a threat worth their trouble.

## The Attacker Spectrum

Attackers span a wide range of skill, resources, and intent. A useful set of archetypes:

| Profile | Wants | Typical capability | Notely-relevant example |
| --- | --- | --- | --- |
| Opportunist | Any easy win | Automated scanners, known exploits | Bot finds an unauthenticated API endpoint |
| Skilled individual | Data, notoriety, money | Custom exploitation, some persistence | Attacker chains an IDOR to read many users' notes |
| Malicious insider | Revenge, profit | Legitimate access misused | Support engineer reads notes they should not |
| Organised crime | Money at scale | Well-resourced, buys exploits, phishing | Credential-stuffing to sell access to accounts |
| Nation-state | Espionage, disruption | Zero-days, supply-chain, near-unlimited | Rarely relevant to a small notes app |

Do not forget the non-malicious "attacker": a well-meaning user or a buggy integration can trigger the same failures as an adversary. Threat modeling accounts for both.

## The Three Dials: Capability, Motivation, Access

Rather than memorizing archetypes, reason about any attacker along three dials.

- **Capability.** What skills and tools do they have? An opportunist has commodity scanners; a nation-state has zero-days.
- **Motivation.** How much do they want your assets, and how much effort will they invest? A hobbyist stops at the first locked door; organised crime keeps going while it is profitable.
- **Access.** What starting position do they hold? An anonymous internet user, a registered Notely user, an insider with a support console, and a compromised third-party dependency all begin from very different places.

```text
low  <----------- capability -----------> high
low  <----------- motivation -----------> high
outside <--------- access --------------> inside
```

An attacker who is high on all three dials is dangerous but rare; most real incidents come from moderate capability plus good access plus enough motivation. For Notely, a registered user with modest skill and a grudge (moderate capability, insider-ish access, high motivation) is a more realistic threat than an elite external actor.

## Matching Defences To Realistic Attackers

Profiles turn into design decisions when you ask, for each threat, "which attacker would do this, and is that attacker in scope?" This prevents two opposite mistakes: over-defending against movie-plot adversaries and under-defending against the ordinary ones who cause most breaches.

| Threat (Notely) | Realistic attacker | In scope? | Defence emphasis |
| --- | --- | --- | --- |
| Credential stuffing | Organised crime, opportunist | Yes | Rate limiting, breached-password checks, MFA via OIDC |
| Cross-user note read (IDOR) | Skilled individual, curious user | Yes | Per-request authorization checks |
| Support staff snooping | Malicious insider | Yes | Access logging, least privilege, need-to-know |
| Nation-state zero-day in the VM kernel | Nation-state | No (accepted) | Patch promptly; do not build custom exotic defences |

Declaring a profile out of scope is a legitimate, documented decision, not negligence, as long as it is deliberate and revisited if the system's value grows.

## Practical Guidance

1. Write down two or three attacker profiles you are actually defending against before enumerating threats. It focuses the whole exercise.
2. Reason with the three dials rather than the labels. "Moderate capability, insider access, high motivation" describes a real person better than "hacker."
3. Include the malicious insider explicitly. Insider access defeats many perimeter defences and is easy to ignore.
4. Explicitly declare which profiles are out of scope, and say why. An undocumented gap looks the same as an oversight later.
5. Revisit profiles as the system grows. A hobby app and a business holding the same data attract very different attackers; the model should follow.
