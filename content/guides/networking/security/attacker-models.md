---
title: 'How Attackers See the Network'
description: >-
  A beginner friendly introduction to network security: why the core internet
  protocols trust everyone, what different kinds of attackers can do, and why
  the safe default is to assume the network is hostile.
topic: Networking
group: Network security
order: 100
slug: attacker-models
date: '2026-12-04'
---

# How Attackers See the Network

The pages in the [OSI model](../concepts/osi-model.md) section explain how data gets from one computer to another. They describe a network where everyone is honest: every device tells the truth about its address, every router passes packets along faithfully, and nobody reads anything that was not meant for them.

The real internet is not like that. Anyone can plug into a coffee shop Wi-Fi, rent a server, or run a router. This section looks at the same layers again, but from the point of view of someone who wants to misuse them, and then explains the defenses that exist for each problem.

This first page sets up the vocabulary used everywhere else in the section: what kinds of attackers exist, what they can and cannot do, and what "secure" actually means on a network.

## Map of this section

Each page focuses on one area. They can be read in order, but each one also stands on its own.

| Page | What it covers |
| --- | --- |
| [ARP Spoofing and Local Network Attacks](arp-spoofing.md) | Tricks on your local network (Layer 2): lying about hardware addresses, fake DHCP servers, and switch defenses |
| [IP Spoofing and BGP Hijacking](ip-spoofing-and-bgp-hijacking.md) | Faking the sender's IP address, and stealing whole blocks of internet addresses through bad routing announcements |
| [RPKI and Route Origin Validation](rpki.md) | How networks cryptographically check who is allowed to announce which addresses |
| [TCP Attacks](tcp-attacks.md) | Forging, resetting, and hijacking TCP connections |
| [DNS Attacks and Defenses](dns-attacks.md) | Poisoning name lookups, and DNSSEC |
| [Encrypted DNS: DoT and DoH](encrypted-dns.md) | Hiding your name lookups from people watching the network |
| [Denial of Service (DoS and DDoS)](denial-of-service.md) | Knocking services offline by overwhelming them |
| [Port Scanning and Attack Surface](port-scanning.md) | How attackers discover what is running, and how to shrink what they can find |
| [Firewalls](firewalls.md) | Filtering traffic by rules |
| [IDS, IPS, and Application Firewalls](ids-ips-and-waf.md) | Spotting and blocking attacks by inspecting traffic |
| [VPNs](vpns.md) | Encrypted tunnels between networks or devices |
| [Zero Trust](zero-trust.md) | Dropping the idea of a trusted "inside" network |
| [QUIC and HTTP/3 Security](quic-and-http3-security.md) | How the newest web transport builds encryption in |
| [Cloud Network Security](cloud-network-security.md) | Security groups, private networks, and common cloud mistakes |
| [Wi-Fi Security](wifi-security.md) | WPA2, WPA3, and wireless specific attacks |
| [Privacy and Anonymity](privacy-and-anonymity.md) | What the network reveals about you, and tools like Tor |
| [Internet Censorship and Circumvention](censorship-and-circumvention.md) | How networks block content, and how people get around it |

## Why the core protocols trust everyone

Most of the protocols that run the internet were designed in the 1970s and 1980s, when the network connected a small number of universities and research labs. The people on it mostly knew each other. The design goal was to make the network work at all, and to keep working if parts of it failed. Stopping a malicious participant was not a priority.

The result is that many core protocols have no **authentication**. Authentication means proving who you are, the way showing an ID card proves your identity. Without it, a message simply claims to be from someone, and the receiver believes it.

| Protocol | Layer | What it trusts without checking |
| --- | --- | --- |
| Ethernet | Layer 2 | The source MAC address (hardware address) written in each frame |
| ARP (Address Resolution Protocol) | Layer 2 | Any reply saying "this IP address belongs to this MAC address" |
| IP (Internet Protocol) | Layer 3 | The source IP address written in each packet |
| BGP (Border Gateway Protocol) | Between networks | A network's claim that it can reach a block of addresses |
| UDP (User Datagram Protocol) | Layer 4 | The source address and port of each datagram, since there is no handshake |
| DNS (Domain Name System) | Layer 7 | Any answer that matches the question it asked |

A helpful analogy is the paper envelope. You can write any return address you like on an envelope, and the postal service will still deliver it. The recipient has no way to know from the envelope alone whether it really came from where it says. Most internet packets are envelopes like this.

Fixing this after the fact is hard. Billions of devices already speak these protocols, and changing all of them at once is impossible. So most defenses are either added on top (like encryption at a higher layer), deployed gradually (like [RPKI](rpki.md) for BGP), or enforced at specific choke points (like a switch checking ARP messages).

## Where the attacker sits: on-path and off-path

The single most important question about any network attacker is: **where are they, relative to your traffic?**

An **on-path attacker** sits somewhere your packets actually pass through. This could be a compromised router, a malicious Wi-Fi hotspot, someone on the same local network who has tricked your device into sending traffic through them, or the internet provider itself. The older name for this is **man-in-the-middle** (MITM). Because your packets flow through them, an on-path attacker can:

- **Read** everything that is not encrypted.
- **Modify** packets before passing them on.
- **Drop** packets so they never arrive.
- **Inject** new packets that look like part of the conversation, because they can see exactly what a valid packet should look like.

An **off-path attacker** is somewhere else on the internet. They cannot see your traffic at all. What they can do is send packets toward you or toward the server you talk to, often with a forged source address (this is called **spoofing**). They have to guess the details that make a packet look legitimate, such as port numbers and sequence numbers, without ever seeing the real ones.

```text
   On-path attacker                      Off-path attacker

   You ---> [Attacker] ---> Server       You -----------------> Server
              reads, edits,                         ^
              drops, injects                        |  forged packets,
                                                    |  must guess details
                                               [Attacker]
```

Off-path attacks are harder, but they matter because almost anyone on the internet is off-path relative to you. Much of the security work in protocols like TCP and DNS is about making the off-path attacker's guessing game hopeless. The [TCP Attacks](tcp-attacks.md) and [DNS Attacks and Defenses](dns-attacks.md) pages show this in detail.

## Passive and active attackers

A second way to describe attackers is by what they do.

A **passive attacker** only watches. They record traffic and read it, but they never send anything. This is sometimes called **eavesdropping** or **sniffing**. Passive attacks are very hard to detect, because nothing about the network changes. A person running a packet capture on an open Wi-Fi network is a passive attacker.

An **active attacker** sends, changes, or blocks traffic. Forging a packet, redirecting traffic, or flooding a server are all active attacks. Active attacks are more powerful, but they leave traces that defenders can sometimes spot.

The two descriptions combine. An on-path attacker can be passive (just reading) or active (editing). An off-path attacker is almost always active, because they cannot see anything to passively record.

## What "secure" means: confidentiality, integrity, availability

Security people describe their goals with three words, often abbreviated **CIA** (nothing to do with the intelligence agency):

- **Confidentiality**: only the intended people can read the data. An eavesdropper reading your password on open Wi-Fi breaks confidentiality.
- **Integrity**: the data arrives exactly as it was sent, and from who it claims to be from. An attacker changing a bank account number inside a message, or forging a packet, breaks integrity.
- **Availability**: the service is reachable when you need it. Flooding a website until it goes offline breaks availability.

Different attacks target different goals:

| Attack | Mainly breaks |
| --- | --- |
| Sniffing unencrypted traffic | Confidentiality |
| ARP spoofing, DNS poisoning, BGP hijacking | Integrity (and often confidentiality as a result) |
| TCP reset injection | Availability |
| Denial of service floods | Availability |

Encryption is good at protecting confidentiality and integrity. It does very little for availability: an attacker who can drop your packets can always stop your connection, even if they cannot read it. That is why [denial of service](denial-of-service.md) needs its own set of defenses.

## Assume the network is hostile

Put all of this together and a practical rule appears. You usually cannot control who else is on the network, which routers your packets cross, or whether someone along the way is lying. So the safe default is to **assume the network is hostile** and protect the data itself instead.

The main tool for that is **TLS** (Transport Layer Security), the protocol behind the padlock in your browser and the "S" in HTTPS. TLS gives you:

- **Encryption**, so an on-path attacker cannot read the content (confidentiality).
- **Integrity checks**, so any change to the data is detected and the connection fails instead of silently accepting it.
- **Server authentication through certificates**, so you know you are talking to the real website and not an impostor who redirected your traffic.

That last point is what makes TLS so powerful against network attacks. Even if an attacker wins at a lower layer, for example by poisoning DNS or spoofing ARP so your traffic goes to them, they cannot present a valid certificate for the real site. The browser notices and refuses. How certificates and the trust system behind them work is covered in [PKI and TLS](../../cryptography/pki-and-tls/README.md).

TLS does not fix everything. It hides the content but not who you are talking to: your IP address, the server's IP address, the timing and size of your traffic, and often the site name are still visible. It also cannot stop an attacker from simply dropping your packets. The later pages on [privacy](privacy-and-anonymity.md), [VPNs](vpns.md), and [zero trust](zero-trust.md) build on this idea.

## What tends to go wrong here

- **Trusting the local network.** Treating anything on the office or home network as safe. One compromised laptop on that network is now an on-path attacker for its neighbors.
- **Encrypting only the login page.** Protecting the password but sending everything else in plain text, which leaves session cookies and data exposed.
- **Clicking through certificate warnings.** A certificate warning is often the only visible sign that an attack at a lower layer succeeded. Ignoring it throws away TLS's protection.
- **Thinking encryption means availability.** Encrypted connections can still be cut off or flooded.
- **Assuming an attacker must be nearby.** Off-path attackers can be anywhere in the world, and on-path positions include internet providers and anyone controlling a router along the route.

## Simple rule

Most network protocols believe whatever they are told, so anyone on the path can read and change traffic, and anyone off the path can try to forge it. Assume the network is hostile, and protect the data itself with encryption and authentication such as TLS.

## Related topics

- Start here: [OSI Model](../concepts/osi-model.md)
- Local network attacks: [ARP Spoofing and Local Network Attacks](arp-spoofing.md)
- Forged connections: [TCP Attacks](tcp-attacks.md)
- Name lookup attacks: [DNS Attacks and Defenses](dns-attacks.md)
- Certificates and encryption: [PKI and TLS](../../cryptography/pki-and-tls/README.md)
- Cryptography basics: [Cryptography overview](../../cryptography/overview/README.md)
