---
title: 'Zero Trust'
description: >-
  Why "inside the network means trusted" stopped working, and how Zero Trust
  checks the user and device on every request instead.
topic: Networking
group: Network security
order: 112
slug: zero-trust
date: '2026-12-04'
---

# Zero Trust

For decades, most organizations protected their computers the way a medieval town protected itself: build a strong wall around everything, guard the gate, and treat anyone inside the walls as a friend. In networking, the wall is a [firewall](firewalls.md) and the gate is often a [VPN](vpns.md). Once you were "on the network", you were trusted.

**Zero Trust** is a security approach that drops that assumption. Being on a particular network, whether the office Wi-Fi or the VPN, no longer earns you any trust by itself. Instead, every request to every application is checked: who is this user, is their device healthy, and should they be allowed to do this specific thing right now?

This page explains why the old model broke down, where Zero Trust came from, its core ideas, and how an organization can move toward it step by step.

## The castle-and-moat model and its soft middle

The traditional design is often called the **castle-and-moat** or **perimeter** model. The perimeter is the boundary between "inside" (the company network) and "outside" (the internet).

```text
            INTERNET (untrusted)
                   |
          +--------+---------+
          |  Firewall / VPN  |   <-- hard outer shell
          +--------+---------+
                   |
   +---------------+-----------------+
   |  "Trusted" internal network     |
   |                                 |
   |  laptops  <-> file servers      |   <-- soft middle:
   |  printers <-> databases         |       anything can reach
   |  HR app   <-> build servers     |       almost anything
   +---------------------------------+
```

The problem is the **soft middle**. Once an attacker gets inside, for example by phishing one employee or exploiting a VPN appliance, they often face few further barriers. Moving from the first compromised machine to others inside the network is called **lateral movement**, and it is how a single infected laptop turns into a company-wide breach.

The perimeter also became harder to define. Employees work from home, applications run in the cloud, and contractors and phones need access. There is no longer one wall that everything sits behind.

## Where Zero Trust came from

The term "Zero Trust" was popularized by Forrester analyst John Kindervag around 2010. The best known real world implementation is Google's **BeyondCorp**.

In late 2009, Google and many other companies were hit by a sophisticated intrusion campaign later known as **Operation Aurora**, which Google disclosed in January 2010. Following that experience, Google began rethinking its internal security. Rather than relying on a privileged corporate network, it moved toward a model where employees access internal applications the same way from anywhere, with each request checked based on the user and the device. Google described the approach in a series of papers starting in 2014 ([beyondcorp.com](https://beyondcorp.com/) and the [Google Security Blog](https://security.googleblog.com/2019/06/how-google-adopted-beyondcorp.html) summarize it).

In 2020, the US National Institute of Standards and Technology published **NIST SP 800-207**, "Zero Trust Architecture", which gives a vendor neutral description of the ideas and is the most common reference today.

## Core principles

1. **Network location does not grant trust.** A request from the office network is treated the same as one from a coffee shop.
2. **Verify the user and the device on every request.** Not just once at login, but continuously, using all the signals available.
3. **Least privilege.** Each user and service gets access only to what it needs, for as long as it needs it. An accountant gets the finance app, not every server.
4. **Assume breach.** Design as if an attacker is already inside somewhere. Limit how far any single compromise can spread, and log everything so you can detect it.

A helpful analogy: the perimeter model is like an office building where your badge gets you through the front door and then every room is unlocked. Zero Trust is like a building where every room has its own badge reader, and the reader also checks that your badge has not been reported stolen.

## How NIST describes the pieces

NIST SP 800-207 splits a Zero Trust system into a decision side and an enforcement side.

- **Policy Engine (PE)**: the "brain" that decides whether a request should be allowed, based on policy and signals (user identity, device health, location, time, threat intelligence).
- **Policy Administrator (PA)**: carries out the decision, for example by issuing a short-lived credential or telling the gatekeeper to open a session.
- **Policy Enforcement Point (PEP)**: the gatekeeper that sits in front of the resource and actually allows, blocks, or ends the connection.

```text
  User + device                       Policy Engine  <-- identity provider,
       |                                   |              device inventory,
       | request                     Policy Administrator  threat signals
       v                                   |
  [ Policy Enforcement Point ] <-----------+  "allow" / "deny"
       |
       | (only if allowed)
       v
  Application / resource
```

## Building blocks

### Strong identity, SSO, and MFA

Everything starts with knowing who the user is. **SSO** (Single Sign-On) means one central **identity provider** handles logins for all applications, so policy and logging live in one place. **MFA** (multi-factor authentication) requires a second proof beyond a password. Phishing resistant MFA, such as hardware security keys or passkeys, is strongly preferred because codes sent by text message or typed from an app can be tricked out of users.

### Device posture

**Device posture** means the health and trustworthiness of the device making the request: is it a company managed laptop, is the disk encrypted, is the operating system up to date, is endpoint protection running? A valid user on an unknown or out of date device may get limited access or none.

### Identity-aware proxies

An **identity-aware proxy** is a [reverse proxy](../concepts/proxies.md) that sits in front of internal applications and checks identity and device posture before passing each request through. Users reach internal apps over the internet through the proxy, with no VPN needed. In NIST terms, the proxy is a Policy Enforcement Point.

### Microsegmentation

**Microsegmentation** splits the internal network into many small zones, down to individual applications or even individual workloads, with rules about which may talk to which. It directly attacks the soft middle problem: if the web server is compromised, it still cannot reach the HR database because nothing allows that path. See [Firewalls](firewalls.md) and [Cloud Network Security](cloud-network-security.md) for how such rules are written.

### ZTNA vs VPN

**ZTNA** (Zero Trust Network Access) is the industry name for products that give remote users access to specific applications based on identity and device checks.

| | Traditional VPN | ZTNA |
|---|---|---|
| What you get access to | Often a whole network segment | Specific applications only |
| When trust is checked | Mostly at connection time | Per session or per request |
| Exposure on the internet | VPN gateway accepts connections from anyone | Applications are usually hidden behind the broker |
| If credentials are stolen | Attacker may reach much of the network | Attacker reaches only what that user could, and device checks may still fail |

VPNs are not obsolete. They remain useful for site-to-site links and for protocols that do not fit well behind a proxy. ZTNA is a different way to handle user access to applications.

## Common misconceptions

- **"Zero Trust is a product you can buy."** It is an approach and a set of principles. Products (identity providers, ZTNA services, proxies) can help implement it, but no single purchase makes an organization Zero Trust.
- **"Zero Trust means no network security."** Firewalls, segmentation, and encryption still matter. The change is that they are no longer the only thing deciding trust.
- **"Zero Trust means we trust nobody, so nothing works."** It means trust is earned per request from evidence, not granted by location. Well designed systems are often smoother for users, since the same login works from anywhere.
- **"It is all or nothing."** Almost every organization adopts it gradually.

## A beginner friendly migration path

1. **Inventory.** List your users, devices, and applications. You cannot protect what you do not know about.
2. **Centralize identity.** Put applications behind one identity provider with SSO, and turn on MFA everywhere, starting with administrators and remote access.
3. **Track device health.** Enroll company devices in management, and start collecting posture signals.
4. **Put one application behind an identity-aware proxy.** Pick a low risk internal web app, require identity and device checks, and learn from it.
5. **Expand application by application,** moving remote users from VPN to per-application access where it fits.
6. **Segment the internal network.** Start by isolating the most sensitive systems, then tighten rules over time.
7. **Log and review.** Feed access decisions into monitoring so unusual behavior stands out.

## What tends to go wrong here

- **Buying a tool and declaring victory** while the internal network stays flat.
- **Weak MFA** (SMS codes, push notifications users approve without thinking) undermines the identity foundation.
- **Exceptions that never expire,** such as a service account with broad access "just for now".
- **Ignoring service-to-service traffic.** Zero Trust applies to machines talking to machines, not just people.

## Simple rule

Do not trust a request because of where it comes from. Check who is asking, from what device, and whether they need that specific resource, every time, and design so that one compromised account or machine cannot reach everything.

## Related topics

- [VPNs](vpns.md)
- [Firewalls](firewalls.md)
- [Proxies](../concepts/proxies.md)
- [Cloud Network Security](cloud-network-security.md)
- [How Attackers See the Network](attacker-models.md)
- [IDS, IPS, and Application Firewalls](ids-ips-and-waf.md)
