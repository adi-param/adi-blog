---
title: 'Internet Censorship and Circumvention'
description: >-
  How governments and networks block content, from DNS tampering to full
  shutdowns, how researchers measure it, and how circumvention tools work.
topic: Networking
group: Network security
order: 117
slug: censorship-and-circumvention
date: '2026-12-04'
---

# Internet Censorship and Circumvention

**Internet censorship** means deliberately stopping people from reaching certain information or services online. It is most often done by governments, usually by ordering internet service providers (ISPs) to block things, but schools, companies, and network operators filter traffic too. **Circumvention** means getting around that blocking.

Censorship is a networking problem as much as a political one. A censor sits somewhere on the path between users and the rest of the internet, and every technique below uses something the network exposes: IP addresses at [Layer 3](../concepts/network-layer.md), ports and connection state at [Layer 4](../concepts/transport-layer.md), and names or content at [Layer 7](../concepts/application-layer.md). Circumvention tools work by hiding or disguising exactly those things.

This page describes the techniques factually. Whether a particular block is justified is outside its scope. Be aware that **the legal risk of using circumvention tools varies a great deal by country**: in some places it is entirely legal, in others it can lead to fines or worse. Check local law before relying on anything here.

## Where censors sit

Most national censorship happens at a few **chokepoints**: the small number of links and ISPs that connect a country to the rest of the world. Equipment there can inspect and interfere with traffic passing through.

```text
  user --> local ISP --> national gateway (censor's equipment) --> rest of internet
                              |
                              +-- inspect, drop, inject fake replies, slow down
```

## Censorship techniques

**IP blocking.** The censor drops every packet going to a list of IP addresses. It is cheap and blunt. Because one IP address can host thousands of websites (for example, behind a large CDN, a content delivery network), blocking one address often blocks many unrelated sites too. That side effect is called **collateral damage**.

**DNS tampering.** When you look up a name, the censor's DNS server (or equipment watching DNS traffic) answers with a fake address, an error, or nothing. Sending lookups into a dead end is often called **DNS blackholing**. Some censors go further and **inject** forged answers that race the real one back to the user. See [DNS Attacks and Defenses](dns-attacks.md).

**Keyword filtering with DPI.** **DPI** (deep packet inspection) means looking inside packets at the actual content, not just the addresses. For unencrypted traffic, a censor can scan HTTP requests for forbidden words or URLs and block matching connections. HTTPS made this much less effective, which pushed censors toward the next technique.

**SNI filtering.** Even with HTTPS, the browser names the website in the first message of the TLS handshake, in a field called **SNI** (Server Name Indication). A censor can read that name and block the connection, without needing to block the whole IP address. This is one of the most common methods today.

**Forged RST injection.** Instead of dropping packets, the censor sends a fake TCP **RST** (reset) packet to one or both sides, pretending to be the other end. The connection is torn down and it looks like a network error. See [TCP Attacks](tcp-attacks.md) for how resets work.

**Throttling.** Rather than blocking a service outright, the censor slows it down until it is barely usable. In March 2021, Russia's regulator Roskomnadzor publicly announced it was slowing down Twitter across the country.

**Full shutdowns.** The bluntest tool: cutting internet access for a region or a whole country. The digital rights group Access Now counted at least 313 shutdowns across 52 countries in 2025, the highest yearly total in its records. One example: from 29 September to 1 October 2025, Afghanistan had a nationwide blackout of roughly 48 hours. Measurement group NetBlocks reported national connectivity falling to around 1% of normal levels.

| Technique | Network layer | How it looks to the user |
| --- | --- | --- |
| IP blocking | Layer 3 | Connection times out |
| DNS tampering | Layer 7 (DNS) | "Site not found" or wrong site |
| RST injection | Layer 4 | "Connection reset" |
| SNI filtering | Layer 7 (TLS handshake) | Connection fails or resets |
| Keyword filtering | Layer 7 (content) | Page fails partway |
| Throttling | Any | Extremely slow |
| Shutdown | Everything | No internet at all |

## Case study: the Great Firewall of China

The **Great Firewall** (GFW) is the informal name for China's national filtering system, and it is the most studied censorship system in the world. Researchers have documented that it combines nearly every technique above:

- **DNS injection** of forged answers for blocked names.
- **IP blocking** of many foreign services.
- **SNI and keyword filtering** with forged RST packets to tear connections down.
- **Active probing.** When the GFW sees traffic that looks like it might be a hidden proxy, it connects to that server itself, pretending to be a client, to confirm and then block it. This is how many early Tor bridges were discovered.
- **Blocking newer privacy features.** Researchers found that in mid-2020 the GFW began blocking TLS connections that used **ESNI** (encrypted SNI, the predecessor to ECH). A [USENIX Security 2025 paper](https://www.usenix.org/conference/usenixsecurity25/presentation/zohaib) showed that from April 2024 the GFW was also decrypting the first packet of QUIC connections at scale to read the SNI (see [QUIC and HTTP/3 Security](quic-and-http3-security.md) for why that first packet is readable).

The system is not static, and it does not always behave predictably. On 20 August 2025, researchers at [GFW Report](https://gfw.report/blog/gfw_unconditional_rst_20250820/en) observed it injecting resets into every connection on TCP port 443 (the normal HTTPS port) for about 74 minutes, regardless of destination. The cause was never explained.

The GFW is also linked to the **Great Cannon**, a separate system that in 2015 injected malicious JavaScript into traffic heading to Chinese websites, turning visitors' browsers into a flood aimed at GitHub and GreatFire.org. That was an attack, not censorship, but it ran on similar in-path infrastructure.

## Measuring censorship

Censorship is often silent: users just see an error. Independent projects collect evidence so it can be documented and compared:

- **[OONI](https://ooni.org/)** (Open Observatory of Network Interference) provides a free app, OONI Probe, that volunteers run to test whether websites and apps are blocked from their network. Results are published openly. Running it may carry risk in some countries, and OONI says so.
- **[Censored Planet](https://censoredplanet.org/)**, from the University of Michigan, measures censorship remotely without volunteers, by sending carefully designed test traffic to servers inside many countries.
- Other groups, such as NetBlocks, IODA, and Cloudflare Radar, track connectivity and spot shutdowns.

## Circumvention techniques

**VPNs and proxies.** The simplest approach: send your traffic through a server outside the censored network (see [VPNs](vpns.md) and [Forward Proxy and Reverse Proxy](../concepts/proxies.md)). The censor only sees a connection to that server. The weakness is that the server's IP address can be found and blocked, and many VPN protocols have recognisable patterns that DPI can detect.

**Tor and bridges.** Tor (see [Privacy and Anonymity](privacy-and-anonymity.md)) publishes its list of relays, which makes them easy to block. **Bridges** are unlisted Tor entry points, handed out a few at a time so a censor cannot easily collect them all.

**Pluggable transports.** A bridge's traffic can still be recognised as Tor. **Pluggable transports** change what the traffic looks like on the wire:

- **obfs4** makes traffic look like random bytes with no recognisable pattern, and refuses to respond to probes from anyone who does not know a secret, which resists active probing.
- **Snowflake** routes traffic through short-lived proxies run by volunteers in their web browsers, using **WebRTC** (the protocol used for video calls). Because proxies come and go constantly, there is no fixed list of addresses to block.
- **meek** hides Tor traffic inside ordinary looking HTTPS requests to a large cloud service, using domain fronting (below). The Tor Project has been moving users toward newer options as cloud providers removed support.

**Domain fronting.** This uses the fact that large CDNs host thousands of sites behind the same addresses. The visible part of the connection (DNS and SNI) names an allowed, popular site, while the encrypted HTTP request inside asks for a different, blocked one. The CDN routes by the inner name.

```text
  visible to censor:   SNI = allowed-popular-site.example     (looks harmless)
  inside encryption:   Host: blocked-service.example          (what the CDN serves)
```

To block it, a censor would have to block the whole CDN, causing huge collateral damage. In April 2018, Google and Amazon changed their platforms to stop domain fronting, citing it as an unsupported use and a source of abuse. Microsoft Azure later did the same. Many tools that relied on it had to change approach.

**Decoy routing (refraction networking).** Instead of a server outside the country, the help lives inside friendly ISPs in the middle of the internet. The user makes what looks like a normal HTTPS connection to an ordinary, unblocked **decoy** website. A cooperating router on the path recognises a hidden cryptographic signal in that connection and quietly redirects it to the real destination. Research systems in this family include **Telex** (2011), **TapDance** (2014), and **Conjure** (2019). TapDance was deployed at real ISPs and, by 2019, was offered as a transport to users of the circumvention app Psiphon. Conjure has since had smaller real-world deployments.

```text
  user ---- "HTTPS to decoy.example" ----> [friendly ISP router] ---X--> decoy.example
                                                  |
                                                  +--> blocked destination
```

To block it, the censor would have to block every website whose traffic passes through participating ISPs.

**ECH.** Encrypted Client Hello (standardised as RFC 9849 in 2026) encrypts the SNI, removing the main signal SNI filtering relies on (see [Privacy and Anonymity](privacy-and-anonymity.md)). Its strength comes from many sites sharing the same outer name. Censors can still block ECH as a whole: Russia began doing so for Cloudflare's ECH traffic in November 2024, and China blocked its predecessor ESNI in 2020.

## The cat-and-mouse dynamic

Every circumvention technique eventually draws a response, and every new censorship method prompts a new workaround:

```text
  censor blocks IPs        --> users move to proxies and VPNs
  censor detects VPN/Tor   --> users adopt obfuscation (obfs4)
  censor probes servers    --> transports require a secret before replying
  censor blocks proxy IPs  --> Snowflake rotates through volunteer browsers
  censor reads SNI         --> domain fronting, then ECH
  censor blocks ECH        --> research into refraction and new transports
```

The main lever circumvention has is **collateral damage**: making the forbidden traffic look so much like important, allowed traffic that blocking it would also break things the censor wants to keep. The censor's levers are blunter tools, such as blocking whole providers, whitelisting only approved services, or shutting the network down entirely, each of which carries economic and social costs.

## What tends to go wrong here

- **Assuming HTTPS defeats censorship.** SNI, DNS, and IP addresses still reveal the destination.
- **Using a single, well known VPN.** Popular VPN servers and protocols are often the first things blocked.
- **Ignoring legal risk.** Circumvention and even measurement can carry legal penalties in some countries.
- **Confusing a censorship tool with an anonymity tool.** A proxy can bypass a block while still letting its operator see everything you do.
- **Treating a working tool as permanent.** Techniques that work today may be detected tomorrow.

## Simple rule

Censors block what they can see: addresses, names, and patterns. Circumvention works by hiding those, or by making blocked traffic look like traffic the censor cannot afford to block. It is an ongoing contest, and the personal legal risk depends on where you are.

## Related topics

- How names get tampered with: [DNS Attacks and Defenses](dns-attacks.md)
- How resets get forged: [TCP Attacks](tcp-attacks.md)
- Encrypting lookups: [Encrypted DNS: DoT and DoH](encrypted-dns.md)
- Tunnels: [VPNs](vpns.md)
- Tor, ECH, and what leaks: [Privacy and Anonymity](privacy-and-anonymity.md)
- QUIC's readable first packet: [QUIC and HTTP/3 Security](quic-and-http3-security.md)
