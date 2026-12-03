---
title: 'Port Scanning and Attack Surface'
description: >-
  How attackers (and defenders) discover which services a machine exposes,
  why exposed services get found within minutes, and how to measure what your
  own systems reveal to the internet.
topic: Networking
group: Network security
order: 108
slug: port-scanning
date: '2026-12-04'
---

# Port Scanning and Attack Surface

A server usually runs several programs that listen for connections, each on its own **port** (a number that identifies a program on a machine, explained in [the transport layer](../concepts/transport-layer.md)). Some of those programs are meant to be reached from the internet, like a website on port `443`. Others, like a database or a file sharing service, were only ever meant for internal use but end up reachable by accident.

**Port scanning** is the process of sending probes to a machine's ports to find out which ones are listening. Attackers do it to find targets. Defenders do it to find their own mistakes before attackers do. The set of everything reachable from outside is called your **attack surface**: every listening service is a door that someone might try to open.

## Open, closed, and filtered ports

From the outside, a scanner sorts each port into one of three main states:

| State | What it means | What the scanner sees |
|---|---|---|
| **Open** | A program is listening and accepts connections | A positive reply (for TCP, a SYN+ACK) |
| **Closed** | The machine is reachable, but nothing listens on this port | A refusal (for TCP, an RST, short for "reset") |
| **Filtered** | Something, usually a firewall, is blocking the probe | No reply at all, or an ICMP "unreachable" error |

A useful analogy is knocking on apartment doors. Open means someone answers. Closed means a voice says "nobody here by that name". Filtered means a security guard in the lobby stops you before you reach the door, so you cannot tell whether anyone is home.

Closed and filtered both mean "you cannot use this service", but they reveal different things. A closed port proves the machine exists. A filtered port reveals less, which is why many firewalls silently drop rather than refuse (see [Firewalls](firewalls.md)).

## How scanning works

### TCP SYN scan

The most common technique uses the first step of the TCP three way handshake. The scanner sends a **SYN** (the "I want to connect" message) and looks at what comes back:

```text
  Scanner                            Target port 22
  |--- SYN ----------------------------->|
  |<-- SYN+ACK --------------------------|   -> port is OPEN
  |--- RST ----------------------------->|   (scanner hangs up, no full connection)

  Scanner                            Target port 23
  |--- SYN ----------------------------->|
  |<-- RST ------------------------------|   -> port is CLOSED

  Scanner                            Target port 3389
  |--- SYN ----------------------------->|
  |        (silence, timeout)            |   -> port is FILTERED
```

This is sometimes called a **half-open scan**, because the scanner never completes the handshake. It is fast and cheap, since the scanner does not have to keep track of full connections.

A **connect scan** completes the whole handshake using the operating system's normal connection function. It is slower and more visible in logs, but works without special privileges.

### UDP probes

UDP (User Datagram Protocol) has no handshake, so there is no standard "yes" reply. Many UDP services simply ignore a packet they do not understand. Scanners therefore send a message that a specific service would answer, such as a real DNS query to port `53`. If an answer comes back, the port is open. If an ICMP "port unreachable" comes back, it is closed. If nothing comes back, the scanner cannot be sure whether the port is open and silent or filtered. UDP scanning is slower and less certain than TCP scanning for this reason.

### Banner grabbing and service detection

Knowing a port is open is only the start. **Banner grabbing** means connecting and reading the first thing the service says. Many services announce themselves: an SSH (Secure Shell) server sends a line naming its software and version, and a web server often includes a `Server:` header. Scanners also send carefully chosen probes and compare the responses with a database of known software, a process called **service and version detection**.

This matters because attackers rarely care that "port 22 is open". They care that "port 22 runs an old SSH version with a known vulnerability".

## Vertical and horizontal scanning

There are two broad shapes of scan:

- A **vertical scan** probes many ports on one host (or a few hosts). The question is "what is running on this machine?" The classic tool is **Nmap**, a free, long-established scanner that supports all the techniques above plus service detection and operating system guessing.
- A **horizontal scan** probes one port (or a few) across a huge number of hosts. The question is "which machines on the internet run this service?" Tools such as **ZMap** and **masscan** are built for this. They skip the bookkeeping of ordinary scanners and send probes as fast as the network link allows.

```text
  Vertical (Nmap)                 Horizontal (ZMap, masscan)

  one host                        port 3389 only
  ports 1..65535                  every IPv4 address
     |                               |
     v                               v
  "What runs here?"               "Who exposes RDP?"
```

The speed of horizontal scanning surprises most people. The [original ZMap paper](https://zmap.io/paper.pdf) (2013) showed that a single machine on a gigabit connection could probe one port across the entire public IPv4 address space in under 45 minutes. Later optimizations brought that to a few minutes on faster links. Every IPv4 address on the internet is effectively visited by scanners all the time.

IPv6 is different: its address space is so large that blindly scanning all of it is impractical. Scanners instead find IPv6 hosts through DNS records, certificate logs, and other leaks of addresses. That makes IPv6 hosts harder to stumble across, but it is not a security control on its own.

## Search engines for devices

You do not even need to scan to find exposed services. Several companies scan the whole internet continuously and let anyone search the results:

- **Shodan**, launched in 2009, indexes banners and service details for internet-facing devices: webcams, industrial controllers, databases, routers, and more.
- **Censys**, which grew out of the University of Michigan research team behind ZMap, indexes hosts, services, and TLS certificates.

Researchers use these to measure how many vulnerable systems exist after a new flaw is announced. Defenders use them to see their own organization from the outside. Attackers use them to build target lists without sending a single packet themselves. If your service appears in these engines, assume attackers have already seen it.

## Why exposed services get attacked fast

Because horizontal scanning is so cheap, a new machine with a public address typically starts receiving probes within minutes of going online, and login attempts against common services follow soon after. Honeypot studies (deliberately exposed decoy machines) consistently see this. Some services are favorite targets:

- **RDP** (Remote Desktop Protocol, TCP `3389`) gives a full Windows desktop. Exposed RDP is hit by constant password guessing and has been a common entry point for ransomware.
- **SMB** (Server Message Block, TCP `445`) is Windows file sharing. It has a long history of serious flaws; the 2017 WannaCry ransomware spread worldwide by exploiting a vulnerability in SMB version 1 on machines that exposed port `445`.
- **Databases** such as MongoDB (`27017`), Elasticsearch (`9200`), Redis (`6379`), and MySQL (`3306`). Older versions of some of these shipped with no password and listened on all interfaces by default. In early 2017, attackers wiped tens of thousands of exposed MongoDB databases and left ransom notes.
- **Open DNS resolvers** (UDP `53`) and other UDP services that answer anyone. They are not usually broken into, but they get used as amplifiers in floods against third parties. See [Denial of Service](denial-of-service.md) and [DNS Attacks and Defenses](dns-attacks.md).
- **Remote management interfaces** of routers, firewalls, and VPN appliances, which often become targets as soon as a new vulnerability is published.

The pattern is the same each time: a service that should have been private was reachable, and an automated scan found it before a human noticed.

## Measuring your own attack surface

The goal is simple: know every service you expose, and make sure each one is supposed to be there.

### 1. List what is listening on the machine itself

Start from the inside. These commands show which programs are listening and on which addresses:

```text
# Linux: TCP and UDP listening sockets, with the owning program
$ sudo ss -tulpn

# Older Linux systems, or where ss is not available
$ sudo netstat -tulpn

# macOS: listening TCP sockets
$ sudo lsof -iTCP -sTCP:LISTEN -n -P

# Windows (PowerShell)
> Get-NetTCPConnection -State Listen
```

Pay attention to the local address. A service bound to `127.0.0.1` (or `::1`) is reachable only from the same machine. One bound to `0.0.0.0` (or `::`, or `*`) listens on every network interface, including public ones, unless a firewall blocks it.

### 2. Scan your own host from outside

A listening socket may still be blocked by a firewall, and a cloud security group may expose more than you expect. The only way to know what the internet sees is to look from the internet. From a separate machine on a different network, scan your own public address:

```text
# Common ports, with service and version detection
$ nmap -sV your-server.example.com

# All 65,535 TCP ports (slower)
$ nmap -p- your-server.example.com

# A selection of common UDP ports (needs root, slow)
$ sudo nmap -sU --top-ports 50 your-server.example.com
```

Compare the result with your list from step 1 and with what you intended to expose. Every unexpected open port is a finding.

### 3. Check what the search engines know

Search Shodan or Censys for your own IP addresses and domain names. This shows what anyone can find without scanning you, including historical results.

### 4. Look at the whole organization

For more than a handful of machines, manual checks miss things: forgotten test servers, cloud instances someone launched, old subdomains. **External attack surface management (EASM)** is the name for tools and services that continuously discover an organization's internet-facing assets (through DNS, certificate logs, cloud accounts, and scanning) and alert on new or risky exposures.

### 5. Reduce, then protect

- Turn off services you do not need.
- Bind internal services to `127.0.0.1` or a private interface rather than all interfaces.
- Put a firewall in front with a default deny policy, allowing only what is needed ([Firewalls](firewalls.md)).
- Reach admin services like SSH and RDP through a VPN or zero trust access gateway instead of exposing them directly ([VPNs](vpns.md), [Zero Trust](zero-trust.md)).
- Require strong authentication on anything that must stay public, and patch quickly.
- Watch for scans and attacks with detection tools ([IDS, IPS, and Application Firewalls](ids-ips-and-waf.md)).

## Legal and ethical note

**Only scan systems you own or have written permission to test.** In many countries, scanning or probing someone else's systems without authorization can break computer misuse laws (for example the Computer Fraud and Abuse Act in the United States or the Computer Misuse Act in the United Kingdom), and it almost always breaks your internet or cloud provider's terms of service. Some cloud providers allow customers to scan their own resources, but read the provider's policy first. Professional penetration testers work under a signed agreement that defines exactly what is in scope. Internet-wide research scanners operate openly, publish how to opt out, and follow published ethical guidelines. When in doubt, do not scan.

## What tends to go wrong here

- **Scanning only from inside the network.** An internal scan cannot tell you what the internet sees, because it bypasses edge firewalls and cloud security groups.
- **Forgetting UDP.** Many audits check TCP only and miss open resolvers, SNMP (Simple Network Management Protocol), and other UDP services.
- **Services listening on `0.0.0.0` by default.** Databases and development servers often do this, and a single permissive firewall rule then exposes them.
- **Trusting "nobody knows the address".** Horizontal scanners and search engines find every IPv4 address; obscurity buys minutes, not safety.
- **Moving a service to a non-standard port and calling it secure.** It reduces noisy automated attempts, but service detection still identifies it.
- **One-time audits.** Attack surface changes every time someone deploys something, so checks need to be continuous.

## Simple rule

Assume every service reachable from the internet will be found within minutes. Know exactly what you expose by listing listening ports and scanning your own systems from outside, close everything you do not need, and only ever scan what you own or are authorized to test.

## Related topics

- Ports and the TCP handshake: [The Transport Layer (Layer 4)](../concepts/transport-layer.md)
- Blocking what should not be exposed: [Firewalls](firewalls.md)
- Detecting scans and attacks: [IDS, IPS, and Application Firewalls](ids-ips-and-waf.md)
- Exposed UDP services as amplifiers: [Denial of Service (DoS and DDoS)](denial-of-service.md)
- Reaching admin services safely: [VPNs](vpns.md) and [Zero Trust](zero-trust.md)
- How attackers approach a network: [How Attackers See the Network](attacker-models.md)
