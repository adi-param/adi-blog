---
title: 'Denial of Service (DoS and DDoS)'
description: >-
  How attackers knock services offline by overwhelming them, from single
  clever packets to multi-terabit botnet floods, and how networks fight back.
topic: Networking
group: Network security
order: 107
slug: denial-of-service
date: '2026-12-04'
---

# Denial of Service (DoS and DDoS)

Most attacks try to steal or change something. A **denial of service** attack (**DoS**) has a simpler goal: stop a service from working for the people who are supposed to use it. A website that will not load, a game server that keeps dropping players, or a DNS provider that cannot answer are all outcomes the attacker wants.

When the attack comes from many machines at once, it is a **distributed denial of service** attack (**DDoS**). Imagine a small shop flooded by thousands of people who walk in, ask a question, and never buy anything. Real customers cannot get through the door. This page explains the main kinds of DoS attack at each [OSI layer](../concepts/osi-model.md), some famous real incidents, and the defenses that work.

## Two kinds of DoS: bugs and floods

**DoS bugs** rely on cleverness. The attacker finds an **asymmetry**: something cheap for them to send but expensive for the victim to handle. One small request might make a server allocate memory, run a slow database query, or do heavy cryptography. A single machine can then take down a much bigger one.

**DoS floods** rely on volume. The attacker controls so many machines, or bounces traffic off so many others, that the victim's network links, routers, or servers simply cannot keep up.

Real attacks often mix both: a flood of requests chosen because each one is expensive to answer.

## Attacks at every layer

| Category | Layer | What runs out | Examples |
| --- | --- | --- | --- |
| **Volumetric** | Layer 3 | Network bandwidth | UDP floods, amplification attacks |
| **Protocol** | Layer 3 and 4 | Connection tables and memory in servers, firewalls, load balancers | SYN floods, fragmented packet floods |
| **Application** | Layer 7 | CPU, database, application threads | HTTP request floods, expensive search queries |

Volumetric attacks are measured in **bits per second** (how much data), protocol attacks often in **packets per second**, and application attacks in **requests per second**.

## SYN floods and SYN cookies

Recall the TCP [three way handshake](../concepts/transport-layer.md): the client sends SYN, the server answers SYN+ACK, the client finishes with ACK. When the server receives a SYN, it traditionally stores a small note about this "half open" connection while it waits for the final ACK.

A **SYN flood** sends huge numbers of SYNs, usually with forged source addresses, and never finishes the handshake. The server's table of half open connections fills up, and real users' SYNs get dropped.

```text
  Attacker (fake sources)            Server
  |--- SYN from 198.51.100.1 -------->|  stores note #1
  |--- SYN from 198.51.100.2 -------->|  stores note #2
  |--- SYN from 198.51.100.3 -------->|  stores note #3
  |        ... thousands more ...     |  table full!
                                      |
  Real user                           |
  |--- SYN -------------------------->|  dropped, no room
```

The root problem is that the server commits memory before it knows the client is real. Making the table bigger or the timeout shorter only delays the problem.

**SYN cookies**, devised by Daniel J. Bernstein in 1996, fix it by not storing anything until the handshake completes. Instead of keeping a note, the server cleverly encodes the important details (the connection's addresses and ports, a timestamp, and a secret only the server knows) into the sequence number it sends back in its SYN+ACK. It is like a coat check that, instead of keeping your coat ticket on file, hands you a ticket with a tamper-proof stamp. A real client echoes that number back in its final ACK, and the server can check the stamp and rebuild the connection from it. Forged SYNs cost the server almost nothing because they never come back.

SYN cookies have small trade offs (some optional TCP features are limited while they are in use), so systems usually switch them on only when the queue fills up. On Linux you can check your own machine:

```text
$ sysctl net.ipv4.tcp_syncookies
net.ipv4.tcp_syncookies = 1
```

For other TCP layer attacks, see [TCP Attacks](tcp-attacks.md).

## Amplification and reflection

**Reflection** means bouncing traffic off a third party. The attacker sends a request to some innocent server but forges the source address to be the victim's (see [IP Spoofing and BGP Hijacking](ip-spoofing-and-bgp-hijacking.md)). The server dutifully sends its reply to the victim.

**Amplification** means the reply is much bigger than the request. Combine the two and a small amount of attacker bandwidth turns into a huge flood:

```text
  Attacker                Reflector (open server)           Victim
  |-- small request ------->|                                  |
  |   (source forged as     |                                  |
  |    the victim's IP)     |-- LARGE reply ------------------>|
                            |-- LARGE reply ------------------>|
     multiply by thousands of reflectors = flood at the victim
```

This only works with protocols that reply without a handshake, which in practice means UDP. With TCP, the handshake would fail because the reply goes to the real owner of the address, not the attacker. That is also why the attack depends entirely on networks that allow forged source addresses.

Some well known amplifiers, with **bandwidth amplification factors** (how many bytes come out per byte sent in) from the US CISA advisory on UDP based amplification:

| Service | What gets abused | Amplification factor |
| --- | --- | --- |
| DNS | Open resolvers answering large queries for anyone | about 28 to 54 |
| NTP | The old `monlist` command, which returns a list of up to 600 recent clients | about 557 |
| Memcached | A caching server exposed on UDP port 11211 | about 10,000 to 51,000 |

**DNS** amplification abuses **open resolvers**, resolvers that answer questions from anyone on the Internet instead of only their own users. **NTP** (Network Time Protocol) servers that still answered `monlist` were widely abused around 2014. **Memcached** is a database cache never meant to be reachable from the Internet; in 2018 attackers found tens of thousands of exposed servers, and newer memcached versions disable UDP by default as a result.

## Botnets and Mirai

A **botnet** is a large group of compromised devices (each one a **bot**) that an attacker controls remotely. The owners of the devices usually have no idea.

**Mirai** was malware that spread to IoT devices (Internet of Things: cameras, video recorders, home routers) by trying a short list of factory default usernames and passwords. It was not sophisticated. It succeeded because so many devices were exposed to the Internet with passwords nobody had changed. Mirai floods did not need amplification: the bots sent traffic directly, with many attack types such as SYN, ACK, UDP, GRE, and HTTP floods.

In 2016:

- **September 20**: the security journalism site KrebsOnSecurity was hit by an attack measured at roughly 620 Gbps (gigabits per second), one of the largest seen at the time.
- **Late September**: the hosting company OVH reported attacks exceeding 1 Tbps (terabit per second).
- **September 30**: Mirai's source code was published online, and copies multiplied.
- **October 21**: attacks on **Dyn**, a major DNS provider, made sites including Twitter, GitHub, Reddit, and Netflix unreachable for many users across parts of the day. Dyn estimated up to 100,000 malicious endpoints were involved. Because those sites relied on Dyn for DNS, knocking out one provider affected all of them.

The three people who created Mirai later pleaded guilty in US federal court. Mirai's code is still the basis of many botnets today.

## Application layer floods

**HTTP floods** send what look like real web requests: full TCP connections, full TLS handshakes, then requests for pages or expensive searches. They are harder to filter than raw packet floods because each request looks legitimate. On the other hand, they cannot use forged addresses (a real connection is needed), so the source IPs are real and can be rate limited or blocked.

**HTTP/2 Rapid Reset** (CVE-2023-44487), disclosed in October 2023, abused a feature of HTTP/2 that lets a client open many request "streams" on one connection and cancel them. Attackers opened and instantly cancelled streams in a tight loop, making servers do work for each one while never hitting the per-connection limit on open streams. Google reported a peak of about 398 million requests per second, and Cloudflare about 201 million, both records at the time. The fix was software updates to web servers and proxies to limit how fast a client may cancel streams.

## GitHub: two separate attacks

GitHub was the target of two famous but very different attacks, which are often confused.

- **2015, the "Great Cannon"**: in March 2015, GitHub pages hosting tools to get around Chinese censorship were flooded. Researchers at Citizen Lab found that a system on China's network was injecting malicious JavaScript into some responses from Baidu, a major Chinese website whose analytics scripts are embedded in many other sites. Visitors' browsers, anywhere in the world, then repeatedly requested the targeted GitHub pages. Ordinary people's browsers became the attack. Using HTTPS everywhere prevents this kind of injection.
- **2018, memcached amplification**: on February 28, 2018, GitHub received about 1.35 Tbps of traffic reflected from exposed memcached servers, then the largest DDoS publicly recorded. GitHub routed its traffic through Akamai Prolexic's scrubbing service, and the main attack was mitigated within about ten minutes.

## How big attacks are today

Attack sizes have grown dramatically. Cloudflare reported blocking a 7.3 Tbps attack in mid 2025, then a series of larger ones, culminating in a 31.4 Tbps attack in November 2025 that lasted only 35 seconds, attributed to the Aisuru-Kimwolf IoT botnet. As of late 2026, that is the largest attack Cloudflare has publicly disclosed. In early 2026, law enforcement action dismantled several large IoT botnets including Aisuru and Kimwolf, and Cloudflare reported that attacks above 1 Tbps fell sharply afterwards, while still occurring hundreds of times per quarter.

A trend worth noticing: many modern attacks are very short bursts, over before a human could respond. That is why defenses need to be automatic.

## Defenses

**BCP 38 (ingress filtering).** BCP 38 (RFC 2827) asks networks to drop outgoing packets whose source address does not belong to that network. If every network did this, reflection and amplification attacks would mostly stop. The catch is incentives: filtering protects *other* people, not the network doing the work, so adoption has never been complete. The CAIDA Spoofer project continues to find networks that allow spoofing.

**Close open amplifiers.** Resolvers should only answer their own users. NTP servers should not answer `monlist`. Memcached, databases, and similar services should never be exposed to the Internet. If you run any of these, checking that they are not reachable from outside is one of the most useful things you can do. See [Port Scanning and Attack Surface](port-scanning.md).

**Rate limiting.** Limit how many requests, connections, or packets one source can send. DNS servers can use **response rate limiting** to avoid being an effective amplifier.

**Anycast, scrubbing, and CDNs.** **Anycast** announces the same IP address from many locations, so attack traffic is spread across many data centers instead of landing on one. **Scrubbing centers** are large networks that receive all your traffic during an attack, filter out the bad part, and forward the rest. A **CDN** (content delivery network) does both as part of its normal service, which is why many sites sit behind one. Google's **Project Shield** offers this protection free to news sites, election sites, and human rights groups, who are frequent targets of DoS used as censorship.

**SYN cookies** and other "no state until proven real" designs, as described above.

**Autoscaling, with caveats.** Cloud platforms can automatically add servers as load grows. This helps absorb spikes, but it has limits: you pay for the extra capacity (sometimes called a "denial of wallet"), shared dependencies like a database may still fall over, and bandwidth floods may saturate the network before your servers ever see the traffic. See [Cloud Network Security](cloud-network-security.md).

**Application defenses.** Cache expensive pages, require logins before costly actions, add challenges for suspicious clients, and keep server software patched against bugs like Rapid Reset. A [web application firewall](ids-ips-and-waf.md) can block known bad request patterns.

## DDoS for hire and takedowns

Many attacks are bought, not built. **Booter** or **stresser** services sell attacks by the minute, often claiming to be "load testing" tools for your own site. Law enforcement has repeatedly targeted them. Europol's **Operation PowerOFF**, an international effort, has seized dozens of booter domains over several rounds, including 27 platforms in December 2024 and 53 domains announced in April 2026, along with arrests and more than 75,000 warning messages sent to identified users. Some countries also run fake booter sites that show a warning to people trying to buy attacks. Paying for an attack on someone else's service is a crime in many countries, even when the site calls itself a "stress tester."

## What tends to go wrong here

- Origin servers that are reachable directly by IP address, letting attackers skip the CDN or scrubbing service in front of them.
- Forgotten services (memcached, open resolvers, old NTP) quietly exposed and used to attack others.
- Relying on autoscaling alone, then receiving a huge bill or watching the database fall over anyway.
- No plan: who to call, how to switch on scrubbing, and how to tell users what is happening. Attacks are often over in minutes.
- Cheap IoT devices left on default passwords, feeding the next botnet.

## Simple rule

A DoS attack wins by making the victim spend more than the attacker does. Remove the asymmetries (no state before proof, no open amplifiers, no spoofed sources) and put enough distributed capacity in front of your service to absorb what is left.

## Related topics

- [TCP Attacks](tcp-attacks.md)
- [IP Spoofing and BGP Hijacking](ip-spoofing-and-bgp-hijacking.md)
- [DNS Attacks and Defenses](dns-attacks.md)
- [Firewalls](firewalls.md)
- [IDS, IPS, and Application Firewalls](ids-ips-and-waf.md)
- [Cloud Network Security](cloud-network-security.md)
- [The Transport layer](../concepts/transport-layer.md)
