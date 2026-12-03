---
title: 'DNS Attacks and Defenses'
description: >-
  How attackers trick, poison, and hijack the Internet's naming system, and the
  defenses (from random port numbers to DNSSEC) that make those tricks harder.
topic: Networking
group: Network security
order: 105
slug: dns-attacks
date: '2026-12-04'
---

# DNS Attacks and Defenses

Almost everything you do online starts with a name. Before your browser can load `bank.example`, it has to ask the **DNS** (Domain Name System) which numeric IP address that name belongs to. The [Application layer page](../concepts/application-layer.md) introduces DNS as the Internet's phone book. This page is about what happens when someone tampers with that phone book.

If an attacker can make your computer believe that `bank.example` lives at *their* address, every later step (the connection, the page, the login form) goes to the wrong place. That is why DNS is one of the most attacked parts of the Internet, and why it has collected so many defenses over the years.

## A quick recap of how DNS works

A few pieces work together to answer a lookup:

- A **stub resolver** is the small piece of software inside your device that asks the question. It does not do the hard work itself.
- A **recursive resolver** (often just called a **resolver**) does the legwork on your behalf. It is usually run by your internet provider, your employer, or a public service such as Google, Cloudflare, or Quad9.
- An **authoritative server** is the official source of answers for a particular domain. The owner of `bank.example` decides what its authoritative server says.
- The **root servers** sit at the top of the naming tree. There are 13 root server *identities*, named with the letters A through M, run by 12 independent organizations. Each identity is served by many copies around the world using **anycast** (the same address announced from many places, so you reach the nearest copy). Together they ran around 2,000 instances as of late 2025.
- **TLD servers** (top level domain servers) handle the endings such as `.com`, `.org`, or `.uk`.

When the resolver does not already know the answer, it walks down the tree:

```text
  Your device        Recursive resolver                  Servers
  |--- "bank.example?" ->|                                       |
  |                      |--- "bank.example?" ---------> Root     |
  |                      |<-- "ask the .example servers" -        |
  |                      |--- "bank.example?" ---------> TLD      |
  |                      |<-- "ask ns1.bank.example" ----         |
  |                      |--- "bank.example?" ---------> Authoritative
  |                      |<-- "203.0.113.10" ------------         |
  |<-- "203.0.113.10" ---|                                        |
```

The resolver then **caches** (remembers) the answer for a period chosen by the domain owner called the **TTL** (time to live), measured in seconds. Caching makes DNS fast, but it also means one bad answer can be remembered and handed out to thousands of users.

Answers come as **records**, each with a type. The ones you will see on this page:

| Record | What it holds |
| --- | --- |
| `A` | An IPv4 address for a name |
| `AAAA` | An IPv6 address for a name |
| `NS` | Which servers are authoritative for a domain |
| `CNAME` | "This name is an alias for that other name" |
| `MX` | Which servers receive email for the domain |
| `TXT` | Free text, often used to prove domain ownership |

## Why DNS matters so much for security

Many security decisions quietly trust names. Your browser's **same-origin policy** (the rule that a script from one website cannot read data from another website) decides what counts as "the same site" based largely on the hostname. Email servers look up `MX` records to decide where to deliver mail. Certificate authorities often check a `TXT` record or a web page at a name before issuing a certificate for it.

So if an attacker controls what a name resolves to, they can sometimes redirect email, collect passwords on a look-alike site, or even get a valid certificate issued. HTTPS limits the damage for websites (see [PKI and TLS](../../cryptography/pki-and-tls/README.md)), because a fake server usually cannot present a valid certificate for the real name. But not everything uses HTTPS, and DNS attacks have been used to get certificates too.

## Cache poisoning and spoofing

**DNS spoofing** means sending a fake DNS answer and getting it accepted. **Cache poisoning** is when that fake answer is stored in a resolver's cache, so it is handed out to everyone who asks until the TTL runs out.

Classic DNS runs over UDP (see the [Transport layer page](../concepts/transport-layer.md)), which has no handshake. The resolver sends a question and accepts the first answer that looks like it matches. An **off-path attacker** (someone who cannot see the traffic but can send packets with a forged source address, as described in [How Attackers See the Network](attacker-models.md)) tries to win a race: get a forged answer to the resolver before the real one arrives.

To be accepted, the forged answer must match the question in a few ways:

- The same question (name and record type).
- The same **query ID**, a 16 bit number the resolver puts in every question. That gives 65,536 possible values.
- The same UDP **port** the question was sent from, and sent "from" the right server's IP address.

In the early days, resolvers used a fixed or predictable source port, so the query ID was the only real secret. Guessing one of 65,536 values is not hard if you can send many forged answers quickly.

There was an even older problem. DNS answers can include extra "helpful" records in an **additional section**. Early resolvers cached everything they were given, so a malicious server answering a question about its own domain could slip in a fake record for an unrelated domain. **Bailiwick checking** fixed this: a resolver only accepts records that fall within the zone the responding server is responsible for. A server for `evil.example` is not allowed to tell you anything about `bank.example`.

## The Kaminsky attack (2008)

Before 2008, defenders took some comfort from caching. If the attacker lost the race, the real answer was now cached and they had to wait until the TTL expired (possibly a day) to try again.

In 2008 security researcher Dan Kaminsky showed a way around that. Conceptually:

1. The attacker causes the resolver to look up a name that has never been asked before, such as `random1.bank.example`. Nothing is cached, so the resolver must ask the bank's servers.
2. The attacker floods forged answers. Instead of only answering for `random1`, each forged answer also says, in effect, "by the way, the authoritative server for all of `bank.example` is at the attacker's address."
3. If the race is lost, the attacker simply tries `random2.bank.example`, then `random3`, and so on. There is no waiting for a TTL, so the attacker gets unlimited fresh races.

Because the forged records were about `bank.example` itself, they passed bailiwick checks. Once one forged answer wins, the attacker controls the whole domain in that resolver's cache. Vendors released coordinated patches in July 2008, one of the largest coordinated fixes the Internet had seen.

## Defenses against poisoning

**Source port randomization.** The main 2008 fix was to send each question from a random UDP port. An attacker now has to guess the port as well as the query ID. That adds up to about 16 more bits of unpredictability, though in practice somewhat less, because not every port number is available. It turns a race that took seconds into one that would need an enormous number of forged packets.

**0x20 encoding (case randomization).** DNS names are not case sensitive, but servers generally copy the question back exactly. A resolver can ask for `bAnK.ExAmPlE` with a random mix of upper and lower case and reject any answer that does not repeat the same mix. Each letter adds roughly one more bit to guess. Some servers do not preserve case, so resolvers that use this need fallbacks.

**Bailiwick checking** (described above) and refusing to let new answers overwrite trusted cached records.

**DNS cookies** (RFC 7873) let a client and server exchange small tokens so that a forged answer from someone who never saw the earlier exchange can be spotted.

**DNSSEC**, covered below, solves the problem differently: instead of making answers hard to guess, it makes them impossible to forge without a secret key.

### SAD DNS (2020)

Source port randomization only works if the port stays secret. In 2020, researchers from UC Riverside and Tsinghua University published **SAD DNS** (Side channel AttackeD DNS). They showed that a shared limit on certain error messages in operating systems (ICMP "port unreachable" replies) could be used as a **side channel**, an indirect clue that leaks information. By watching how that limit behaved, an attacker could work out which port the resolver was using, bringing the problem back to guessing just the 16 bit query ID.

Operating systems responded, for example Linux randomized the error message rate limit, and resolver operators adjusted their configurations. The broader lesson: guessing-based defenses can be quietly weakened, which is one argument for cryptographic protection like DNSSEC.

## DNS rebinding

**DNS rebinding** attacks the devices on *your* network rather than DNS servers. It abuses the fact that the same-origin policy trusts names, not addresses.

```text
  1. You visit attacker.example
     DNS says: attacker.example -> 203.0.113.50 (attacker's server), TTL = 1 second
     Page loads a script from the attacker.

  2. Script waits, then talks to attacker.example again.
     DNS now says: attacker.example -> 192.168.1.1 (your router)

  3. Browser thinks: "same name, same origin, allowed."
     Script is now talking to your router from inside your network.
```

The browser still believes it is talking to `attacker.example`, so the script is allowed to read responses. That lets an outside website poke at routers, printers, smart home hubs, or development servers on `localhost` that assumed "only people on my network can reach me."

Defenses:

- **Check the Host header.** A local web service should reject requests whose `Host` header is not a name it expects (such as its own IP or `router.local`). A rebinding request still says `Host: attacker.example`.
- **Require real authentication.** Never treat "the request came from inside the network" as proof of who someone is.
- **Filter private addresses at the resolver.** Many resolvers and home routers can refuse to pass along public DNS answers that point to private ranges like `192.168.0.0/16` or `127.0.0.1` (for example dnsmasq's `--stop-dns-rebind` or Unbound's `private-address` setting).
- **Browser protections.** Browsers have been adding rules that limit public websites from sending requests to private network addresses. Coverage varies by browser and version, so do not rely on it alone.

## Hijacking at the registrar, provider, or router

Some attacks skip the race entirely and change the records at the source.

- **Registrar and DNS provider hijacking.** A **registrar** is the company where a domain is registered. Whoever controls that account can change which authoritative servers a domain uses. In 2018 and 2019, Cisco Talos reported two state-linked campaigns: **DNSpionage** and **Sea Turtle**. Sea Turtle compromised at least 40 organizations in 13 countries, in part by breaking into registrars and registries, then pointing victims' domains at attacker servers to capture logins and obtain certificates. In January 2019 the US CISA (Cybersecurity and Infrastructure Security Agency) issued Emergency Directive 19-01 ordering federal agencies to audit their DNS records and add multi-factor authentication to DNS accounts.
- **Router hijacking.** Home routers tell your devices which resolver to use. Malware or weak admin passwords can let an attacker change that setting, sending every device in the house to a malicious resolver.

Defenses here are account security rather than packet tricks: strong unique passwords and multi-factor authentication on registrar and DNS accounts, a **registry lock** (a service that requires manual, out-of-band confirmation before important changes), monitoring for unexpected record changes, **Certificate Transparency** logs to spot certificates issued for your names, and changing default router passwords.

## DNSSEC

**DNSSEC** (DNS Security Extensions, RFCs 4033 to 4035) adds digital signatures to DNS records. It does not hide anything; it proves that an answer really came from the domain owner and was not changed along the way. The [cryptography overview](../../cryptography/overview/README.md) explains signatures if they are new to you.

### How the signing works

- The domain owner signs each set of records. The signatures are stored in **RRSIG** records.
- The public key needed to check those signatures is published in a **DNSKEY** record.
- To make that key trustworthy, the parent zone (for example `.example`) publishes a **DS** (delegation signer) record, which is a fingerprint of the child's key, and signs it with the parent's own key.

### The chain of trust

```text
  Root zone key (built into validating resolvers as the "trust anchor")
     |  signs DS for .example
     v
  .example key
     |  signs DS for bank.example
     v
  bank.example key
     |  signs the A record
     v
  bank.example A 203.0.113.10   (verified)
```

A **validating resolver** follows this chain from the root down. If any signature fails, it refuses the answer, and the user typically sees a lookup failure rather than a forged address. DNSSEC can also prove that a name does *not* exist (using NSEC or NSEC3 records), so attackers cannot forge "no such domain" answers either. The root zone has been signed since 2010, and its top level key was replaced in a planned rollover that began in October 2026.

### What DNSSEC does and does not protect

| Protects against | Does not protect against |
| --- | --- |
| Forged answers and cache poisoning, when the resolver validates | Someone reading your DNS queries (no encryption) |
| Tampering with records in transit between servers | An attacker who takes over the registrar account and changes or removes the keys |
| Forged "this name does not exist" answers | Tampering between your device and the resolver, unless your device validates too |
| | Domains that are not signed in the first place |

### Adoption

Adoption is uneven. On the validation side, APNIC measurements put the share of Internet users behind DNSSEC validating resolvers at roughly 40% in late 2026, with large public resolvers accounting for much of that. On the signing side, many TLDs are signed, but the share of individual domains that are signed varies widely by TLD and country. Supporters point to strong protection against forgery; critics point to operational complexity, outages caused by expired or mismatched keys, and larger responses that can be abused for amplification (see [Denial of Service](denial-of-service.md)). Both points are accurate, and many operators combine DNSSEC with other measures.

DNSSEC is about the *integrity* of the data. If your concern is *privacy*, that is, who can see which names you look up, see [Encrypted DNS: DoT and DoH](encrypted-dns.md).

## What tends to go wrong here

- Home routers and IoT devices that trust anyone on the local network, leaving them open to rebinding.
- Registrar accounts protected only by a password, often shared or reused.
- Open resolvers left reachable from the whole Internet, which are easier to poison and are abused for floods.
- DNSSEC turned on and then forgotten, until a key expires and the whole domain stops resolving for validating users.
- Assuming HTTPS makes DNS irrelevant. It helps a lot, but DNS hijacking has been used to obtain real certificates.

## Simple rule

Whoever controls the answer to "where is this name?" controls where your traffic goes. Protect the answer with randomness and DNSSEC, protect the source with locked down registrar accounts, and never let a local device trust a request just because of the name it arrived on.

## Related topics

- [The Application layer](../concepts/application-layer.md)
- [Encrypted DNS: DoT and DoH](encrypted-dns.md)
- [IP Spoofing and BGP Hijacking](ip-spoofing-and-bgp-hijacking.md)
- [How Attackers See the Network](attacker-models.md)
- [Denial of Service (DoS and DDoS)](denial-of-service.md)
- [PKI and TLS](../../cryptography/pki-and-tls/README.md)
