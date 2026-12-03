---
title: 'IDS, IPS, and Application Firewalls'
description: >-
  How intrusion detection and prevention systems, next generation firewalls,
  and web application firewalls look inside traffic for attacks, and why
  encryption makes that harder.
topic: Networking
group: Network security
order: 110
slug: ids-ips-and-waf
date: '2026-12-04'
---

# IDS, IPS, and Application Firewalls

A classic [firewall](firewalls.md) checks addresses and ports: who is talking to whom, and on which service. It does not look at what is actually being said. An attack against a web server arrives on port 443, exactly like a normal visitor, so a port based firewall has to let it in.

The tools on this page look deeper. They inspect the content and behavior of traffic, often up to Layer 7 (the [application layer](../concepts/application-layer.md)), to spot attacks that look ordinary from the outside.

## IDS vs IPS

An **IDS** (Intrusion Detection System) watches traffic and raises an **alert** when it sees something suspicious. It does not block anything. A good picture is a security camera with a motion alarm: it tells you something happened, and a person decides what to do.

An **IPS** (Intrusion Prevention System) does the same analysis but can also **block** the traffic it judges malicious. That is the guard who can actually stop someone at the door.

The difference comes from where the system sits:

```text
  IDS (passive, out of band)

  Internet ---- switch ---- servers
                  |
                  | copy of traffic (SPAN port or network tap)
                  v
                 IDS  --> alerts


  IPS (inline)

  Internet ---- IPS ---- servers
                 |
            every packet passes through; bad ones are dropped
```

- A **network tap** is a small hardware device that copies traffic from a cable. A **SPAN port** (Switched Port Analyzer, also called port mirroring) is a switch feature that sends a copy of traffic to another port. Either way, the IDS sees a copy, so if it crashes or runs slowly, real traffic is unaffected.
- An IPS sits **inline**, meaning traffic must pass through it. It can block attacks, but it also adds delay, and if it fails or wrongly blocks something, real users are affected. Many IPS devices can be set to "fail open" (let traffic through if the device breaks) or "fail closed" (block everything), which is a tradeoff between availability and safety.

Many products can run in either mode, and teams often start in detection mode to tune the rules before turning on blocking.

## How detection works

### Signature based detection

**Signature based** (or rule based) detection compares traffic against a list of known attack patterns, much like antivirus software compares files against known malware. A signature might say "a request containing this exact byte sequence that matches a known exploit."

It is precise for known attacks and easy to explain ("this alert fired because of rule X"). It cannot catch attacks nobody has written a signature for yet, and small changes to an attack can sometimes slip past.

### Anomaly based detection

**Anomaly based** detection first learns what normal looks like on a network, then flags things that differ: a server suddenly sending far more data than usual, a workstation talking to hundreds of other machines, logins at unusual hours. It can catch new attacks, but "unusual" is not the same as "malicious," so it tends to produce more noise.

### False positives and false negatives

- A **false positive** is an alert for something harmless. Too many of these and analysts start ignoring alerts, a problem known as **alert fatigue**.
- A **false negative** is a real attack that produced no alert. These are worse, because nobody knows they happened.

Tuning a detection system is a constant balance between the two. For an IPS, a false positive means blocking a legitimate user, so IPS rules are usually tuned more conservatively than IDS rules.

## Snort, Suricata, and Zeek

Three widely used open source tools:

| Tool | Background | Main style |
|---|---|---|
| **Snort** | Created by Martin Roesch in 1998, now developed by Cisco (Snort 3 is the current major version) | Signature based IDS/IPS with a large rule ecosystem |
| **Suricata** | Developed by the Open Information Security Foundation (OISF), first released around 2010 | Signature based IDS/IPS, largely compatible with Snort rule syntax, designed for multithreaded performance, also produces detailed protocol logs |
| **Zeek** | Formerly called Bro, renamed Zeek in 2018 | Network security monitor: turns traffic into structured logs (connections, DNS queries, HTTP requests, TLS handshakes) and runs scripts over them, rather than mainly matching signatures |

A useful way to remember it: Snort and Suricata mostly answer "did something match a known bad pattern?" Zeek mostly answers "what happened on the network?", producing a detailed record you can search later during an investigation. Many teams run Suricata and Zeek side by side.

## Reading a simple rule

Here is a harmless example rule in the syntax shared by Snort and Suricata. It alerts when someone from outside tries to start a Telnet connection to an inside machine. Telnet (port 23) is an old remote login protocol that sends passwords unencrypted, so an attempt to reach it is worth noticing.

```text
alert tcp $EXTERNAL_NET any -> $HOME_NET 23 (msg:"Inbound Telnet connection attempt"; flags:S; sid:1000001; rev:1;)
```

Piece by piece:

| Part | Meaning |
|---|---|
| `alert` | The action. Other actions include `drop` (block, in IPS mode) and `pass` (ignore). |
| `tcp` | Only look at TCP traffic. |
| `$EXTERNAL_NET any` | Source: any address outside our network, from any port. These variables are defined in the configuration file. |
| `->` | Direction: from source to destination. |
| `$HOME_NET 23` | Destination: our own network, port 23. |
| `msg:"..."` | The text that appears in the alert. |
| `flags:S` | Only match packets with the SYN flag set, which is the first packet of a TCP handshake (see [the transport layer](../concepts/transport-layer.md)). |
| `sid:1000001` | A unique signature ID. Numbers of one million and above are reserved for local, custom rules. |
| `rev:1` | The revision number of this rule, increased each time it is edited. |

Real rules often add content matching (look for specific bytes in the payload) and thresholds (only alert after N matches), but the structure is the same: a header saying which traffic to consider, then options saying what to look for.

## SIEM in one paragraph

An IDS is one of many sources of security events. Firewalls, servers, cloud services, and login systems all produce logs too. A **SIEM** (Security Information and Event Management) system collects these logs in one place, normalizes them into a common format, and lets analysts search and correlate them. For example, it can connect "IDS saw a suspicious request to server A" with "server A then made an unusual outbound connection" and "a new admin account was created on server A," which together tell a much clearer story than any one alert.

## Next generation firewalls

A **next generation firewall** (NGFW) is a marketing term for a firewall that combines classic port filtering with deeper inspection. Common features:

- **Application awareness**: identifying the application from the traffic itself, not just the port. A rule can say "allow web browsing but block file sharing apps," even when both use port 443.
- **User identity**: tying traffic to a user account (often through the company directory) so rules can say "the finance group may reach the accounting system," instead of listing IP addresses.
- **Built in IPS** and often URL filtering and malware scanning.

The tradeoff is that this deeper inspection costs processing power and usually requires decrypting traffic (see TLS inspection below) to work fully.

## Web application firewalls

A **WAF** (Web Application Firewall) specializes in HTTP traffic to web applications. It sits in front of a website, often as a [reverse proxy](../concepts/proxies.md) or a cloud service, and inspects each request for patterns typical of web attacks.

A widely used open source rule set is the **OWASP Core Rule Set** (CRS), maintained under OWASP (the Open Worldwide Application Security Project) and commonly run with engines such as ModSecurity or Coraza. It looks for patterns such as:

- **SQL injection** (SQLi): input crafted to change a database query, such as quote characters followed by SQL keywords in a form field.
- **Cross site scripting** (XSS): input that tries to sneak `<script>` tags or JavaScript into a page other users will view.
- **Path traversal**: sequences like `../` trying to read files outside the web folder.
- Known scanner tools, protocol violations, and requests that look like remote command execution.

CRS uses **anomaly scoring**: each matching rule adds points, and the request is blocked only if the total crosses a threshold. It also has **paranoia levels**, where higher levels catch more attacks but produce more false positives.

### What a WAF cannot do

- It sees patterns, not meaning. It cannot know that user 42 should not be able to view user 43's invoice (a broken access control bug), because that request looks perfectly normal.
- Attackers look for **bypasses**, such as unusual encodings, that the rules do not recognize.
- It does not fix the underlying bug. A WAF buys time and blocks common noise, but the real fix is in the application code, for example using parameterized database queries.

## TLS inspection

Most traffic today is encrypted with TLS (see [PKI and TLS](../../cryptography/pki-and-tls/README.md)). An IDS, NGFW, or WAF that only sees encrypted bytes cannot inspect the content. **TLS inspection** (also called TLS interception or "break and inspect") solves this in managed environments.

```text
  Laptop                       Inspection proxy                  Website
    |--- TLS (cert signed by ---->|                                  |
    |    company's own CA)        |--- separate TLS session -------->|
    |                             |    (real certificate checked     |
    |                             |     by the proxy)                |
    |          traffic is decrypted, inspected, re-encrypted         |
```

1. The company installs its own **root certificate** (a certificate authority, or CA) on every managed device, so those devices trust certificates the company issues.
2. When a laptop connects to a website, the proxy intercepts the connection and presents a certificate for that website, generated on the fly and signed by the company CA. The laptop accepts it.
3. The proxy opens its own TLS connection to the real website, checks the real certificate, and passes data between the two connections, inspecting it in the middle.

Tradeoffs to understand:

- **Visibility**: the organization can scan for malware and data leaks in traffic it otherwise could not see.
- **Privacy**: everything, including personal banking or health sites, becomes readable by the proxy. Many organizations exclude such categories, and laws in some places restrict this.
- **Security risk**: the proxy becomes a high value target, and the laptop now relies on the proxy to validate certificates correctly. Academic research (for example Durumeric and others, "The Security Impact of HTTPS Interception," 2017) found that many interception products weakened the security of the connections they handled.
- **Breakage**: applications that use **certificate pinning** (expecting one specific certificate) refuse the substituted certificate and stop working.

This only works on devices the organization controls. On an unmanaged device, the substituted certificate produces a browser warning, which is exactly what TLS is designed to do.

## When encryption limits visibility

Even without decrypting, defenders can learn from **metadata**, the information around the content: who talked to whom, when, how much data, and details of the TLS handshake. Encryption keeps shrinking this. TLS 1.3 encrypts the server's certificate, and **Encrypted Client Hello** (ECH) hides the website name that used to be visible. [Encrypted DNS](encrypted-dns.md) hides DNS lookups from the local network.

One metadata approach that remains is **TLS fingerprinting**. The first message a client sends (the ClientHello) lists the TLS versions, cipher suites, and extensions it supports, and different software tends to produce different combinations. **JA3** (published by Salesforce researchers in 2017) turns these into a short hash. A piece of malware often produces a distinctive fingerprint even though its traffic is encrypted. When Chrome began randomizing the order of its TLS extensions in early 2023, JA3 hashes for Chrome became unstable. **JA4**, released by FoxIO in 2023, sorts the values first so the fingerprint stays stable, and is part of a wider "JA4+" family for other protocols. Fingerprints are hints, not proof: different programs can share one, and attackers can imitate a common browser's fingerprint.

## What tends to go wrong here

- **Deploying in blocking mode on day one**, before tuning, so legitimate users get blocked and the system is turned off in frustration.
- **Never tuning**, so analysts drown in false positives and miss the real alert.
- **Placing sensors where they cannot see** the traffic that matters, such as only at the internet edge when attacks move between internal servers.
- **Treating a WAF as a fix** for a vulnerable application rather than as a temporary shield.
- **Inspecting TLS without excluding sensitive categories** or without keeping the inspection device patched.

## Simple rule

Firewalls decide who may talk; IDS, IPS, and WAFs look at what is being said. Detection only helps if someone tunes the rules and reads the alerts, and the more traffic is encrypted, the more you rely on metadata or on inspection points you control.

## Related topics

- The basics first: [Firewalls](firewalls.md)
- Where web traffic is proxied: [Proxies](../concepts/proxies.md)
- How TLS and certificates work: [PKI and TLS](../../cryptography/pki-and-tls/README.md)
- Hidden DNS: [Encrypted DNS: DoT and DoH](encrypted-dns.md)
- Detecting reconnaissance: [Port Scanning and Attack Surface](port-scanning.md)
- Not trusting the network at all: [Zero Trust](zero-trust.md)
