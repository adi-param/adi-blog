---
title: 'VPNs'
description: >-
  What a VPN actually does, how tunneling works, the main VPN protocols
  (IPsec, WireGuard, OpenVPN), and what a VPN does and does not protect.
topic: Networking
group: Network security
order: 111
slug: vpns
date: '2026-12-04'
---

# VPNs

Most web traffic today is protected by TLS (the "S" in HTTPS), which encrypts the conversation between your browser and a website. But plenty of traffic is not a single neat TLS connection: an old file share inside an office, a printer, a database that speaks its own protocol, or every app on a laptop at once. When that traffic has to cross a network you do not trust, such as hotel Wi-Fi or the public internet, you need a different kind of protection.

A **VPN** (Virtual Private Network) solves this by building an encrypted "pipe" between two points and sending traffic through it. Everything inside the pipe is hidden from the networks in between, even if the traffic itself was never encrypted. This page explains how that pipe works, the main protocols used to build it, and what a VPN can and cannot do for you.

If you want to compare VPNs with proxies, see the FAQ in [Proxies](../concepts/proxies.md), which already covers that difference. This page does not repeat it.

## Tunneling, explained simply

The core idea behind every VPN is **tunneling**: putting one packet inside another packet. Imagine writing a letter, sealing it in an envelope, and then putting that envelope inside a second, locked envelope addressed to a trusted friend. The post office only sees the outer envelope. Your friend opens it, takes out the inner envelope, and posts it onward to the real recipient.

In networking terms, your computer takes an ordinary IP packet (see [the Network layer](../concepts/network-layer.md)), encrypts it, and wraps it in a new packet addressed to the **VPN gateway** (the server at the other end of the tunnel). This wrapping is called **encapsulation**.

```text
  Original packet:
  [ IP: laptop -> 10.0.5.20 | TCP | data ]

  After VPN encapsulation:
  [ IP: laptop -> vpn.example.com | VPN header | ##### encrypted original packet ##### ]

  Laptop ===== encrypted tunnel over the internet ===== VPN gateway --> 10.0.5.20
                (Wi-Fi, ISP, routers see only           (unwraps and
                 the outer header)                       forwards)
```

Anyone watching the path between your laptop and the gateway can see that you are talking to the VPN gateway, how much data you send, and when. They cannot see what is inside or where it is ultimately going.

## Two main uses: remote access and site-to-site

| Type | Who connects | Typical example |
|---|---|---|
| **Remote access VPN** | One device to a network | An employee's laptop at home connecting to the company network |
| **Site-to-site VPN** | One whole network to another network | A branch office router linked permanently to headquarters, or an office linked to a cloud network |

With **remote access**, software on your device (the **VPN client**) builds the tunnel. With **site-to-site**, two routers or firewalls build the tunnel, and the computers behind them do not need to know it exists. They just send traffic, and the routers quietly tunnel it.

## IPsec

**IPsec** (Internet Protocol Security) is a family of standards that adds encryption and authentication directly at Layer 3, the [network layer](../concepts/network-layer.md). It is the most common choice for site-to-site VPNs between routers and firewalls, and it is built into most operating systems.

IPsec has two main parts:

- **IKEv2** (Internet Key Exchange version 2, RFC 7296) is the setup conversation. The two sides prove who they are (using certificates or a shared secret) and agree on fresh encryption keys. Think of it as the handshake before the real work.
- **ESP** (Encapsulating Security Payload, RFC 4303) is what actually protects the packets: it encrypts the contents and adds a check so tampering is detected.

ESP can run in two modes:

- **Tunnel mode** encrypts the entire original packet, including its IP header, and wraps it in a new outer header. This is the "letter inside a locked envelope" picture above, and it is what site-to-site VPNs use.
- **Transport mode** keeps the original IP header and only encrypts the payload behind it. It is used when two hosts want to protect traffic directly between themselves, without a gateway in the middle.

```text
  Tunnel mode:     [ new IP hdr | ESP | ##### orig IP hdr | TCP | data ##### ]
  Transport mode:  [ orig IP hdr | ESP | ##### TCP | data ##### ]
```

IPsec is powerful and widely supported, but it has a reputation for being complicated to configure, with many options that both sides must agree on.

## WireGuard

**WireGuard** is a much newer VPN protocol designed around simplicity. Its code base is small (a few thousand lines, compared to hundreds of thousands for some older VPN software), which makes it far easier to review for bugs. It was merged into the Linux kernel in version 5.6 (2020) and is available on all major platforms.

Instead of letting each side negotiate from a long menu of algorithms, WireGuard picks one modern set and uses it every time:

- **Curve25519** for key exchange (how two sides agree on a secret key over an open network).
- **ChaCha20-Poly1305** for encrypting and authenticating the data.
- The **Noise protocol framework** for the overall handshake design.

Each device has a key pair, much like SSH keys, and you configure which public keys are allowed to connect. Having no algorithm negotiation means there is nothing to downgrade: an attacker cannot trick the two sides into choosing a weaker option. The tradeoff is that if one of those algorithms were ever broken, the whole protocol would need a new version rather than a configuration change.

## TLS and DTLS based VPNs

Some VPNs build their tunnel using **TLS** (Transport Layer Security), the same protocol that protects HTTPS, or its UDP cousin **DTLS** (Datagram TLS). See [PKI and TLS](../../cryptography/pki-and-tls/README.md) for how TLS works.

- **OpenVPN** is a widely used open source VPN that uses TLS for its handshake and key exchange.
- **Cisco AnyConnect**, now renamed **Cisco Secure Client**, is a common corporate remote access client that uses TLS and DTLS.

A big practical advantage is that these VPNs can run over TCP port 443, the same port as ordinary HTTPS. Restrictive networks that block other VPN protocols usually allow port 443, so these tunnels tend to "just work" in hotels and airports.

## PPTP, and why it is broken

**PPTP** (Point-to-Point Tunneling Protocol) is an old VPN protocol from the 1990s that you may still see listed in router menus. Do not use it. Its usual login method (MS-CHAPv2) was shown to be breakable in a way that recovers the key from captured traffic regardless of password strength (demonstrated publicly in 2012), and its encryption has other long known weaknesses. Microsoft itself advises against it. Use WireGuard, IKEv2/IPsec, or a TLS based VPN instead.

## Split tunneling vs full tunnel

Once a VPN is up, the device must decide which traffic goes into the tunnel.

- **Full tunnel**: all traffic goes through the VPN, including your web browsing. The organization can inspect and filter everything, and nothing leaks onto the local network, but everything is slower because it takes a detour through the gateway.
- **Split tunnel**: only traffic for certain destinations (for example, the company's internal addresses) goes through the VPN. Everything else, like video calls or streaming, goes directly to the internet.

```text
  Full tunnel:    laptop ==VPN==> gateway --> internal apps
                                      \----> internet

  Split tunnel:   laptop ==VPN==> gateway --> internal apps
                  laptop ----------------------> internet (direct)
```

Split tunneling reduces load and latency. The tradeoff is that internet traffic outside the tunnel does not get the organization's protections, and DNS lookups (see [Encrypted DNS](encrypted-dns.md)) can accidentally go to the local network instead of the company's resolver if not configured carefully.

## What a consumer VPN does and does not protect

Commercial VPN apps sold to individuals are remote access VPNs where the "network" on the far side is just the provider's servers, which then forward your traffic to the internet.

**What it does:**

- Hides your traffic contents and destinations from the local network (coffee shop Wi-Fi, your ISP).
- Makes websites see the VPN server's IP address instead of yours.
- Can help reach content restricted by location.

**What it does not do:**

- **It does not remove trust; it moves it.** Your ISP can no longer see where you go, but the VPN provider now can. You are trusting the provider's logging policy and security instead.
- **It does not make you anonymous.** Logins, browser cookies, and browser fingerprinting still identify you to websites. See [Privacy and Anonymity](privacy-and-anonymity.md) for tools designed for stronger anonymity.
- **It does not add protection on top of HTTPS to the website itself.** Once traffic leaves the VPN server, it travels the normal internet path.
- **It does not stop malware or phishing.**

## VPN appliances as a frequent attack target

A corporate VPN gateway sits on the internet edge, accepts connections from anyone, and, once you are through it, often grants access to the internal network. That makes it one of the most valuable targets for attackers, and in recent years VPN and remote access appliances have been among the most exploited products. Some verified examples:

- **Ivanti Connect Secure (2024)**: two flaws chained together (an authentication bypass, CVE-2023-46805, and a command injection, CVE-2024-21887) were exploited widely. The US Cybersecurity and Infrastructure Security Agency (CISA) issued [Emergency Directive 24-01](https://www.cisa.gov/news-events/directives/ed-24-01-mitigate-ivanti-connect-secure-and-ivanti-policy-secure-vulnerabilities) in January 2024 and later required federal agencies to temporarily disconnect the devices.
- **Fortinet FortiOS SSL VPN (2024)**: CVE-2024-21762, a memory bug in the SSL VPN service that let an unauthenticated attacker run code, was exploited in the wild and added to CISA's Known Exploited Vulnerabilities list in February 2024.
- **Citrix NetScaler, "Citrix Bleed" (2023)**: CVE-2023-4966 leaked session tokens from memory, letting attackers take over already logged in sessions and skip passwords and MFA (multi-factor authentication). CISA's [advisory AA23-325A](https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-325a) describes ransomware groups using it.

The defensive lessons: patch VPN appliances urgently, keep their management interfaces off the internet, watch their logs, and assume that a patched device might already have been compromised before the patch. This risk is one of the reasons many organizations are moving toward [Zero Trust](zero-trust.md) access.

## What tends to go wrong here

- **Leaving the gateway unpatched.** Edge devices are targeted within days of a flaw becoming public.
- **"Once on the VPN, you can reach everything."** A flat internal network means one stolen VPN login exposes all of it. Combine VPNs with [firewalls](firewalls.md) and least privilege.
- **Shared or weak credentials** without MFA.
- **DNS leaks** in split tunnel setups, where lookups go outside the tunnel.
- **Using outdated protocols** like PPTP because a device offers them.

## Simple rule

A VPN wraps your traffic in an encrypted tunnel to a gateway, protecting it from the networks in between, but not from the gateway's owner. Choose a modern protocol (WireGuard, IKEv2/IPsec, or a TLS based VPN), patch the gateway quickly, and do not treat "connected to the VPN" as proof that someone should be trusted with everything.

## Related topics

- [Proxies](../concepts/proxies.md)
- [The Network Layer](../concepts/network-layer.md)
- [PKI and TLS](../../cryptography/pki-and-tls/README.md)
- [Zero Trust](zero-trust.md)
- [Firewalls](firewalls.md)
- [Wi-Fi Security](wifi-security.md)
- [Privacy and Anonymity](privacy-and-anonymity.md)
- [Encrypted DNS: DoT and DoH](encrypted-dns.md)
