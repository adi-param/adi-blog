---
title: 'QUIC and HTTP/3 Security'
description: >-
  What QUIC and HTTP/3 are, why encryption is built into the transport itself,
  and what that changes for both privacy and the people defending a network.
topic: Networking
group: Network security
order: 113
slug: quic-and-http3-security
date: '2026-12-04'
---

# QUIC and HTTP/3 Security

For most of the web's history, loading a secure page meant stacking three separate things: TCP for reliable delivery at [Layer 4](../concepts/transport-layer.md), TLS for encryption on top of that, and HTTP on top of both. Each layer was designed separately, and the layers underneath (especially TCP) were sent in the clear, so anyone on the path could read and even tamper with them.

**QUIC** is a newer transport protocol that combines reliable delivery and encryption into one design. **HTTP/3** is the version of HTTP that runs over QUIC instead of TCP. A large share of web traffic now uses them, so they matter for security in two directions: they protect users better, and they hide more from the firewalls and monitoring tools that defenders rely on.

This page explains what QUIC is, what it protects, and what it changes for people running networks.

## What QUIC is

The name QUIC is just a name (it started life as an abbreviation for "Quick UDP Internet Connections", but the standard treats it as a plain word). It is defined in **RFC 9000**, with its use of TLS in **RFC 9001**, both published in May 2021. HTTP/3 is defined in **RFC 9114** (June 2022).

The key ideas, one at a time:

- **It runs over UDP, usually on port 443.** UDP (User Datagram Protocol) is the simple, no-guarantees transport described on the [transport layer page](../concepts/transport-layer.md). QUIC builds its own reliability, ordering, and congestion control on top of UDP, inside the program rather than inside the operating system. Port 443 is the same port HTTPS uses over TCP.
- **TLS 1.3 is built in.** **TLS** (Transport Layer Security) is the protocol behind the padlock in your browser (see [PKI and TLS](../../cryptography/pki-and-tls/README.md)). In QUIC there is no such thing as an unencrypted connection: the TLS 1.3 handshake is part of the QUIC handshake, and every QUIC connection uses it.
- **Most of the transport header is encrypted too.** In TCP, details like sequence numbers and acknowledgements travel in plain view. In QUIC, almost all of that bookkeeping lives inside the encrypted part of the packet. Even the **packet number** (QUIC's version of a sequence number) is hidden with a technique called **header protection**.
- **Connection IDs instead of addresses.** A TCP connection is identified by its two IP addresses and two ports. If your phone switches from Wi-Fi to mobile data, your address changes and the TCP connection breaks. QUIC identifies a connection with a **connection ID**, a label chosen by each side. The connection can survive an address change, which is called **connection migration**. To stop an observer from linking your old and new network paths, endpoints switch to a fresh connection ID when they migrate.
- **0-RTT resumption.** **RTT** (round trip time) is how long it takes a message to go to the server and back. If you have talked to a server recently, QUIC lets your browser send its first request in the very first packet, with zero round trips of waiting. This is called **0-RTT**. It is fast, but it has a security cost, covered below.

Here is a rough comparison of a fresh secure connection:

```text
  TCP + TLS 1.3 (HTTP/2)                QUIC (HTTP/3)

  Client            Server              Client            Server
  |--- SYN ----------->|                |--- Initial ------->|   QUIC + TLS
  |<-- SYN+ACK --------|                |    (ClientHello)   |   handshake
  |--- ACK ----------->|                |<-- Initial --------|   combined
  |--- ClientHello --->|                |    + Handshake     |
  |<-- ServerHello ----|                |--- Handshake ----->|
  |    ... finished    |                |    + request       |
  |--- request ------->|                |<-- response -------|
  |<-- response -------|
```

QUIC saves a full round trip on a new connection because it does not do a separate TCP handshake first.

## Why it was built

Google began experimenting with QUIC around 2012 and deployed it in Chrome and its own services before handing it to the **IETF** (Internet Engineering Task Force, the group that publishes internet standards). The reasons were mostly about speed and the ability to keep improving the protocol:

- **Faster setup**, by merging the transport and encryption handshakes.
- **No head-of-line blocking.** In HTTP/2 over TCP, one lost packet stalls every stream on the connection until it is resent. QUIC keeps independent streams independent.
- **Room to evolve.** Changing TCP is very hard, because routers, firewalls, and other boxes in the middle of the network inspect TCP headers and break when they see something unfamiliar. This problem is called **ossification** (the protocol has "turned to bone" and can no longer change). By encrypting its headers, QUIC keeps those boxes from depending on details they should not depend on.

That last point is a design choice with security consequences on both sides.

## Security benefits

**Always encrypted.** There is no plain-text mode to fall back to, so an attacker cannot trick the connection into skipping encryption.

**Less tampering by middleboxes.** A **middlebox** is any device in the middle of the network that inspects or modifies traffic: firewalls, load balancers, ISP equipment, and so on. Because QUIC authenticates its packets, a middlebox cannot quietly rewrite them. Any change is detected and the packet is thrown away.

**Resists reset injection.** In TCP, anyone who can guess the right numbers can forge a **RST** (reset) packet and kill your connection, which is a classic attack covered on the [TCP attacks page](tcp-attacks.md). In QUIC, the equivalent control messages are inside the encrypted, authenticated part of the packet. An outsider cannot forge them. QUIC does have a **stateless reset** for when a server has lost track of a connection, but it only works if the sender knows a secret token that was exchanged earlier inside the encrypted session.

**Less metadata exposed.** Packet numbers, acknowledgements, and most flags are hidden, so passive observers learn less about what is happening inside a connection.

## Challenges for defenders

The same properties that protect users also limit what network defenders can see. These are tradeoffs, not flaws.

**Firewalls and intrusion detection see less.** Tools like an **IDS** (intrusion detection system, see [IDS, IPS, and Application Firewalls](ids-ips-and-waf.md)) traditionally track TCP state: they watch the handshake, sequence numbers, and resets to understand each connection. QUIC hides that. A [firewall](firewalls.md) sees a stream of UDP packets on port 443 and very little else.

**The first packet is only lightly hidden.** The client's very first packet (called the **Initial** packet) is encrypted with keys anyone can derive from values visible in the packet itself. This is designed as obfuscation, not secrecy. It means the server name the browser asks for (the **SNI**, Server Name Indication) can still be read by an observer who does the work, unless Encrypted Client Hello is used (see [Privacy and Anonymity](privacy-and-anonymity.md)). Some filtering systems do exactly this.

**UDP 443 blocking and fallback.** Many organisations block outbound UDP on port 443. Browsers are designed for this: if QUIC does not work, they quietly fall back to HTTP/2 over TCP and TLS. Sites still load, and the organisation's existing TCP-based tools keep working. The cost is losing QUIC's performance benefits.

**TLS inspection is harder.** Some companies run **TLS inspection** (also called break-and-inspect): a proxy decrypts traffic, inspects it, then re-encrypts it, using a company certificate installed on employee devices. Many inspection products historically supported only TCP, which is one common reason for blocking UDP 443 so that traffic falls back to an inspectable path.

```text
  Browser ---- QUIC over UDP 443 ----X  blocked by company firewall
     |
     +------ HTTP/2 over TCP 443 ------> inspection proxy ----> website
              (automatic fallback)
```

**Logging and troubleshooting.** Without visible sequence numbers and acknowledgements, measuring loss and delay from the outside is harder. QUIC includes an optional **spin bit** that lets operators estimate round trip time without seeing anything else, but endpoints are allowed to disable it.

## Denial of service considerations

Because QUIC runs over UDP, it inherits UDP's classic weakness: there is no handshake proving a sender owns its source address. That opens the door to **amplification attacks**, where an attacker sends a small packet with a forged source address (the victim's) and the server sends a much larger reply to the victim. See [Denial of Service](denial-of-service.md) and [IP Spoofing](ip-spoofing-and-bgp-hijacking.md) for the background.

QUIC has two built-in defenses, both in RFC 9000:

- **The 3x anti-amplification limit.** Until a server has confirmed the client really lives at its claimed address, it may send at most three times as many bytes as it has received from that address. Clients must also pad their first packet to at least 1,200 bytes, so even a forged opening packet cannot be tiny.
- **Retry tokens (address validation).** A server under load can answer the first packet with a **Retry** packet containing a token. The client must send the token back. A real client at a real address receives the token and returns it. An attacker spoofing someone else's address never sees it. Servers can also hand out tokens for future visits (with a `NEW_TOKEN` message) so returning clients can skip this step.

```text
  Client                                Server
  |--- Initial (1200+ bytes) ----------->|
  |<-- Retry (token) --------------------|   "prove you are really there"
  |--- Initial + token ----------------->|
  |<-- handshake continues --------------|   address now validated
```

The tradeoff is that Retry costs one extra round trip, so servers usually turn it on only under pressure. Handshakes also cost CPU for cryptography, so servers still need ordinary rate limits and DDoS protection in front of them.

## 0-RTT replay risk

0-RTT data is sent before the handshake proves anything fresh about the conversation. An attacker who captures that first packet can **replay** it, meaning send an exact copy to the server again. The attacker cannot read or change it, but the server might act on it twice.

For a request like "show me the home page" that does not matter. For a request like "transfer money" or "place order", it could. TLS 1.3 (RFC 8446) and RFC 9001 both warn about this. Defenses:

- Only allow 0-RTT for **idempotent** requests, meaning requests that are safe to repeat (normally `GET` without side effects).
- Servers can reject 0-RTT entirely, or keep a record to detect duplicates.
- HTTP defines a `425 Too Early` status (RFC 8470) so a server can tell the client to retry after the handshake completes.

## Adoption

QUIC and HTTP/3 are mainstream. Every major browser supports HTTP/3, and large providers such as Google, Meta, and Cloudflare serve it widely. As of mid-2026, [W3Techs](https://w3techs.com/technologies/details/ce-http3) measured HTTP/3 on roughly 40% of the websites it surveys. Its share of actual traffic is higher, because the busiest sites tend to be the ones that support it. Treat any figure as a snapshot; it changes over time.

## How to check if a site uses HTTP/3

A server advertises HTTP/3 in one of two ways: an `Alt-Svc` (alternative service) response header, or an **HTTPS record** in DNS (RFC 9460). You can check both yourself:

```bash
# Look for an alt-svc header such as: alt-svc: h3=":443"; ma=86400
curl -sI https://www.cloudflare.com | grep -i alt-svc

# Ask DNS for an HTTPS record (look for alpn="h3" in the answer)
dig www.cloudflare.com HTTPS +short

# If your curl was built with HTTP/3 support, try it directly
curl --http3 -sI https://www.cloudflare.com | head -1
```

In a browser, open the developer tools, go to the Network tab, and enable the **Protocol** column. Requests made over HTTP/3 show `h3`. The first visit often shows `h2`, because the browser only learns about HTTP/3 from that first response.

## What tends to go wrong here

- **Assuming the firewall sees everything.** If UDP 443 is allowed, a chunk of web traffic bypasses tools that only understand TCP. Decide deliberately whether to allow QUIC or force fallback.
- **Blocking UDP 443 and forgetting about it.** Fallback hides the problem, but you lose performance and may break apps that need QUIC.
- **Enabling 0-RTT for everything.** Requests with side effects should never be accepted as 0-RTT data.
- **Thinking QUIC hides the destination.** It hides the content and transport details, but IP addresses are visible, and the server name is recoverable from the first packet unless ECH is in use.
- **Running a QUIC server with no DoS plan.** Use Retry under load and keep rate limiting in place.

## Simple rule

QUIC is TCP plus TLS rebuilt as one encrypted protocol over UDP. It protects users from tampering and reset attacks, but gives defenders less to inspect. Know whether your network allows UDP 443, and only accept 0-RTT for requests that are safe to repeat.

## Related topics

- Background: [The Transport Layer (Layer 4)](../concepts/transport-layer.md)
- Background: [PKI and TLS](../../cryptography/pki-and-tls/README.md)
- The attacks QUIC resists: [TCP Attacks](tcp-attacks.md)
- Amplification and floods: [Denial of Service (DoS and DDoS)](denial-of-service.md)
- What defenders can and cannot see: [Firewalls](firewalls.md) and [IDS, IPS, and Application Firewalls](ids-ips-and-waf.md)
- What still leaks: [Privacy and Anonymity](privacy-and-anonymity.md)
