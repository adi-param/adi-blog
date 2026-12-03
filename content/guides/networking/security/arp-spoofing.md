---
title: 'ARP Spoofing and Local Network Attacks'
description: >-
  How someone on the same local network can trick devices into sending them
  traffic, using ARP spoofing, MAC flooding, fake IPv6 routers, and rogue DHCP
  servers, and the switch features that stop them.
topic: Networking
group: Network security
order: 101
slug: arp-spoofing
date: '2026-12-04'
---

# ARP Spoofing and Local Network Attacks

Your local network is the one your device connects to directly: your home Wi-Fi, an office floor, a hotel network, a coffee shop hotspot. Devices on it talk to each other at Layer 2, the Data Link layer described in [Physical and Data Link (Layers 1 and 2)](../concepts/physical-and-data-link.md). They also rely on a few helper protocols to find each other and to get set up when they join.

Those helper protocols were designed for a friendly room. None of them check who is speaking. That means anyone else on the same local network can lie to your device about where to send its traffic, and quietly become an **on-path attacker** (someone sitting in the middle of your conversations, explained on [How Attackers See the Network](attacker-models.md)).

This page covers the main local network tricks and the defenses built into modern switches and operating systems.

## Quick recap: what ARP does

Devices on a local network deliver frames using **MAC addresses**, the hardware address burned into each network card. But programs know other machines by their **IP address**. **ARP** (Address Resolution Protocol) bridges the two: it finds the MAC address that belongs to a given IP address on the local network.

It works like shouting a question across a room:

```text
  Laptop (192.168.1.20)                    Everyone on the network
  |                                                |
  |--- ARP request (broadcast) ------------------->|
  |    "Who has 192.168.1.1? Tell 192.168.1.20"     |
  |                                                |
  |<-- ARP reply from the router ------------------|
  |    "192.168.1.1 is at aa:bb:cc:11:22:33"        |
```

The laptop saves the answer in its **ARP cache**, a small table of recent IP to MAC matches, so it does not have to ask every time. Entries expire after a while and get refreshed.

The key weakness: **the laptop has no way to check that the reply is true.** Whoever answers is believed.

## Gratuitous ARP

There is also a kind of ARP message nobody asked for. A **gratuitous ARP** is an announcement a device sends on its own, saying "my IP address is X and my MAC address is Y." It has honest uses:

- A device that just joined can check whether anyone else is already using its IP address.
- When two servers share one IP address for failover and the backup takes over, it announces itself so everyone updates their caches immediately instead of waiting for old entries to expire.

Because this mechanism exists, many systems are willing to update their ARP cache from a message they never asked for. That convenience is exactly what attackers use.

## ARP spoofing: becoming the man in the middle

**ARP spoofing** (also called **ARP poisoning**) means sending fake ARP messages so that other devices store the wrong MAC address for an IP address.

The usual goal is to sit between a victim and the router (the **default gateway**, the device that leads off the local network to the internet). The attacker repeatedly tells the victim "the router's IP is at my MAC address", and tells the router "the victim's IP is at my MAC address."

```text
  Before:
    Victim  ------------------------------->  Router  ---> Internet

  After poisoned ARP caches:
    Victim  ---->  Attacker  ---->  Router  ---> Internet
            <----            <----

  Victim's cache:  192.168.1.1  -> attacker's MAC
  Router's cache:  192.168.1.20 -> attacker's MAC
```

Now both sides send their frames to the attacker. If the attacker forwards the frames onward, everything keeps working and the victim notices nothing. Meanwhile the attacker can read any unencrypted traffic, change it, or drop it. If the attacker does not forward, the victim simply loses connectivity, which is a local denial of service.

The attacker has to keep resending the fake messages, because the real router and victim will occasionally send genuine ARP traffic that corrects the caches.

ARP spoofing only works within one local network (one **broadcast domain**, the set of devices that hear each other's broadcasts). Someone across the internet cannot do it. But on shared networks such as public Wi-Fi, dormitories, or flat office networks, "someone on the same network" can be a lot of people.

## MAC flooding: making a switch act like a hub

A **switch** is the box that connects wired devices on a local network. It learns which MAC address lives on which physical port, and stores that in a table, often called the **CAM table** (Content Addressable Memory, the special fast memory it uses) or MAC address table. With that table, it sends each frame only out the one port where the destination lives. That is why, on a switched network, you normally cannot see other people's traffic.

The table has a limited size. In a **MAC flooding** attack, a device sends a huge number of frames, each with a different made up source MAC address. The switch dutifully learns all of them until the table is full.

When the switch receives a frame for a MAC address it does not have in its table, it does the safe thing for connectivity: it sends the frame out of every port, like an old fashioned **hub**. With a full table, real devices' entries get crowded out, and much of the traffic starts going everywhere, including to the attacker's port. The attacker can now passively read traffic meant for others.

## IPv6: Neighbor Discovery and rogue router advertisements

IPv6, the newer version of IP, does not use ARP. It uses **Neighbor Discovery Protocol** (NDP, defined in RFC 4861), which runs over ICMPv6 (the IPv6 version of the control message protocol that `ping` uses). NDP has the same jobs and the same weakness:

- **Neighbor Solicitation and Neighbor Advertisement** messages do what ARP requests and replies do. An attacker can send fake Neighbor Advertisements, which is the IPv6 equivalent of ARP spoofing.
- **Router Advertisements** (RAs) are messages in which a router announces "I am a router on this network, use me as your gateway, and here is the address prefix to use." Devices use these to configure themselves automatically.

A **rogue router advertisement** is an RA sent by a device that is not a real router. Devices that believe it may start sending their traffic through the attacker, or pick up bad network settings.

This matters even on networks that "do not use IPv6." Most modern operating systems have IPv6 turned on by default and will listen for router advertisements. If the network administrators are not watching IPv6 at all, an attacker can set up an IPv6 path that nobody is monitoring, and many devices will prefer it.

There is a cryptographic fix, **SEND** (SEcure Neighbor Discovery, RFC 3971), but it is rarely deployed because operating system support is very limited. In practice, the defense is to filter RAs at the switch (see RA Guard below).

## Rogue DHCP servers

When a device joins a network, it usually does not know its own IP address yet. It broadcasts a request, and a **DHCP** (Dynamic Host Configuration Protocol) server answers with the settings it should use: its IP address, the default gateway, and which DNS servers to ask for names.

```text
  New laptop                                DHCP server
  |--- DISCOVER (broadcast) "any servers?" --->|
  |<-- OFFER "use 192.168.1.20, gateway .1" ---|
  |--- REQUEST "I'll take it" ---------------->|
  |<-- ACK "confirmed" ------------------------|
```

Like ARP, the client trusts whoever answers. A **rogue DHCP server** is an unauthorized device answering these requests. If it answers first, it can tell the new laptop to use the attacker as its gateway (making the attacker on-path) or to use the attacker's DNS server (so the attacker controls where every website name points).

Rogue DHCP servers are not always malicious. A common accident is someone plugging a home router into an office network, which then starts handing out wrong addresses and breaks things for everyone nearby.

A related trick is **DHCP starvation**: requesting addresses over and over with fake MAC addresses until the real server has none left to give, so new devices cannot join, or so they turn to the attacker's server instead.

## Defenses

Most local network defenses live in the switch, because the switch sees every frame and knows which physical port it came from. These features are common on managed business switches; cheap unmanaged switches and most home routers do not have them.

| Defense | What it does | Stops |
| --- | --- | --- |
| DHCP snooping | The switch marks only certain ports (where the real DHCP server is) as trusted. DHCP server replies arriving on any other port are dropped. It also records which IP address was handed to which MAC address on which port. | Rogue DHCP servers |
| Dynamic ARP Inspection (DAI) | The switch checks every ARP message against the table DHCP snooping built. An ARP reply claiming an IP address that was not assigned to that port is dropped. | ARP spoofing |
| Port security | Limits how many MAC addresses may appear on one port, and can shut the port down if the limit is exceeded. | MAC flooding, DHCP starvation |
| 802.1X | A device must authenticate (with a password or certificate) before the switch port or Wi-Fi network lets it send any normal traffic. | Unknown devices joining at all |
| RA Guard (RFC 6105) | The switch drops IPv6 router advertisements on ports where no real router is connected. | Rogue IPv6 routers |
| Static ARP entries | An administrator manually fixes the MAC address for important IP addresses (such as the gateway) so they cannot be overwritten. | ARP spoofing for those entries |

Static entries work but do not scale: every change of hardware means updating every device by hand. They are mostly used for a small number of critical machines.

**802.1X** deserves a short explanation. It is an IEEE standard for **port based network access control**. Think of it as a bouncer at each network port: until you show valid credentials, the port only lets you talk to the authentication system. It is the same mechanism behind "WPA2-Enterprise" Wi-Fi logins at many companies and universities. It keeps strangers off the network, but it does not stop a legitimate, authenticated device that has been compromised.

**Encryption** is the defense that works even when everything above fails. If your traffic uses TLS (the encryption behind HTTPS, covered in [PKI and TLS](../../cryptography/pki-and-tls/README.md)) or runs through a [VPN](vpns.md), an attacker who wins the ARP game still sees only scrambled data and cannot impersonate the real website without triggering a certificate error. Some networks also encrypt the links between devices and switches with **MACsec** (IEEE 802.1AE), which protects Layer 2 frames on the wire.

You can look at your own ARP or neighbor cache to see what your machine currently believes:

```text
# Linux: show the IPv4 ARP cache and IPv6 neighbor cache
ip neigh show

# macOS and Windows: show the ARP cache
arp -a
```

A sign of trouble is two different IP addresses (for example the gateway and another machine) mapping to the same MAC address, or the gateway's MAC address changing without explanation.

## What tends to go wrong here

- **Flat networks.** Putting every device (laptops, printers, cameras, guests) on one big local network means any one of them can attack all the others. Splitting the network into **VLANs** (Virtual LANs, separate logical networks on the same switches) limits who can reach whom.
- **Ignoring IPv6.** Filtering ARP and DHCP carefully while leaving router advertisements unfiltered.
- **Guest Wi-Fi without client isolation.** On public or guest wireless, devices should not be able to talk directly to each other. Many access points have a "client isolation" setting for this.
- **Features enabled in the wrong order.** Dynamic ARP Inspection depends on the DHCP snooping table. Turning on DAI without DHCP snooping (or without static bindings for devices with fixed addresses) can block legitimate traffic.
- **Trusting "it's the internal network."** Local network attacks need no special access beyond being plugged in or connected to the Wi-Fi.

## Simple rule

On a local network, any device can lie about who it is, and other devices will believe it. Managed switches can check those claims (DHCP snooping, Dynamic ARP Inspection, RA Guard, port security, 802.1X), and encryption makes sure that a device which wins the lie still cannot read or fake your traffic.

## Related topics

- Background: [Physical and Data Link (Layers 1 and 2)](../concepts/physical-and-data-link.md)
- Attacker vocabulary: [How Attackers See the Network](attacker-models.md)
- The next layer up: [IP Spoofing and BGP Hijacking](ip-spoofing-and-bgp-hijacking.md)
- Wireless specifics: [Wi-Fi Security](wifi-security.md)
- Encrypting the path: [VPNs](vpns.md)
- No trusted inside network: [Zero Trust](zero-trust.md)
