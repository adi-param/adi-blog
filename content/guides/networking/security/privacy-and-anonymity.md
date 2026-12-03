---
title: 'Privacy and Anonymity'
description: >-
  What encryption hides and what it does not, why a VPN moves trust rather than
  making you anonymous, and how Tor and onion services work.
topic: Networking
group: Network security
order: 116
slug: privacy-and-anonymity
date: '2026-12-04'
---

# Privacy and Anonymity

When you see the padlock in your browser, your traffic is encrypted. That is a big deal, but it is easy to assume it means "nobody can tell what I am doing online." That is not true. Encryption hides the *content* of a conversation, but the network still has to know where every packet is going, and a lot can be learned from that alone.

This page explains what stays hidden and what leaks, then looks at the tools people use to reduce those leaks: Encrypted Client Hello, VPNs, and Tor. It builds on [the network layer](../concepts/network-layer.md) (IP addresses) and [PKI and TLS](../../cryptography/pki-and-tls/README.md) (encryption on the web).

## Four words that sound similar

These terms come up constantly and are often mixed up:

- **Privacy** is control over information about you: who gets to collect it, see it, and share it. Encryption is one privacy tool among many.
- **Anonymity** means you cannot be identified among a group of people. The group is called the **anonymity set**. If a website knows "one of these two million Tor users" sent a request, that user is anonymous within a set of two million. If it knows "one of these three employees", the set is tiny and the anonymity is weak.
- **Unlinkability** means an observer cannot tell whether two things are connected. For example, they cannot tell whether two visits to a website came from the same person, or whether a message sent and a message received belong together.
- **Unobservability** is the strongest: an observer cannot even tell that you are communicating at all.

An analogy: privacy is closing the curtains. Anonymity is wearing the same plain coat as everyone else in a crowd. Unlinkability is changing coats between shops so nobody can follow you from one to the next. Unobservability is nobody seeing you leave the house.

## What TLS protects, and what leaks

**TLS** (Transport Layer Security, the "S" in HTTPS) encrypts the content of your web traffic: the page, the form you submit, your passwords, cookies, and the full URL path. An eavesdropper on the coffee shop Wi-Fi cannot read those.

What TLS does *not* hide:

| What leaks | Why it leaks | What it reveals |
| --- | --- | --- |
| **IP addresses** | Routers need them to deliver packets | Which server you talk to, and roughly where you are |
| **DNS lookups** | Traditional DNS is sent unencrypted | Every site name you look up |
| **SNI** | The browser names the site in the first TLS message | Which website on a shared server you want |
| **Timing** | Packets are sent when you act | When you are active, and patterns of use |
| **Sizes** | Encryption hides content, not length | Often enough to guess which page or video you loaded |

**DNS** (Domain Name System) is the internet's phone book that turns names like `example.com` into IP addresses. Unless you use [encrypted DNS](encrypted-dns.md), anyone on the path can read your lookups.

**SNI** (Server Name Indication) exists because one IP address often hosts many websites. Your browser has to say which one it wants before encryption is set up, so the name has traditionally been sent in plain text.

Watching timing, sizes, and who talks to whom, without reading content, is called **traffic analysis**. It is surprisingly powerful. Studies have repeatedly shown that encrypted traffic to a website can often be matched to specific pages just from the pattern of packet sizes, a technique known as **website fingerprinting**.

```text
  What an observer on your network sees with HTTPS:

  10:02:14  you (203.0.113.7) --> 198.51.100.20   DNS: news.example
  10:02:14  TLS ClientHello, SNI = news.example
  10:02:15  [encrypted] 1.2 KB up, 480 KB down
  10:02:31  [encrypted] 0.8 KB up, 2.1 MB down

  Hidden: which article, what you typed, your cookies.
  Visible: who, when, which site, roughly how much.
```

## Encrypted Client Hello (ECH)

**ECH** (Encrypted Client Hello) closes the SNI leak. The browser sends two "hello" messages, one inside the other. The **outer** hello is visible and names a shared, generic front (for example, a provider's public name used by thousands of sites). The **inner** hello, which names the real site, is encrypted with a public key the browser fetched from DNS.

```text
  Without ECH:  ClientHello { SNI = small-blog.example }       <- visible

  With ECH:     ClientHello { SNI = public.provider.example     <- visible
                              encrypted: { SNI = small-blog.example } }
```

Status as of late 2026:

- ECH is standardised as **RFC 9849** (published March 2026).
- Chrome and Firefox both turned it on by default in 2023. Firefox only uses it when DNS over HTTPS is also on, because the key comes from DNS and an unencrypted lookup would leak the name anyway.
- On the server side, deployment is concentrated at large providers, especially Cloudflare, which enables it for sites it hosts.
- ECH only helps when many sites share the same outer name. If a provider is the only one using a given front, the outer name still reveals a lot.

ECH also has limits. It does not hide IP addresses, and censors can block ECH itself. Russia, for example, began blocking connections that used ECH with Cloudflare's shared outer name in November 2024 (see [Internet Censorship and Circumvention](censorship-and-circumvention.md)).

## Why a VPN shifts trust rather than giving anonymity

A **VPN** (virtual private network) wraps all your traffic in an encrypted tunnel to a VPN server, which then sends it on to the internet. See [VPNs](vpns.md) for how they work.

```text
  Without VPN:   you ---> your ISP sees everything ---> websites see your IP

  With VPN:      you ===encrypted===> VPN provider ---> websites see VPN's IP
                 (ISP sees only "talking to VPN")
```

A VPN does two useful things: it hides your traffic from your local network and ISP, and it hides your real IP address from the websites you visit. But notice who now sees everything: the VPN provider. It knows your real IP address *and* every destination. You have not removed the watcher; you have chosen a different one.

That can be a sensible choice (on untrusted Wi-Fi, for example), but it is **privacy from some parties**, not anonymity. Whether it helps depends entirely on whether you trust the provider more than your ISP, and on what the provider logs. A single hop that knows both ends is a single point of failure.

## Tor: onion routing

**Tor** (originally "The Onion Router") is designed so that no single party knows both who you are and where you are going. It does this by sending your traffic through three volunteer-run servers called **relays**, chosen from a public list.

```text
  you --> [Guard] --> [Middle] --> [Exit] --> website
          entry        relay        relay
```

Your Tor client wraps each message in three layers of encryption, like the layers of an onion. Each relay peels off exactly one layer, learns only the next hop, and passes it on.

| Who | Knows your IP? | Knows the destination? |
| --- | --- | --- |
| Your ISP | Yes | No, only that you use Tor |
| Guard (entry) relay | Yes | No |
| Middle relay | No | No |
| Exit relay | No | Yes |
| Website | No, it sees the exit's IP | Yes (itself) |

A few important details:

- **The exit relay does not encrypt your traffic to the destination.** Tor's own encryption ends at the exit. If you visit a site over plain HTTP, the exit operator can read and modify it. Always use HTTPS on top of Tor; Tor Browser enforces HTTPS-only mode by default.
- **One guard for months.** Your client picks a single primary guard and keeps it for a long period (months), rather than choosing a new entry each time. Why? If you picked a random entry every time, eventually you would pick one run by an attacker. Keeping one guard means you are either unlucky once, or safe for the whole period.
- **Circuits change.** Tor builds new paths (called **circuits**) periodically and separates different websites onto different circuits, which helps with unlinkability.

### The network today

Tor is run by volunteers. According to [Tor Metrics](https://metrics.torproject.org/), in late November 2026 there were about 9,600 public relays and about 2,500 bridges, with roughly 3 million people connecting directly each day plus over 200,000 connecting through bridges. Tor estimates users from directory requests rather than counting individuals, so treat these as approximations.

### Limits of Tor

- **End-to-end timing correlation.** An adversary who can watch both your connection to the guard *and* the exit's connection to the website can match up timing and volume and link you to your destination. Tor does not try to defend against an adversary that sees both ends; that is a known, documented limit.
- **Browser fingerprinting.** Websites can identify a browser by its screen size, fonts, settings, and many small details. Tor Browser tries to make every user look identical, which is why resizing the window or installing add-ons is discouraged.
- **User mistakes.** Logging into a personal account, opening a downloaded document that fetches something outside Tor, or reusing a username links your Tor activity to your real identity. No network design can fix that.
- **Speed.** Three hops run by volunteers are slower than a direct connection.

## Onion services

Normal Tor protects the user but not the website: the site has a public IP address. **Onion services** (formerly called "hidden services") let a server stay anonymous too. Their addresses end in `.onion`. Current addresses are **version 3**: 56 characters long and derived from the service's public key, so the address itself proves you reached the right service. The older, weaker version 2 addresses were retired in 2021.

How a connection is made, at a high level:

1. **The service picks introduction points.** It chooses a few Tor relays and builds circuits to them. These relays agree to pass messages to the service without knowing where it is.
2. **The service publishes a descriptor.** It signs a small record listing its introduction points and stores it in a distributed directory inside the Tor network.
3. **The client looks up the descriptor** using the `.onion` address, and learns the introduction points.
4. **The client picks a rendezvous point.** It chooses a random relay, builds a circuit to it, and gives it a one-time secret.
5. **The client sends an introduction.** Through an introduction point, it sends the service an encrypted message saying "meet me at this rendezvous point, with this secret."
6. **The service connects to the rendezvous point** over its own circuit. The rendezvous relay joins the two circuits together.

```text
  client --[3 hops]--> Rendezvous Point <--[3 hops]-- onion service
     \                                                  /
      +----> Introduction Point ----(introduction)----+
```

Neither side learns the other's IP address, and the traffic is encrypted end to end. Many well known organisations run onion versions of their sites, including news outlets and secure document drop systems such as SecureDrop.

## Who uses Tor

Tor's users are a broad mix. Journalists use it to protect sources, and SecureDrop is built on onion services. Human rights workers and activists use it under governments that monitor them. People in countries that censor the internet use it to reach blocked sites. Ordinary people use it to avoid tracking by advertisers or their ISP. Law enforcement and militaries use it for investigations, and the original research was funded by the US Naval Research Laboratory. Like any privacy tool, it is also used by some people to commit crimes. The anonymity set only works if it is large and diverse.

## What tends to go wrong here

- **Treating HTTPS as invisibility.** It hides content, not who you talk to or when.
- **Treating a VPN as anonymity.** It moves trust to the provider.
- **Using Tor without HTTPS.** The exit can read plain HTTP.
- **Mixing identities.** Logging into a personal account over Tor undoes most of its benefit.
- **Forgetting DNS.** Encrypted web traffic with plain-text DNS still announces every site you visit.

## Simple rule

Encryption hides what you say, not who you talk to. A VPN hides you from your local network by trusting one provider with everything, while Tor splits that knowledge across three relays so no single one sees both ends. Neither can protect you from your own identifying mistakes.

## Related topics

- Background: [The Network Layer (Layer 3)](../concepts/network-layer.md)
- Background: [PKI and TLS](../../cryptography/pki-and-tls/README.md)
- Hiding DNS lookups: [Encrypted DNS: DoT and DoH](encrypted-dns.md)
- Tunnels and trust: [VPNs](vpns.md)
- Proxies in general: [Forward Proxy and Reverse Proxy](../concepts/proxies.md)
- Using these tools against blocking: [Internet Censorship and Circumvention](censorship-and-circumvention.md)
