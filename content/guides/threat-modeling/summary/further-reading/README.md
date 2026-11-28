---
title: Further Reading
description: 'Books, references, and documentation to go deeper on threat modeling.'
topic: Threat Modeling
group: Summary
order: 111
slug: further-reading
image: ../assets/summary.svg
date: '2026-07-06'
---

# Further Reading

This guide is a starting point, not the last word. Threat modeling has a deep and well-documented literature, and the sources below are the ones worth your time. They matter because reading widely inoculates you against the common trap of treating one framework (usually STRIDE) as the whole field. Each entry notes what it is best for so you can go deep where you need to.

## Core books

| Source | Author | Best for |
|--------|--------|----------|
| Threat Modeling: Designing for Security | Adam Shostack | The definitive practitioner text; STRIDE, DFDs, and how to run the practice |
| Threats: What Every Engineer Should Learn from Star Wars | Adam Shostack | An accessible, example-driven tour of threats for engineers |
| Securing Systems | Brook Schoenfield | Architecture-level threat assessment at scale |
| Building Secure and Reliable Systems | Google (Adkins and others) | How security and reliability practices integrate into real engineering |

Shostack's Threat Modeling: Designing for Security is the single book to read if you read only one. It is comprehensive, practical, and the source most other material builds on.

## The Threat Modeling Manifesto

The Threat Modeling Manifesto is a short, framework-neutral statement of values and principles authored by a group of practitioners. It is the best antidote to tool-centric thinking: it emphasizes that threat modeling is about the questions you ask (what are we building, what can go wrong, what will we do about it, did we do a good job) rather than any specific notation. Read it early and re-read it when a process starts feeling heavy.

## Framework and methodology references

| Framework | Focus | Where to look |
|-----------|-------|---------------|
| STRIDE | Threat categories for a system (spoofing, tampering, and so on) | Microsoft documentation and Shostack's book |
| LINDDUN | Privacy threat modeling, complementary to STRIDE | The LINDDUN project site and its threat trees |
| PASTA | Risk-centric, business-aligned seven-stage process | Risk Centric Threat Modeling by Tony UcedaVelez and Marco Morana |
| Attack Trees | Structured decomposition of how a goal can be attacked | Shostack's book; Bruce Schneier's original writing |
| MITRE ATT&CK | Real-world adversary tactics and techniques | The MITRE ATT&CK knowledge base |
| SLSA | Supply-chain integrity levels for build pipelines | The SLSA specification site |

Pair these deliberately: STRIDE for security threats, LINDDUN for privacy, PASTA when you need business risk alignment, ATT&CK when you want to ground threats in observed adversary behavior, and SLSA for the CI/CD supply chain modeled in the case studies.

## OWASP resources

OWASP publishes several directly useful, freely available resources:

- The OWASP Threat Modeling Cheat Sheet, a concise how-to for practitioners.
- The OWASP Top Ten, useful as a reality check on which web threats occur most in practice.
- OWASP Threat Dragon, an open-source diagramming and threat modeling tool.
- The OWASP Application Security Verification Standard (ASVS), useful for turning threats into concrete verification requirements.

## Communities and staying current

Threat modeling is an evolving practice. The Threat Modeling Connect community, conference talks (for example from the annual security conferences), and the writing of practitioners like Adam Shostack keep you current on techniques and tooling as they develop.

## Practical Guidance

1. Start with Shostack's Threat Modeling: Designing for Security; it is the foundation the rest of the field builds on.
2. Read the Threat Modeling Manifesto early to keep your practice values-driven rather than tool-driven.
3. Learn more than one framework so you can reach for LINDDUN, PASTA, or ATT&CK when STRIDE is the wrong lens.
4. Keep the OWASP cheat sheets and ASVS nearby for turning threats into verifiable requirements.
5. Follow the community, since tooling (as-code formats, automated threat generation) moves faster than any book can.
