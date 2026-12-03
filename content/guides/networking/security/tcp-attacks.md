---
title: 'TCP Attacks'
description: >-
  How attackers forge, reset, and hijack TCP connections, why random sequence
  numbers are a security feature, and how modern TCP and encryption defend
  against these tricks.
topic: Networking
group: Network security
order: 104
slug: tcp-attacks
date: '2026-12-04'
---

# TCP Attacks

TCP is the careful, reliable delivery protocol at Layer 4 that most of the internet runs on: web pages, email, file transfers, and the routing protocol BGP all use it. [The Transport Layer (Layer 4)](../concepts/transport-layer.md) explains how it works when everyone is honest.

TCP was not designed to resist someone who lies. It has no built in way to prove who sent a packet. Its only protection is that a valid packet must contain the right numbers, and an attacker who cannot see the connection has to guess them. This page explains what attackers can do with forged TCP packets, how hard the guessing actually is, and what has been done to make it harder.

## Quick recap: the numbers that matter

Every TCP connection is identified by four values, called the **4-tuple**: source IP address, source port, destination IP address, and destination port.

Inside the connection, each side numbers the bytes it sends with a **sequence number** (`seq`). The other side replies with an **acknowledgement number** (`ack`) meaning "I have everything up to here, send the next byte." Each side picks its own random-looking starting number, the **initial sequence number** (ISN), during the three way handshake.

Each side also has a **receive window**: the range of sequence numbers it is currently willing to accept. A packet whose sequence number falls inside that range is "in window" and gets processed. Anything far outside it is treated as stray and ignored.

Finally there is the **RST** (reset) flag. A packet with RST set means "abort this connection right now." The receiver tears down the connection immediately, with no further conversation.

To be accepted, a forged packet must have the right 4-tuple and a sequence number the receiver considers acceptable. Everything below is about how an attacker could get those right.

## Forging a whole connection: why random ISNs matter

Some older systems decided whether to trust a connection purely by its source IP address. For example, the old Unix `rsh` and `rlogin` services could let a "trusted" host log in without a password. If an attacker could open a TCP connection that appeared to come from the trusted host, they were in.

Faking the source IP is easy (see [IP Spoofing and BGP Hijacking](ip-spoofing-and-bgp-hijacking.md)). The hard part is that the server's SYN+ACK reply goes to the real trusted host, not the attacker. The attacker never sees the server's initial sequence number, yet has to acknowledge it in the third step of the handshake.

```text
  Attacker (pretending           Server              Trusted host
  to be trusted host)              |                       |
  |--- SYN  src=trusted ---------->|                       |
  |                                |--- SYN+ACK seq=??? -->|  (attacker never
  |                                |                       |   sees this)
  |--- ACK  ack=???+1  ----------->|                       |
  |    (must guess the number)     |                       |
  |--- data: forged commands ----->|                       |
```

Two problems for the attacker: guessing the server's ISN, and stopping the trusted host from replying "I never asked for this" with a reset, which would kill the fake connection.

In early TCP implementations, ISNs were not random. Many systems simply increased a counter by a fixed amount for each new connection and over time. An attacker could open a few genuine connections, watch how the ISN changed, and predict the next one.

**A historic example.** On 25 December 1994, an attacker used exactly this technique against computers belonging to security researcher Tsutomu Shimomura. According to Shimomura's own technical write-up (posted in January 1995), the attacker first made a series of probe connections to learn how the target's ISNs advanced, which turned out to be by a fixed step each time. The attacker then flooded the trusted host with connection requests so it could not respond, and sent spoofed packets with the predicted acknowledgement number. The attack is widely attributed to Kevin Mitnick, who was arrested in February 1995. The general idea had been described in research years earlier (Robert Morris in 1985 and Steve Bellovin in 1989), but this became the best known real case.

**The fix** is to make ISNs unpredictable to anyone who cannot see the connection. RFC 1948 (1996) proposed generating each ISN from a secret key combined with the 4-tuple and a clock, so ISNs for different connections have no visible relationship. That approach was later standardized as RFC 6528 and carried into the consolidated TCP specification, RFC 9293. Modern operating systems all do this. And the deeper fix is to never trust an IP address as proof of identity: `rsh` and `rlogin` were long ago replaced by SSH, which authenticates with cryptography.

## Reset injection: cutting a connection

An attacker does not need to take over a connection to cause harm. Sometimes the goal is just to end it. A single accepted RST packet does that.

Under the original rules, a receiver accepted a RST if its 4-tuple matched an open connection and its sequence number fell **anywhere inside the receive window**. That lowers the bar a lot compared with guessing one exact number.

### The odds for an off-path attacker

Consider an attacker who wants to break a connection they cannot see. They need:

1. **Both IP addresses.** Often public knowledge, for example two well known BGP routers peering with each other.
2. **The server port.** Usually a well known port, such as 179 for BGP or 443 for HTTPS.
3. **The client port.** The client picks this from its **ephemeral port range** (the pool of temporary ports used for outgoing connections). With port randomization (RFC 6056), the attacker has to try many possibilities. On Linux the default range covers roughly 28,000 ports.
4. **A sequence number inside the window.** Sequence numbers run from 0 to about 4.3 billion (2 to the power 32). If the window is 64 KB, any of about 65,000 values is accepted, so the attacker needs about 65,000 tries to cover the whole space (4.3 billion divided by 65,000).

```text
  Sequence number space (0 ... ~4.3 billion)
  |------------------------[ window ]--------------------------|
                            ^ any RST landing in here is
                              accepted (original rules)

  Tries needed ~= (sequence space / window size) x (possible client ports)
```

If the client port is known or predictable, tens of thousands of packets are enough, which is a few seconds of traffic. If it is random, the number multiplies by the port range and the attack becomes far less practical. Larger windows make it easier, which is why researcher Paul Watson's 2004 talk "Slipping in the Window" drew attention to the risk for long lived connections with big windows, especially BGP sessions between routers (a reset BGP session can disrupt routing for a whole network).

### RFC 5961 and the challenge ACK

**RFC 5961** (2010) tightened the rules so that "somewhere in the window" is no longer good enough:

- A RST is accepted only if its sequence number **exactly** matches the next expected number.
- If a RST is in the window but not exact, the receiver does not reset. Instead it sends a **challenge ACK**: a normal acknowledgement stating the correct current sequence number.
- If the RST was genuine (for example the other side really did crash and restart), the real peer receives the challenge ACK, and replies with a RST carrying the exact number. The connection then closes properly.
- An off-path attacker never sees the challenge ACK, so they gain nothing.

```text
  Off-path attacker         Receiver                   Real peer
  |--- RST seq=in-window --->|                            |
  |    (not exact)           |--- challenge ACK --------->|
  |                          |    "next seq is N"         |
  |                          |   (attacker can't see it)  |
```

RFC 5961 applies the same idea to unexpected SYN packets on an open connection, and adds a stricter check on the acknowledgement number of data packets, making blind data injection harder too. The odds for a blind reset go back to guessing one exact 32 bit number per possible port.

Hardening can create new problems. In 2016, researchers (Cao and colleagues, USENIX Security 2016, tracked as CVE-2016-5696) showed that Linux's implementation limited challenge ACKs with a single counter shared by all connections. By watching how that shared counter was used up, an off-path attacker could learn whether two hosts had a connection open and then infer its sequence numbers. Linux fixed this by adding randomness to the limit and raising it, so the counter no longer leaks useful information. It is a good example of a **side channel**: information leaking through an indirect effect rather than the data itself.

### Real world reset injection

Reset injection is far easier for an **on-path** attacker, because they can see the exact sequence numbers and need no guessing. This has been used at large scale:

- **Comcast, 2007.** Tests by the Associated Press and the Electronic Frontier Foundation (EFF) found that the internet provider Comcast was sending forged RST packets to interrupt BitTorrent file sharing connections of its customers. Each side of the connection received a reset that appeared to come from the other. In August 2008 the US Federal Communications Commission (FCC) ruled against the practice and ordered Comcast to stop it (that order was later overturned in court on the question of the FCC's authority).
- **Censorship systems.** China's national filtering system, often called the Great Firewall, has long used injected RST packets to cut connections that contain blocked keywords or go to blocked destinations. Researchers at Cambridge documented this behavior in 2006. Because the censor injects packets rather than dropping the originals, the real packets still arrive too. More on this in [Internet Censorship and Circumvention](censorship-and-circumvention.md).

## Session hijacking: taking over a connection

**TCP session hijacking** means taking over an existing, already authenticated connection and sending your own data into it. The appeal is that the victim has already logged in, so the attacker skips the login entirely.

An **on-path** attacker (for example one who has used [ARP spoofing](arp-spoofing.md) on the local network) can see the current sequence numbers. They can inject a packet with exactly the right numbers, such as a command typed into an unencrypted remote login session. The server accepts it as if the user had typed it. The real client and server now disagree about where the stream is, a state called **desynchronization**, and the attacker can keep relaying and editing traffic between them.

An **off-path** attacker would need to guess the sequence numbers and the port. With random ISNs, random ports, and RFC 5961 checks, this is impractical in normal conditions.

Note the difference from **cookie** or **session token hijacking** at Layer 7, where an attacker steals the login cookie a website gave your browser and reuses it. The goal is similar, but the defense is the same: encryption, so the cookie and the stream cannot be read or changed.

## A brief word on SYN floods

TCP also has a classic availability problem. A **SYN flood** sends huge numbers of connection requests (SYNs), often from spoofed addresses, and never completes the handshake. The server reserves memory for each half open connection until it runs out. The main defense, **SYN cookies**, lets the server avoid storing anything until the handshake completes. This is covered in [Denial of Service (DoS and DDoS)](denial-of-service.md).

## Defenses

| Defense | What it protects against | Notes |
| --- | --- | --- |
| Random ISNs (RFC 6528) | Blind connection spoofing | On by default in every modern operating system |
| Source port randomization (RFC 6056) | Blind reset and injection | Adds uncertainty about the client port |
| RFC 5961 checks | Blind in-window resets, SYNs, and data | Implemented in Linux, Windows, and other major stacks |
| TLS (and SSH, QUIC) | Reading, modifying, injecting, and hijacking | Injected data fails integrity checks and is rejected |
| TCP-AO (RFC 5925) | Forged TCP segments of any kind, including RST | Adds a cryptographic check to each TCP packet; used mainly between routers |
| Source address filtering (BCP 38) | Spoofed source addresses in general | Stops spoofed packets near their origin |

**TLS** (Transport Layer Security, covered in [PKI and TLS](../../cryptography/pki-and-tls/README.md)) is the main defense for ordinary applications. An attacker who injects data into a TLS connection cannot produce a valid integrity check, so the receiver detects the tampering and closes the connection. TLS cannot, however, stop a forged RST: the reset is handled by TCP underneath TLS, before TLS ever sees it. That is one reason the newer transport [QUIC](quic-and-http3-security.md) encrypts and authenticates almost all of its own control information, so forged control packets are much harder to make.

**TCP-AO** (TCP Authentication Option, RFC 5925) protects at the TCP level itself. Both ends share a secret key, and every TCP packet carries a cryptographic tag. A forged RST without the right tag is simply ignored. It replaces the older TCP MD5 signature option (RFC 2385), which is still common on BGP sessions. Because it requires preconfigured keys on both sides, it is used for router to router links, not for websites.

## What tends to go wrong here

- **Trusting IP addresses as identity.** Any access rule that says "this connection is from address X, so it is safe" is relying on something an attacker may be able to fake.
- **Running unencrypted protocols on untrusted paths.** Telnet, plain HTTP, and unencrypted database connections can be read and hijacked by any on-path attacker.
- **Assuming TLS stops resets.** TLS stops injection and reading, but an attacker who can forge a valid RST can still end the connection.
- **Long lived, unprotected router sessions.** BGP sessions between routers are high value targets for resets; they should use TCP-AO (or at least TCP MD5) and filtering.
- **Old or embedded TCP stacks.** Some small devices still use weak ISN generation or lack RFC 5961 protections.

## Simple rule

TCP only checks that a packet has the right addresses, ports, and sequence numbers, so anyone who can see or guess those can reset or hijack a connection. Random numbers make guessing hard for off-path attackers, and encryption (TLS) or TCP-AO makes forged packets useless even to on-path ones.

## Related topics

- Background: [The Transport Layer (Layer 4)](../concepts/transport-layer.md)
- Attacker vocabulary: [How Attackers See the Network](attacker-models.md)
- Faking source addresses: [IP Spoofing and BGP Hijacking](ip-spoofing-and-bgp-hijacking.md)
- Getting on-path locally: [ARP Spoofing and Local Network Attacks](arp-spoofing.md)
- SYN floods and more: [Denial of Service (DoS and DDoS)](denial-of-service.md)
- Encryption built in: [QUIC and HTTP/3 Security](quic-and-http3-security.md)
- Certificates and TLS: [PKI and TLS](../../cryptography/pki-and-tls/README.md)
