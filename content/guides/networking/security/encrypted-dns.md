---
title: 'Encrypted DNS: DoT and DoH'
description: >-
  Why ordinary DNS lookups can be read and altered by anyone on the path, and
  how DNS over TLS, DNS over HTTPS, and DNS over QUIC wrap them in encryption.
topic: Networking
group: Network security
order: 106
slug: encrypted-dns
date: '2026-12-04'
---

# Encrypted DNS: DoT and DoH

Every time you visit a website, your device first asks a DNS resolver which IP address the name belongs to (the [Application layer page](../concepts/application-layer.md) covers the basics). For most of the Internet's history, that question and its answer have travelled as plain, unencrypted text. Anyone who can see your traffic can read the list of names you look up, and anyone positioned in the middle can change the answers.

**Encrypted DNS** wraps those lookups inside an encrypted connection to the resolver. This page explains the main ways to do that, how they differ from DNSSEC, where they are switched on today, and what they still do not hide.

## Why plain DNS leaks

Classic DNS sends questions over UDP port 53 with no encryption. Think of it as writing every address you look up on a postcard: the mail carrier, the sorting office, and anyone else who handles it can read it.

Who can see your plain DNS traffic:

- Anyone on the same Wi-Fi network, especially on public or shared networks (see [ARP Spoofing and Local Network Attacks](arp-spoofing.md)).
- Your internet provider, and any network your traffic passes through.
- The resolver itself (encryption does not change this, as explained below).

What they can do with it:

- **Observe**: build a detailed record of which sites and services you use, and when.
- **Tamper**: an **on-path attacker** (someone sitting between you and the resolver who can read and modify traffic, see [How Attackers See the Network](attacker-models.md)) can rewrite answers to send you somewhere else. Some networks also rewrite answers on purpose, for example to show advertising pages for mistyped names or to block sites.

## The three main protocols

All three do the same basic thing: open an encrypted, authenticated connection to the resolver and send normal DNS messages inside it. The encryption is TLS, the same technology behind HTTPS (see [PKI and TLS](../../cryptography/pki-and-tls/README.md)), so your device can check the resolver's certificate and know it is talking to the real resolver.

```text
  Plain DNS:
  Device ---- "where is bank.example?" (readable) ----> Resolver

  Encrypted DNS:
  Device ==== TLS tunnel [ "where is bank.example?" ] ====> Resolver
              (onlookers see only that you talk to the resolver)
```

### DNS over TLS (DoT)

**DoT** (RFC 7858, 2016) sends DNS inside a TLS connection on its own dedicated port, **853**. Because the port is unique to DoT, a network can easily see that encrypted DNS is in use, and can easily block it. Some see that as a feature (network operators can manage it), others as a drawback (it is easy to censor).

### DNS over HTTPS (DoH)

**DoH** (RFC 8484, 2018) sends DNS questions as HTTPS requests on port **443**, the same port as ordinary secure web traffic. To an observer it looks much like any other HTTPS connection to that server. This makes DoH harder to single out and block, and lets browsers and apps use it directly without relying on the operating system.

### DNS over QUIC (DoQ)

**DoQ** (RFC 9250, 2022) uses **QUIC**, a newer transport protocol that runs over UDP and has encryption built in (see [QUIC and HTTP/3 Security](quic-and-http3-security.md)). It uses UDP port 853 by default. QUIC avoids some of the delays of setting up a TCP and TLS connection, so DoQ aims to be fast as well as private. Support is growing but is less widespread than DoT and DoH. A related option, DoH carried over HTTP/3, also runs on QUIC.

| | DoT | DoH | DoQ |
| --- | --- | --- | --- |
| Standard | RFC 7858 | RFC 8484 | RFC 9250 |
| Transport | TCP + TLS | HTTPS (TCP or QUIC) | QUIC (UDP) |
| Default port | 853 | 443 | 853 (UDP) |
| Easy for a network to spot | Yes, by port | Not easily | Yes, by port |
| Typical users | Operating systems, Android | Browsers, apps, Windows | Some resolvers and apps |

## DNSSEC vs encrypted DNS

People often mix these up, but they solve different problems and work well together.

| | DNSSEC | Encrypted DNS |
| --- | --- | --- |
| Protects | The **data**: proves records are genuine | The **channel**: hides and protects the conversation with your resolver |
| Hides what you look up | No | Yes, from onlookers on the path |
| Protects against a lying resolver | Yes, if you validate | No, you are trusting the resolver |
| Covers resolver to authoritative servers | Yes | Usually not (that leg is mostly still plain) |

A useful picture: DNSSEC is a tamper-evident seal on the letter, while encrypted DNS is an opaque envelope for the trip from your house to the post office. See [DNS Attacks and Defenses](dns-attacks.md) for how DNSSEC works.

An important consequence: encrypted DNS moves trust rather than removing it. Your internet provider can no longer read your lookups, but the resolver you send them to still can. Choosing a resolver is choosing who sees your DNS history, so its privacy policy matters.

## Where encrypted DNS is supported today

Support has spread quickly since 2020. Settings names change between versions, so treat these as a general guide.

- **Firefox** calls its feature **TRR** (Trusted Recursive Resolver). Mozilla began turning DoH on by default for US users in 2020, with Cloudflare as the default resolver, and later expanded to other countries such as Canada. Other partner resolvers are available in settings. In default mode it falls back to normal DNS if DoH fails.
- **Chrome** (and other Chromium-based browsers such as Edge) has a **secure DNS** setting. By default it uses an **automatic upgrade**: if your current resolver is a provider known to also offer DoH, Chrome switches to that same provider's DoH service, falling back to plain DNS if needed. You can also choose a specific provider. On managed (company) devices, administrators control this through policy.
- **Windows 11** supports DoH in the operating system. In network settings you can set a DNS server and choose an encryption option such as "Encrypted only" or "Encrypted preferred" for servers it knows support DoH.
- **Android** has had a **Private DNS** setting since Android 9 (2018). It uses DoT, and you can enter a provider's hostname. Newer versions can use DoH for some well known providers.
- **Apple** platforms (iOS 14, macOS 11 and later) support DoT and DoH through configuration profiles or apps that install encrypted DNS settings, rather than one global switch. Newer versions can also discover and upgrade to an encrypted version of the current resolver automatically when the resolver advertises one (a standard called **DDR**, Discovery of Designated Resolvers, RFC 9462).
- **Linux** varies by distribution. `systemd-resolved` supports DoT, and tools such as `stubby`, `unbound`, or `dnscrypt-proxy` add encrypted DNS.

## Enterprise and network concerns

Many organizations, schools, and families deliberately use DNS to enforce rules: blocking known malware sites, filtering adult content, or resolving internal company names that only exist on the corporate resolver. When a browser quietly sends DNS to an outside DoH resolver, it can **bypass** that filtering and break internal names.

This tension is real on both sides. Privacy advocates point out that encrypted DNS protects users from snooping and tampering on untrusted networks. Network operators point out that it can hide malware activity and undermine security tools they are responsible for.

The common ways this is handled:

- **Enterprise policies.** Browsers and operating systems let administrators turn DoH off, force a specific company resolver, or require encrypted DNS to the company resolver.
- **Firefox's canary domain.** Firefox checks the special name `use-application-dns.net` using the network's normal resolver. If the network's resolver answers that the name does not exist, Firefox treats that as a signal not to enable DoH by default. This applies only to users who got DoH as a default, not to users who turned it on themselves. Firefox also has other checks, such as for enterprise policies or parental controls.
- **Running your own encrypted resolver.** Organizations can offer DoT or DoH themselves, keeping both privacy on the wire and their filtering.
- **Blocking known DoH endpoints** at the firewall, which is possible but becomes a constant chase.

## What encrypted DNS still leaks

Encrypting DNS hides the lookup, but your device still has to connect to the site afterwards, and that connection reveals things:

- **The IP address** you connect to. Many sites share addresses behind large hosting or CDN (content delivery network) providers, which blurs this, but a dedicated address can still point straight to one site.
- **The SNI** (Server Name Indication), a field in the opening TLS message where your browser states which site it wants, historically sent in plain text. **ECH** (Encrypted Client Hello, RFC 9849, published 2026) encrypts that field. Major browsers and some large providers support ECH, but it only works when both your browser and the website's hosting support it.
- **Timing and traffic size patterns**, which can sometimes hint at what you are doing.
- **The resolver itself** sees all your lookups, as noted above.

Encrypted DNS is one useful layer, not anonymity. For hiding which sites you visit from your network, see [VPNs](vpns.md) and [Privacy and Anonymity](privacy-and-anonymity.md).

## How to check what you are using

Checking your own setup is a safe, normal thing to do:

- **Browser settings**: look for "Secure DNS" in Chrome or Edge, or "DNS over HTTPS" in Firefox's privacy settings.
- **Firefox internals**: open `about:networking#dns` to see whether lookups are using TRR.
- **Provider test pages**: many resolver operators offer a test page. For example, Cloudflare's `https://one.one.one.one/help/` reports whether your lookups reach it over DoH or DoT.
- **Linux with systemd-resolved**:

```text
$ resolvectl status
Global
       Protocols: +LLMNR +mDNS DNSOverTLS=opportunistic DNSSEC=no/unsupported
```

- **Watch your own traffic**: on your own machine, a packet capture filtered to port 53 shows whether plain DNS is still leaving it.

```text
$ sudo tcpdump -n -i any port 53
```

If you browse for a while and see a steady stream of plain queries, something on the system (an app, or the operating system itself) is still using unencrypted DNS.

## What tends to go wrong here

- Assuming the browser setting covers the whole device. Other apps may still use the operating system's plain DNS.
- Silent fallback: "automatic" or "opportunistic" modes drop back to plain DNS when encryption fails, which an attacker can sometimes trigger.
- Internal company names failing to resolve because a browser is sending lookups to an outside resolver.
- Forgetting that the chosen resolver now sees everything, and picking one without looking at who runs it.

## Simple rule

Plain DNS is a postcard anyone along the way can read or rewrite. Encrypted DNS puts it in an envelope addressed to a resolver you choose, and DNSSEC proves the contents are genuine. Neither one hides the sites you then connect to, so treat encrypted DNS as one layer of privacy, not the whole solution.

## Related topics

- [DNS Attacks and Defenses](dns-attacks.md)
- [The Application layer](../concepts/application-layer.md)
- [QUIC and HTTP/3 Security](quic-and-http3-security.md)
- [Privacy and Anonymity](privacy-and-anonymity.md)
- [Internet Censorship and Circumvention](censorship-and-circumvention.md)
- [VPNs](vpns.md)
- [PKI and TLS](../../cryptography/pki-and-tls/README.md)
