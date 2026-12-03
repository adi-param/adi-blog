---
title: 'IP Spoofing and BGP Hijacking'
description: >-
  How attackers fake the "from" address on packets, how whole blocks of internet
  addresses can be stolen through the routing system, and what networks do to
  stop both.
topic: Networking
group: Network security
order: 102
slug: ip-spoofing-and-bgp-hijacking
date: '2026-12-04'
---

# IP Spoofing and BGP Hijacking

Every packet on the internet carries a "from" address and a "to" address, as described in [the network layer](../concepts/network-layer.md). It is natural to assume the network checks those addresses. For the most part, it does not. The sender writes the "from" address itself, and routers mostly look only at the "to" address when deciding where a packet goes.

This page covers two problems that come from that trusting design. The first is **IP spoofing**: lying about where a single packet came from. The second is **BGP hijacking**: lying, on a much bigger scale, about where an entire block of addresses lives, so that traffic for someone else's network gets sent to you.

## Who sets the source address

When your computer builds a packet, it fills in the **source IP address** (the "from" field) and the **destination IP address** (the "to" field). Normally the operating system puts your real address in the source field. But nothing in the IP protocol forces it to. A program with enough privileges on the machine can write any source address it likes.

Think of it like the return address on a paper envelope. The post office delivers the letter based on the address on the front. Nobody checks whether the return address in the corner is really yours.

**IP spoofing** is the act of sending packets with a forged source address. Routers forward the packet toward its destination as usual, because they make their decision from the destination field.

## What spoofing can and cannot do

Spoofing has one big limitation: **replies go to the forged address, not to you.** If you send a packet pretending to be `203.0.113.5`, the answer goes to `203.0.113.5`. You never see it.

```text
  Attacker (real addr 198.51.100.9)
     |
     |  packet: from=203.0.113.5  to=192.0.2.10
     v
  Server 192.0.2.10
     |
     |  reply: from=192.0.2.10  to=203.0.113.5
     v
  Innocent host 203.0.113.5   (attacker never sees this reply)
```

That limitation shapes what spoofing is useful for.

**What spoofing enables:**

- **Reflection and amplification attacks.** In a **reflection attack**, the attacker sends requests to many servers while forging the victim's address as the source. The servers all "reply" to the victim, flooding it. If the reply is much bigger than the request, it is also an **amplification attack**: a small request produces a large response, so the attacker multiplies their own bandwidth. This works best with UDP (User Datagram Protocol) services, which answer a single packet without any handshake. Open DNS resolvers, NTP (Network Time Protocol) servers, and memcached servers have all been abused this way. See [Denial of Service](denial-of-service.md) for the details and record sizes.
- **Hiding the true origin of a flood.** If every packet carries a random source address, the victim cannot simply block "the attacker's address".
- **Blind attacks.** A **blind attack** is one where the attacker never sees any responses but can still cause harm by guessing what the other side expects. Older attacks on TCP (Transmission Control Protocol) connections and on DNS (Domain Name System) caches worked this way. See [TCP Attacks](tcp-attacks.md) and [DNS Attacks and Defenses](dns-attacks.md).

**What spoofing cannot easily do:**

- **Hold a normal two-way conversation.** A TCP connection needs a three way handshake (explained in [the transport layer](../concepts/transport-layer.md)). The server's reply contains a hard-to-guess number that the client must echo back. A spoofing attacker never receives that reply, so in practice they cannot complete the handshake. This is why spoofed floods mostly use UDP or raw TCP SYN packets.
- **Log in, download data, or read anything.** All of that requires seeing the answers.

The exception is an attacker who sits on the path between the forged address and the server (for example on the same Wi-Fi network). They can see the replies, but at that point they are a man-in-the-middle, not just a spoofer. See [ARP Spoofing and Local Network Attacks](arp-spoofing.md).

## Stopping spoofing at the edge: BCP 38 and BCP 84

The best place to catch a forged source address is right where the packet enters the internet. Your internet provider knows exactly which addresses it gave you. If a packet from your connection claims to come from somewhere else, the provider can drop it.

- **Ingress filtering** means a network checks packets coming in from its customers and drops any whose source address does not belong to that customer.
- **Egress filtering** means a network checks packets leaving it and drops any whose source address is not one of its own.

These ideas are written down in two Best Current Practice documents from the IETF (Internet Engineering Task Force, the body that publishes internet standards):

- **BCP 38** ([RFC 2827](https://www.rfc-editor.org/rfc/rfc2827)), from 2000, describes ingress filtering at network edges.
- **BCP 84** ([RFC 3704](https://www.rfc-editor.org/rfc/rfc3704), updated by [RFC 8704](https://www.rfc-editor.org/rfc/rfc8704) in 2020) covers networks with several connections to the internet, where the simple rule is harder to apply. It describes **uRPF** (unicast Reverse Path Forwarding), where a router asks "would I send traffic back to this source address out the same interface it arrived on?" and drops the packet if the answer is no.

```text
  Customer network 198.51.100.0/24
        |
        |  packet from=198.51.100.7   -> allowed (belongs to customer)
        |  packet from=203.0.113.5    -> dropped (not the customer's)
        v
  [ ISP edge router with ingress filter ]
        |
        v
     Internet
```

### Why adoption is still incomplete

If every network filtered, spoofing from the open internet would mostly disappear. It has not, for reasons that are more about incentives than technology:

- **The benefit goes to others.** Filtering protects other people's networks from your customers. It does little for the network that does the work. Economists call this an **externality**.
- **One gap is enough.** An attacker only needs a single network that does not filter. During the 2013 attack on the anti-spam group Spamhaus, Cloudflare estimated the spoofed requests came from a small number of servers on networks that allowed spoofing.
- **Operational cost and risk.** Filters must be kept in sync with customer address changes, and a wrong filter breaks a paying customer's connection. Networks with complex multi-homed customers worry about dropping legitimate traffic.
- **Hard to see from outside.** You cannot easily tell whether a given network filters. The [CAIDA Spoofer project](https://spoofer.caida.org/) measures this using volunteers who run a test program, but because it relies on volunteers its coverage is partial. Its results have consistently shown that a meaningful minority of networks still allow spoofed packets out.

## BGP basics for beginners

Spoofing lies about one packet. BGP hijacking lies about where whole networks are. To understand it, you need a few pieces.

The internet is not one network. It is tens of thousands of separately run networks that agree to pass traffic to each other. Each of these is called an **autonomous system (AS)**: a network under one organization's control with its own routing policy, such as an internet provider, a cloud company, or a university. Each AS has an identifying number called an **ASN** (Autonomous System Number), for example AS13335 for Cloudflare.

Each AS is responsible for one or more **prefixes**. A **prefix** is a block of IP addresses written in CIDR notation, like `192.0.2.0/24` (256 addresses). The number after the slash says how many leading bits are fixed. A bigger number means a smaller, more specific block.

**BGP** (Border Gateway Protocol) is the protocol autonomous systems use to tell each other which prefixes they can reach. When an AS says "send traffic for `192.0.2.0/24` to me", that message is called an **announcement** (or advertisement). Neighbors pass announcements along, each adding their own ASN to a list called the **AS path**, so everyone learns a route.

```text
  AS 64500 owns 192.0.2.0/24
     |
     | announce 192.0.2.0/24  path: 64500
     v
  AS 64510
     |
     | announce 192.0.2.0/24  path: 64510 64500
     v
  AS 64520  (now knows: to reach 192.0.2.0/24, go via 64510, then 64500)
```

Two rules matter most for hijacking:

1. **Longest prefix match.** When a router has several routes that cover a destination, it always uses the most specific one (the one with the longest prefix, so the biggest number after the slash). A `/24` beats a `/22` that contains it.
2. **Shorter paths are usually preferred.** Among routes for the exact same prefix, routers generally prefer the one with fewer ASes in the path, after applying their own business policies.

Here is the core weakness: **plain BGP has no built-in way to check that an AS is allowed to announce a prefix.** Neighbors largely believe what they are told.

## BGP hijacks

A **BGP hijack** happens when an AS announces a prefix it does not own (or a more specific piece of it), and other networks believe it. Traffic meant for the real owner flows to the hijacker instead. It is like someone putting up fake road signs so that cars heading to your town end up in theirs.

Two common forms:

- **Same prefix hijack.** The attacker announces exactly the victim's prefix. Some of the internet picks the fake route (usually the parts that are "closer" to the attacker) and some keeps the real one.
- **More specific (sub-prefix) hijack.** The attacker announces a smaller block inside the victim's prefix. Because of longest prefix match, almost everyone who hears it will prefer it. This is the more damaging form.

Once traffic arrives, the hijacker can drop it (making the service unreachable), answer it with fake servers, or quietly forward it on to the real destination after looking at it (an **interception**, which is harder to notice).

### Pakistan Telecom and YouTube, 2008

On 24 February 2008, the Pakistani government ordered YouTube blocked inside the country. Pakistan Telecom (AS17557) implemented the block by creating a route for `208.65.153.0/24`, a more specific piece of YouTube's `208.65.152.0/22`, and pointing it nowhere. That route was meant to stay inside Pakistan, but it was announced to its upstream provider PCCW (AS3491), which did not filter it and passed it on to the rest of the world.

Because a `/24` is more specific than a `/22`, routers worldwide preferred it, and YouTube became unreachable for much of the internet. According to the [RIPE NCC's analysis](https://www.ripe.net/about-us/news/youtube-hijacking-a-ripe-ncc-ris-case-study/), the bad announcement started at 18:47 UTC; YouTube began announcing the same `/24` itself around 20:07 UTC to compete, and PCCW withdrew the bad route at about 21:01 UTC, a little over two hours in total.

### Amazon Route 53 and MyEtherWallet, 2018

On 24 April 2018, the network eNet (AS10297) announced more specific prefixes belonging to Amazon's Route 53 DNS service. Some large networks accepted them, so for about two hours (reports give roughly 11:05 to 13:03 UTC) a share of DNS queries for Amazon-hosted domains went to an attacker's server instead. That server gave false answers for `myetherwallet.com`, a cryptocurrency wallet site, pointing users at a phishing copy. Visitors saw a TLS certificate warning (see [PKI and TLS](../../cryptography/pki-and-tls/README.md)); those who clicked through had their wallets emptied. Reported losses were in the range of about 150,000 US dollars. Amazon stated that AWS itself was not breached. The [Internet Society write-up](https://www.internetsociety.org/blog/2018/04/amazons-route-53-bgp-hijack/) covers the routing side.

This case shows a hijack being used as the first step of a targeted theft, chained with DNS and phishing.

### China Telecom, 2010

On 8 April 2010, a China Telecom network announced routes for tens of thousands of prefixes it did not own for about 18 minutes. Some networks accepted them, so some traffic, including traffic to US government and military sites, briefly travelled through China. Early reports claimed "15 percent of internet traffic" was affected; later analysis by researchers judged that figure greatly overstated, and whether the event was intentional has never been established. It is often cited as an example that may have been a large accident.

## Route leaks versus hijacks

A **route leak** is different from a hijack. In a leak, the routes are real (the origin is correct), but they are passed to networks that should never have received them, breaking the normal business relationships between networks. The effect can look similar: traffic takes a strange path and gets overloaded or dropped.

| | Hijack | Route leak |
|---|---|---|
| Who appears as the origin | Wrong AS claims the prefix | The real owner |
| What is wrong | The announcement itself is false | It was passed along where it should not go |
| Typical cause | Attack or misconfiguration | Usually misconfiguration |

### Verizon, a BGP optimizer, and Cloudflare, 2019

On 24 June 2019, a Pennsylvania provider, DQE Communications, was running a "BGP optimizer" that created many more specific routes for traffic engineering inside its own network. Those routes reached one of its customers, Allegheny Technologies, which passed them to its other provider, Verizon. Verizon accepted and spread them to the wider internet. Because they were more specific, lots of traffic for Cloudflare, Amazon, and others was pulled through small networks that could not handle it. [Cloudflare's write-up](https://blog.cloudflare.com/how-verizon-and-a-bgp-optimizer-knocked-large-parts-of-the-internet-offline-today/) argued that standard filtering by Verizon would have stopped the leak.

Nobody was attacking anyone here, yet large parts of the internet slowed down. This is why routing security is as much about safety from mistakes as about safety from attackers.

## Defenses overview

No single fix solves BGP security, so networks layer several measures:

- **Prefix filtering.** A provider only accepts announcements from a customer for prefixes that customer is known to hold. This alone would have stopped the 2008 and 2019 incidents at the first hop.
- **IRR (Internet Routing Registry).** Public databases where networks record which prefixes they announce and which ASes they connect to. Providers build their filters from these records. The weakness is that IRR data is often outdated and, in some registries, not strongly verified.
- **RPKI (Resource Public Key Infrastructure).** A cryptographically signed record of which AS may originate which prefix, letting routers automatically reject announcements from the wrong origin. This is now the main tool against origin hijacks. See [RPKI and Route Origin Validation](rpki.md).
- **Peer locks and max-prefix limits.** Simple safety switches: refuse routes for big, well known networks from neighbors who should never send them, and shut a session down if a neighbor suddenly sends far more routes than usual.
- **MANRS** ([Mutually Agreed Norms for Routing Security](https://manrs.org/)). A community initiative where networks publicly commit to a baseline: filter announcements, prevent spoofing, keep contact info up to date, and publish routing data.
- **Monitoring.** Services that watch global BGP data and alert you if your prefixes appear from an unexpected origin or path. You cannot fix someone else's router, but you can find out quickly and call them.
- **Encryption at higher layers.** TLS does not stop a hijack, but it stops the hijacker from impersonating your site without a valid certificate, which is why the 2018 victims saw a warning.

## What tends to go wrong here

- **Assuming the source address in a log is the real attacker.** For UDP traffic especially, it may be forged or may be an innocent reflector.
- **Filtering only one direction.** Networks that check inbound traffic but not what their own customers send out still contribute to spoofed attacks.
- **Stale IRR and RPKI records.** If you move addresses between providers and forget to update records, filters may drop your own legitimate routes.
- **Announcing only a large prefix.** If you announce only a `/22`, anyone announcing a `/24` inside it wins by longest prefix match. Many operators announce `/24`s (the smallest IPv4 size most networks accept) for critical services.
- **Clicking through certificate warnings.** Several real hijacks only turned into theft because users ignored the browser's warning.

## Simple rule

The internet mostly believes what it is told: the "from" address on a packet and the "I own this prefix" claim in BGP are both unchecked by default. Spoofing is stopped by filtering at network edges, and hijacking by filtering announcements, signing them with RPKI, and watching for your prefixes in the wild.

## Related topics

- Next: [RPKI and Route Origin Validation](rpki.md)
- Background: [The Network Layer (Layer 3)](../concepts/network-layer.md)
- Floods that rely on spoofing: [Denial of Service (DoS and DDoS)](denial-of-service.md)
- Blind attacks on connections: [TCP Attacks](tcp-attacks.md)
- What hijacks often target: [DNS Attacks and Defenses](dns-attacks.md)
- The attacker's point of view: [How Attackers See the Network](attacker-models.md)
