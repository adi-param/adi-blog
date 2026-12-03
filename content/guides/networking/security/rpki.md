---
title: 'RPKI and Route Origin Validation'
description: >-
  How networks use signed records to prove which autonomous system may announce
  which block of IP addresses, what that stops, what it does not, and how to
  check your own addresses.
topic: Networking
group: Network security
order: 103
slug: rpki
date: '2026-12-04'
---

# RPKI and Route Origin Validation

In [IP Spoofing and BGP Hijacking](ip-spoofing-and-bgp-hijacking.md) we saw that BGP, the protocol networks use to tell each other where addresses live, believes whatever it is told. Any network can claim "send traffic for this block of addresses to me", and others will often accept it.

**RPKI** (Resource Public Key Infrastructure) is the main fix for the most common version of that problem. It lets the real holder of a block of addresses publish a signed statement saying which network is allowed to announce it. Routers can then check announcements against those statements and throw away the ones that do not match. That checking step is called **Route Origin Validation (ROV)**.

## The problem RPKI solves

Recall a few terms from the previous page:

- An **autonomous system (AS)** is one organization's network, identified by an **ASN** (Autonomous System Number).
- A **prefix** is a block of IP addresses, like `192.0.2.0/24`.
- An **origin AS** is the AS that first announces a prefix into BGP, the network saying "this block lives here". It is the last number in the AS path.

In a typical hijack, the wrong AS appears as the origin. Before RPKI, a router had no reliable, automatic way to know which origin was correct. RPKI provides that answer.

## How RPKI works

RPKI is a **public key infrastructure**, the same general idea that makes HTTPS certificates work (see [PKI and TLS](../../cryptography/pki-and-tls/README.md)). A chain of signed certificates proves who holds what.

The chain starts with the five **Regional Internet Registries (RIRs)**, the organizations that hand out IP addresses and ASNs for each part of the world: AFRINIC (Africa), APNIC (Asia Pacific), ARIN (North America), LACNIC (Latin America and the Caribbean), and RIPE NCC (Europe, the Middle East, and parts of Central Asia).

```text
  RIR (for example RIPE NCC)          <- trust anchor
     |
     | signs a resource certificate:
     | "this holder has 192.0.2.0/22"
     v
  Address holder (your organization)
     |
     | signs a ROA:
     | "AS 64500 may originate 192.0.2.0/22, max length /24"
     v
  Published in an RPKI repository
     |
     | downloaded and checked by
     v
  Validator software at each network  ->  list of valid (prefix, origin) pairs
     |
     v
  Routers apply that list to BGP announcements
```

1. The RIR issues a **resource certificate** to each organization, which cryptographically states the address blocks and ASNs it holds. Because RIRs are the top of the chain, they are called **trust anchors**.
2. The holder uses that certificate to sign a **ROA** (Route Origin Authorization). A ROA is a small signed object that says "AS X is allowed to originate this prefix, up to this maximum length."
3. ROAs are published in public repositories.
4. Each network runs a **relying party** (also called a validator), software such as Routinator, rpki-client, or FORT, that downloads all the repositories, checks every signature, and produces a simple list of allowed (prefix, max length, origin AS) entries.
5. The validator hands that list to the network's routers, typically using the RPKI-to-Router protocol, and the routers check each BGP announcement as it arrives.

The cryptography all happens in the validator, not in the BGP messages. BGP itself is unchanged, which is a big reason RPKI could actually be deployed.

## The three validation states

When a router checks an announcement against the list, the result is one of three states, defined in [RFC 6811](https://www.rfc-editor.org/rfc/rfc6811):

| State | Meaning | Typical action |
|---|---|---|
| **Valid** | A ROA covers this prefix, the origin AS matches, and the length is within the max length | Accept |
| **Invalid** | A ROA covers this prefix, but the origin AS is wrong or the prefix is more specific than allowed | Drop (this is what ROV is for) |
| **Not found** | No ROA covers this prefix at all | Accept, because most of the internet would vanish otherwise |

An example, given a ROA saying `AS 64500 may originate 192.0.2.0/22, max length /23`:

```text
  Announcement                    Result
  192.0.2.0/22   origin 64500     Valid
  192.0.2.0/23   origin 64500     Valid       (/23 within max length)
  192.0.2.0/24   origin 64500     Invalid     (/24 longer than max length /23)
  192.0.2.0/22   origin 64666     Invalid     (wrong origin)
  198.51.100.0/24 origin 64666    Not found   (no ROA covers it)
```

"Not found" is why coverage matters. A prefix with no ROA gets no protection, because routers cannot drop routes that nobody has made a claim about.

## Max length, and why to keep it tight

The **max length** field says how specific an announcement may be and still count as valid. Setting it generously (for example a `/22` with max length `/24`) seems convenient, because it lets you announce smaller pieces later without editing the ROA.

The risk is a **forged origin sub-prefix hijack**. If you only actually announce the `/22`, but your ROA allows anything down to `/24`, an attacker can announce a `/24` with your ASN faked as the origin. It will show as **Valid**, and longest prefix match means routers prefer it. [RFC 9319](https://www.rfc-editor.org/rfc/rfc9319) therefore recommends avoiding max length (or setting it equal to the prefix length) unless you really announce all those smaller pieces, and creating ROAs that match exactly what you announce.

## What ROV prevents, and what it does not

ROV is good at one specific thing: **stopping announcements that come from the wrong origin AS.** That covers the most common kind of mistake and many simple hijacks. A Pakistan Telecom style event (a different AS announcing someone else's prefix) is exactly what it would catch, at any network doing ROV.

It does **not** cover:

- **Forged origin.** An attacker can put the victim's ASN at the end of the AS path, so the origin looks correct. ROV only checks the origin, not whether that path is real. The route is Valid, even though it is a lie. In practice this route is one hop longer than the real one, so it wins less often, but it can still attract traffic.
- **Path manipulation in general.** Any lie in the middle of the AS path is invisible to ROV.
- **Route leaks.** In a leak, the origin is genuine. The problem is that the route was passed to the wrong neighbors. The 2019 Verizon leak described in [the previous page](ip-spoofing-and-bgp-hijacking.md) involved correct origins and would not have been stopped by ROV alone (though Cloudflare noted that RPKI would have helped in that case, because the leaked routes were more specific than its ROAs allowed).
- **Prefixes with no ROA.** These are "Not found" and accepted.
- **Networks that do not drop invalids.** Publishing ROAs protects you only on paths through networks that enforce ROV.
- **IP spoofing.** RPKI is about routes, not about the source address on individual packets.

## Next steps: ASPA and BGPsec

Two technologies aim to close the path-level gaps.

**ASPA** (Autonomous System Provider Authorization) lets each AS publish a signed list of its upstream providers in RPKI. A router can then check whether an AS path makes sense: if a path claims a route went "up" through a network that is not listed as a provider, something is wrong. That catches many route leaks and many forged-path tricks, while still keeping cryptography out of the BGP messages. As of early December 2026, the ASPA specifications are still IETF Internet-Drafts, not published RFCs; the path verification draft is in IESG (Internet Engineering Steering Group) evaluation, the last review step before publication. Some RIRs (including RIPE NCC and ARIN) already let members publish ASPA objects, and router and validator software has begun supporting it. [Hurricane Electric's RPKI and ASPA report](https://bgp.he.net/report/rpki_and_aspa) showed roughly 4.5% of routed ASNs covered by ASPA records in December 2026, so this is early.

**BGPsec** ([RFC 8205](https://www.rfc-editor.org/rfc/rfc8205), 2017) goes further: every AS cryptographically signs each BGP update as it passes it on, so the whole path is provably real. It is the strongest design, but it requires every router on the path to support it, adds significant processing cost, and does not work incrementally very well. It is a published standard but has seen essentially no real-world deployment. ASPA is widely viewed as the more practical next step.

## How far adoption has come

Coverage has grown quickly in recent years. Two separate measurements give a sense of scale:

- [Hurricane Electric's report](https://bgp.he.net/report/rpki_and_aspa), on 2 December 2026, showed about **69% of routed IPv4 prefixes** and about **73% of routed IPv6 prefixes** covered by ROAs.
- [IPinfo's analysis](https://ipinfo.io/blog/rpki-protects-70-internet-routes), using a 28 September 2026 snapshot, found about **70% of routed prefixes** RPKI valid, and about **65% of routed IPv4 address space** inside RPKI valid routes, up from roughly 53% a year earlier.

Different measurement methods give slightly different numbers, so treat these as approximate. The [NIST RPKI Monitor](https://rpki-monitor.antd.nist.gov/) tracks the same question over time.

On the enforcement side, most large transit providers and major cloud and content networks now drop Invalid routes. Cloudflare's [Is BGP Safe Yet?](https://isbgpsafeyet.com/) site lists which providers filter and lets you test whether your own internet connection drops invalid routes.

## How to check your own prefixes

If you or your employer hold IP address space, a short checklist:

1. **Know what you announce.** List every prefix and the ASN that originates it. Include smaller pieces you announce for specific services.
2. **Look up current status.** Public tools show whether each prefix has a ROA and what state it is in:
   - [RIPEstat](https://stat.ripe.net/) has an RPKI validation view for any prefix and ASN.
   - [Hurricane Electric's BGP Toolkit](https://bgp.he.net/) shows each prefix's RPKI status.
   - Cloudflare's [RPKI portal](https://rpki.cloudflare.com/) lets you browse the global set of validated ROAs.
3. **Check from the command line** with your own validator. For example, Routinator (a free validator from NLnet Labs) can check a single prefix and origin pair and print whether it is valid, invalid, or not found:

```text
$ routinator validate --asn AS64500 --prefix 192.0.2.0/24
```

4. **Create ROAs in your RIR's portal.** Most RIRs offer a "hosted" mode where they hold the keys and you just fill in a form. Make ROAs match what you actually announce, with max length equal to the prefix length unless you need otherwise.
5. **Create ROAs before announcing anything new**, including when moving to a new provider or adding a DDoS protection service that announces your prefixes. A ROA that lists the old origin will make the new announcement Invalid.
6. **Monitor.** Set up alerts (many RIRs and third parties offer them) for when your prefixes appear Invalid or from an unexpected origin.

If you are a network operator and not just an address holder, the other half is to **run a validator and drop Invalid routes** on your BGP sessions.

## What tends to go wrong here

- **Forgetting a ROA when changing providers or adding a DDoS service**, which turns your own legitimate route Invalid and makes you unreachable on networks that enforce ROV.
- **Loose max length**, which quietly enables forged origin sub-prefix hijacks.
- **Publishing ROAs but assuming you are fully protected.** ROAs only help where others enforce ROV, and they do nothing for path manipulation or leaks.
- **Validator outages.** If a validator cannot fetch fresh data, routers may fall back to treating everything as Not found. Run more than one validator.
- **Treating RPKI as a replacement for prefix filtering.** The two work together: filters catch leaks and unexpected prefixes, RPKI catches wrong origins.

## Simple rule

RPKI lets address holders sign "this AS may announce this prefix", and ROV lets routers drop announcements that contradict those signatures. Publish exact ROAs for everything you announce, drop Invalid routes if you run a network, and remember that ROV checks the origin only, not the path.

## Related topics

- Background: [IP Spoofing and BGP Hijacking](ip-spoofing-and-bgp-hijacking.md)
- How certificate chains work: [PKI and TLS](../../cryptography/pki-and-tls/README.md)
- Cryptography basics: [Cryptography overview](../../cryptography/overview/README.md)
- Routing and prefixes: [The Network Layer (Layer 3)](../concepts/network-layer.md)
- Why hijacks often target DNS: [DNS Attacks and Defenses](dns-attacks.md)
