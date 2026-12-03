---
title: 'Firewalls'
description: >-
  What a firewall is, how stateless and stateful filtering work, why NAT is not
  a firewall, and how to write simple host firewall rules without locking
  yourself out.
topic: Networking
group: Network security
order: 109
slug: firewalls
date: '2026-12-04'
---

# Firewalls

Every machine connected to a network can receive traffic from other machines. Most of that traffic is welcome, like replies from websites you visit. Some of it is not, like strangers trying to log in to your server. A firewall is the tool that decides which traffic is allowed through and which is thrown away.

This page explains how firewalls make those decisions, using the IP addresses from the [network layer](../concepts/network-layer.md) and the ports from the [transport layer](../concepts/transport-layer.md). If you have not read those pages, it is worth skimming them first.

## What a firewall is

A **firewall** is software or hardware that looks at network traffic and applies a list of **rules** to decide whether each piece of traffic is allowed (accepted) or blocked (dropped or rejected). The list of rules is often called a **rule set** or **policy**.

A good everyday picture is a security guard at the entrance of an office building. The guard has a list: employees with badges may enter, delivery drivers may go to the loading dock only, everyone else is turned away. The guard does not read your mail or check what is in your bag (that is a different job, covered in [IDS, IPS, and Application Firewalls](ids-ips-and-waf.md)). The guard only checks who you are and where you are going.

Most classic firewalls look at Layer 3 and Layer 4 information in the [OSI model](../concepts/osi-model.md): IP addresses, the protocol (TCP, UDP, ICMP), and port numbers.

## Default deny vs default allow

Every firewall needs an answer for traffic that matches none of its rules. That answer is the **default policy**.

- **Default allow** means "let everything through unless a rule blocks it." You list the bad things. This is easy to set up but fragile, because you can never list every bad thing.
- **Default deny** means "block everything unless a rule allows it." You list the good things. This takes more thought up front, but anything you forgot about stays blocked.

Default deny is the widely recommended approach for inbound traffic. It is the guard who only lets in people on the list, rather than the guard who only stops people on a "known troublemakers" list.

## Stateless packet filtering

The simplest kind of firewall is a **stateless packet filter**. "Stateless" means it looks at each packet on its own, with no memory of earlier packets. It decides based on fields in the packet header, most commonly the **5-tuple**:

| Field | Example |
|---|---|
| Source IP address | `203.0.113.7` |
| Destination IP address | `198.51.100.10` |
| Protocol | TCP |
| Source port | `51514` |
| Destination port | `22` |

A rule might say: "allow TCP to destination port 22 on `198.51.100.10`." Routers often support this kind of filtering through **access control lists** (ACLs), which are ordered lists of allow and deny rules.

### The problem with return traffic

Stateless filtering gets awkward the moment you think about replies. Suppose your laptop opens a web page. The outgoing request goes to port 443 on the server, and comes from a random port on your laptop. That random port is called an **ephemeral port** (ephemeral means short lived): the operating system picks one for the duration of the connection and then frees it.

```text
  Laptop 192.0.2.5                          Server 198.51.100.10
  |                                                         |
  |--- TCP  src port 51514 -> dst port 443 ---------------->|
  |                                                         |
  |<-- TCP  src port 443   -> dst port 51514 ---------------|
         (the reply arrives on a port you never chose)
```

The reply comes back to port 51514. A stateless filter with default deny would block it, because nothing allows inbound traffic to port 51514. The only stateless fix is a broad rule like "allow inbound TCP to any port in the ephemeral range." That opens a large hole, and an attacker can send packets that look like replies to slip through it.

How big is that range? The Internet Assigned Numbers Authority (**IANA**, the group that manages port number assignments) defines three ranges in [RFC 6335](https://www.rfc-editor.org/rfc/rfc6335):

| Range | Name | Typical use |
|---|---|---|
| 0 to 1023 | System (well known) ports | Standard services like 22, 53, 80, 443 |
| 1024 to 49151 | User (registered) ports | Registered applications |
| 49152 to 65535 | Dynamic (private) ports | Recommended range for ephemeral ports |

Operating systems do not all follow the recommendation. Windows uses 49152 to 65535 by default, while Linux defaults to 32768 to 60999. You can check your own Linux machine with:

```text
cat /proc/sys/net/ipv4/ip_local_port_range
```

## Stateful filtering and connection tracking

A **stateful firewall** solves the return traffic problem by remembering connections. When it sees an outgoing packet that is allowed, it writes an entry in a **connection tracking table** (often shortened to **conntrack**). When a reply arrives, the firewall checks the table: if the reply matches a connection it already saw going out, it is allowed automatically.

```text
  Laptop                Stateful firewall                Server
  |--- SYN to :443 -------->|  record: 192.0.2.5:51514 <-> 198.51.100.10:443
  |                         |------------------------------->|
  |                         |<------- SYN+ACK from :443 -----|
  |<------------------------|  matches table entry: allow
  |                         |
  |    unsolicited packet to :51514 from 203.0.113.7 ----> no entry: drop
```

Connection states you will see in rules:

- **NEW**: the first packet of a connection the firewall has not seen before.
- **ESTABLISHED**: a packet belonging to a connection already in the table.
- **RELATED**: a new connection linked to an existing one, such as an ICMP error message about a tracked connection.
- **INVALID**: a packet that does not make sense for any known connection. These are usually dropped.

This is why nearly every firewall rule set starts with "allow established and related traffic." It also works for UDP and ICMP, even though they have no handshake, by remembering recent request and reply pairs for a short time.

## NAT is not a firewall

**NAT** (Network Address Translation) lets many devices share one public IP address by rewriting addresses as traffic passes through the router. Your home router does this. A side effect is that a device behind NAT cannot be reached from the internet unless the router has a matching entry, because the router has no idea which inside device should receive an unsolicited packet.

So NAT often *behaves* like a firewall with default deny for inbound traffic. But it is not designed as a security control:

- Its job is address sharing, not policy. Features like **port forwarding** and **UPnP** (Universal Plug and Play, which lets devices ask the router to open ports automatically) can expose inside devices without anyone writing a firewall rule.
- It does nothing about outbound traffic. Malware inside the network can connect out freely.
- It does nothing for traffic between devices on the same inside network.

**IPv6** makes this concrete. IPv6 has so many addresses that home and office devices usually get globally reachable addresses with no NAT at all. Without NAT's accidental protection, those devices are reachable from the internet unless a real stateful firewall blocks unsolicited inbound traffic. Most home routers do this for IPv6 by default, but it is worth checking rather than assuming.

## Network firewalls and host firewalls

- A **network firewall** sits at a boundary, such as between your office and the internet, and filters traffic for everything behind it.
- A **host firewall** runs on a single machine (Windows Defender Firewall, macOS Application Firewall, nftables on Linux) and filters traffic for just that machine.

They protect against different things. A network firewall cannot see traffic between two laptops on the same office network. A host firewall still protects a laptop when it joins hotel Wi-Fi. Using both is an example of **defense in depth**: several independent layers of protection, so one mistake or failure does not expose everything. Think of a building with a locked front door and locked office doors.

## Egress filtering

Most people think of firewalls as keeping things out. **Egress filtering** means filtering traffic going *out* of your network. Examples:

- A database server has no reason to make outbound web connections, so block them. If the server is compromised, the attacker has a harder time downloading tools or sending stolen data out.
- Only your own DNS servers should send DNS queries to the internet, which makes it harder for malware to use DNS as a hidden channel.
- Networks should not send packets with source addresses that do not belong to them. This is the idea behind BCP 38, covered in [IP Spoofing and BGP Hijacking](ip-spoofing-and-bgp-hijacking.md).

Egress rules are harder to get right than inbound rules, because modern software talks to many services. Many organizations start with logging outbound traffic to learn what is normal before blocking.

## Example: a simple host firewall on Linux

Linux has a firewall built into the kernel called **netfilter**. You configure it with a command line tool. **nftables** (the `nft` command) is the modern tool and the default on current major distributions. **iptables** is the older tool and is still very common in guides and scripts. On many systems today, the `iptables` command is actually a compatibility layer that writes nftables rules underneath.

The goal of both examples below: allow replies to connections this machine started, allow loopback (the machine talking to itself), allow ICMP (needed for things like path MTU discovery, and essential for IPv6), allow SSH on port 22, and drop everything else inbound.

### nftables

```text
table inet filter {
  chain input {
    type filter hook input priority 0; policy drop;

    ct state established,related accept   # replies to our own connections
    ct state invalid drop                  # packets that make no sense
    iif "lo" accept                        # loopback
    meta l4proto { icmp, ipv6-icmp } accept
    tcp dport 22 accept                    # SSH
  }
}
```

The `inet` family means one table covers both IPv4 and IPv6. `policy drop` is the default deny. `ct state` is how nftables reads the connection tracking table.

### iptables

```text
iptables -A INPUT -i lo -j ACCEPT
iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
iptables -A INPUT -m conntrack --ctstate INVALID -j DROP
iptables -A INPUT -p icmp -j ACCEPT
iptables -A INPUT -p tcp --dport 22 -j ACCEPT
iptables -P INPUT DROP
```

Notice that the allow rules come *before* the default policy is set to drop. If you set the policy first while connected over SSH, your own session could be cut off. Also note that iptables only covers IPv4. IPv6 needs a separate, matching set of rules with `ip6tables` (using `-p ipv6-icmp` for ICMPv6).

### ufw

On Ubuntu, **ufw** (Uncomplicated Firewall) is a friendlier front end that writes the rules for you and handles IPv4 and IPv6 together:

```text
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw enable
sudo ufw status verbose
```

To confirm the result from the outside, you can scan your *own* host, as described in [Port Scanning and Attack Surface](port-scanning.md).

## What tends to go wrong here

- **Any/any rules.** A rule like "allow any source to any destination on any port" quietly turns the firewall off. They are often added "temporarily" during troubleshooting and never removed.
- **Forgetting IPv6.** A carefully written IPv4 rule set does nothing if the machine also has an IPv6 address and no IPv6 rules. Check both.
- **Rule order.** Most firewalls check rules from top to bottom and stop at the first match. A broad allow near the top makes a specific deny further down useless.
- **Locking yourself out.** Applying a default deny policy over SSH before allowing SSH ends your session. Safe habits: add the allow rule first, keep a second session open while testing, and use a console or a timed rollback if your system offers one.
- **Rules nobody understands.** Over years, rule sets grow and nobody remembers why a rule exists. Adding a comment or ticket reference to each rule helps.
- **Trusting NAT as protection.** As above, NAT is not a policy and does not apply to IPv6.

## Simple rule

Block everything inbound by default, then allow only what you need, starting with replies to your own connections. Write the same rules for IPv4 and IPv6, and put the allow rule for your own access in place before you turn on the block.

## Related topics

- Why ports matter: [The Transport Layer (Layer 4)](../concepts/transport-layer.md)
- NAT and addresses: [The Network Layer (Layer 3)](../concepts/network-layer.md)
- Seeing what is exposed: [Port Scanning and Attack Surface](port-scanning.md)
- Looking inside the traffic: [IDS, IPS, and Application Firewalls](ids-ips-and-waf.md)
- Firewalls in the cloud: [Cloud Network Security](cloud-network-security.md)
- Beyond the perimeter: [Zero Trust](zero-trust.md)
