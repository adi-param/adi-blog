---
title: 'Wi-Fi Security'
description: >-
  Why wireless networks need their own security, how WEP, WPA2, and WPA3
  differ, the classic Wi-Fi attacks, and how risky public Wi-Fi really is today.
topic: Networking
group: Network security
order: 115
slug: wifi-security
date: '2026-12-04'
---

# Wi-Fi Security

A wired network has a built-in physical barrier: to listen in, someone has to plug a cable into your network. Wi-Fi has no such barrier. It sends data as radio waves in every direction, through walls and out into the street, so anyone within range with an ordinary laptop can receive it. Wi-Fi works at Layers 1 and 2 of the OSI model (see [the Physical and Data Link layers](../concepts/physical-and-data-link.md)), and its security has to make up for the fact that the "cable" is the open air.

Think of a wired network as a private phone line and Wi-Fi as shouting across a crowded room. Wi-Fi security is about making sure that, even though everyone can hear you, only the right people can understand you, and nobody can pretend to be the person you meant to talk to.

This page walks through the generations of Wi-Fi security, the attacks that shaped them, and what that means for your home and for public hotspots.

## The two jobs of Wi-Fi security

Every Wi-Fi security standard tries to do two things:

1. **Authentication**: decide who is allowed to join the network (usually by knowing a password or having an account).
2. **Encryption**: scramble the data in the air so people in range cannot read it, and detect if someone tampers with it.

## WEP: broken

**WEP** (Wired Equivalent Privacy) was the original Wi-Fi security standard from the late 1990s. As the name suggests, it aimed to make Wi-Fi as private as a cable. It failed. WEP used the RC4 cipher with a very short random value (a 24-bit **initialization vector**) that repeats quickly on a busy network, and researchers showed in 2001 that the key could be recovered by collecting enough traffic. Later tools could crack a WEP key in minutes. WEP should never be used, and modern devices often no longer offer it.

## WPA and WPA2

**WPA** (Wi-Fi Protected Access) arrived in 2003 as an emergency fix that could run on existing WEP hardware. It used **TKIP** (Temporal Key Integrity Protocol), which patched many of WEP's problems but still relied on RC4. It was a stepping stone, and is now deprecated.

**WPA2** (2004) was the real replacement, based on the IEEE 802.11i standard. It uses **AES-CCMP**, an encryption mode built on AES (Advanced Encryption Standard), which remains strong. WPA2 comes in two flavors:

| Mode | How you join | Where it is used |
|---|---|---|
| **WPA2-Personal (PSK)** | Everyone shares one password, the **pre-shared key** | Homes, small offices |
| **WPA2-Enterprise (802.1X)** | Each person logs in with their own account, checked by a central server | Companies, universities (for example eduroam) |

In **Enterprise** mode, the standard **802.1X** lets the access point pass your login to an authentication server (usually a **RADIUS** server, short for Remote Authentication Dial-In User Service). Each user gets their own keys, and access can be revoked for one person without changing everyone's password.

### The four-way handshake and offline guessing

When a device joins a WPA2 network, it and the access point run a **four-way handshake**: a short exchange of four messages that proves both know the password and creates fresh encryption keys for the session, without sending the password itself.

```text
  Phone                              Access point
    |<--- 1. random number (ANonce) ----|
    |---- 2. random number (SNonce) + proof of password --->|
    |<--- 3. confirm, deliver group key --|
    |---- 4. acknowledge --------------->|
    |====== encrypted traffic ==========|
```

A weakness of WPA2-Personal is that someone who records this handshake can take it away and try millions of password guesses on their own computer, an **offline dictionary attack**. A short or common password falls quickly. A long, random passphrase does not.

### KRACK (2017)

In October 2017, researcher Mathy Vanhoef disclosed **KRACK** ([Key Reinstallation Attacks](https://www.krackattacks.com/)). By replaying handshake messages, an attacker in radio range could trick a device into reinstalling a key it had already used, which reset internal counters and let the attacker decrypt and, in some cases, inject traffic. KRACK was a flaw in the standard's handshake logic, not in AES, and it was fixed by software updates to devices and access points. The lesson: keep phones, laptops, and routers updated.

## WPA3

**WPA3** was announced by the Wi-Fi Alliance in 2018. Its main improvements:

- **SAE** (Simultaneous Authentication of Equals), also called the **Dragonfly** handshake, replaces the shared-password handshake in WPA3-Personal. Capturing an SAE handshake does not let an attacker test guesses offline; each guess requires a live attempt against the network, which is slow and noticeable.
- **Forward secrecy**: even if someone later learns the Wi-Fi password, they cannot decrypt traffic they recorded earlier.
- **Protected Management Frames are required** (see the deauthentication section below).
- **WPA3-Enterprise** adds an optional stronger "192-bit" mode for high security environments.

### Dragonblood (2019)

In April 2019, Mathy Vanhoef and Eyal Ronen published **Dragonblood**, a set of weaknesses in WPA3's Dragonfly handshake and in early implementations. They included **downgrade attacks**, which abuse WPA3 **transition mode** (where a network accepts both WPA2 and WPA3 devices) to push a device back to WPA2, and **side-channel leaks**, where timing or memory access patterns during the handshake leaked information about the password. The Wi-Fi Alliance responded with updated guidance and vendors issued patches. The practical takeaway is that WPA3 is a real improvement, but transition mode keeps some WPA2 risk alive until all your devices support WPA3 only.

## Enhanced Open: encryption for open networks

Traditional "open" networks at cafes and airports, with no password, send everything in the clear over the air. **Wi-Fi Enhanced Open** is based on **OWE** (Opportunistic Wireless Encryption, RFC 8110). Each device that joins does a quick key exchange with the access point and gets its own encryption key, with no password required.

OWE protects against passive listening by people nearby. It does not prove the access point is genuine, so it does not stop an evil twin (below). Support depends on both the access point and the device.

## Evil twins and rogue access points

A **rogue access point** is any access point connected to a network without permission, for example one an employee plugs in under their desk, creating an unmanaged way in.

An **evil twin** is an attacker's access point that copies the name (the **SSID**, Service Set Identifier) of a real network, like "Airport_Free_WiFi". Devices that remember the name may connect automatically, especially if the evil twin has a stronger signal. The attacker then sits in the middle of the victim's traffic.

```text
   Real AP "CafeWiFi"  <-- weaker signal
                              \
   Your phone  ---------------> Evil twin "CafeWiFi" --> internet
                                (attacker sees your DNS
                                 lookups, unencrypted traffic,
                                 can show fake login pages)
```

Defenses: WPA2/WPA3-Enterprise with proper certificate checking (the device verifies the server's certificate before sending credentials), WPA3-Personal (an attacker without the password cannot complete SAE), wireless intrusion detection in offices, and on the user side, relying on HTTPS and not entering passwords into unexpected pages.

## Deauthentication attacks and 802.11w

Wi-Fi uses **management frames** to handle housekeeping: joining, leaving, and so on. In older Wi-Fi these frames were not authenticated, so anyone could send a forged **deauthentication** frame telling your device "you have been disconnected". This is a **deauthentication attack**. It can knock devices offline, force a reconnect so the handshake can be captured, or push devices toward an evil twin.

**802.11w**, known as **PMF** (Protected Management Frames), adds cryptographic protection to these frames, so forged disconnect messages are ignored. PMF was optional in WPA2 and is mandatory in WPA3. Note that no Wi-Fi standard can stop someone from simply jamming the radio frequency.

## Captive portals

A **captive portal** is the web page a hotel or airport shows before letting you online ("Accept terms to continue"). The network intercepts your first web request and redirects you to it.

Captive portals create some risks:

- They work by intercepting traffic, which is exactly what attackers do too, so users are trained to accept odd redirects and certificate warnings.
- They are an easy place for an evil twin to show a fake login page asking for an email password or credit card.
- Many devices open them in a limited mini browser.

Modern operating systems detect captive portals automatically, and RFC 8910 lets networks announce their portal properly instead of hijacking traffic. A good habit is to never enter passwords for other services into a captive portal page.

## Public Wi-Fi in the HTTPS era

Advice about public Wi-Fi used to be alarming, and for good reason: around 2010, many sites sent logins and session cookies unencrypted. Today the large majority of web traffic uses HTTPS (see [PKI and TLS](../../cryptography/pki-and-tls/README.md)), and browsers warn loudly about invalid certificates. Someone on the same cafe network generally cannot read the contents of your banking session.

The risk is much lower, but not zero:

- **Metadata** is still visible: which sites you connect to (often from the server name in the TLS handshake), when, and how much data.
- **DNS lookups** are often unencrypted unless your device uses [encrypted DNS](encrypted-dns.md), revealing names you visit and allowing tampering.
- **Captive portals and evil twins** can phish credentials.
- **Local network attacks** like [ARP spoofing](arp-spoofing.md) work against anyone on the same network, and other devices can scan your laptop for open services.
- **Apps and devices** that skip proper certificate checks remain exposed.

Reasonable precautions: keep devices updated, mark public networks as "public" so file sharing is off, use encrypted DNS, and use a trusted [VPN](vpns.md) when you need to protect non-HTTPS traffic or hide metadata from the local network.

## Home and office hardening checklist

- Use **WPA3-Personal**, or WPA2/WPA3 transition mode if some devices are old. Never WEP or WPA (TKIP).
- Choose a **long, random passphrase** (at least several unrelated words).
- **Disable WPS** (Wi-Fi Protected Setup). Its PIN method has a long known design flaw that allows the PIN to be guessed.
- **Change the router's admin password** and turn off remote administration from the internet.
- **Update router firmware**, or replace routers that no longer receive updates.
- Turn on **PMF** (802.11w) if it is optional on your equipment.
- Put **guest and smart home devices** on a separate network or VLAN (virtual LAN) so they cannot reach your laptops.
- In offices, use **WPA2/WPA3-Enterprise** with 802.1X, require clients to validate the server certificate, and monitor for rogue access points.
- Have devices **forget** public networks you no longer use, to reduce automatic connections to evil twins.

## What tends to go wrong here

- **Short shared passwords** on WPA2-Personal, which fall to offline guessing.
- **Enterprise clients that skip certificate validation,** handing credentials to any evil twin.
- **Forgotten routers** running firmware years out of date.
- **Assuming the Wi-Fi password protects you from other guests** on the same network. Everyone with the password is on the inside.

## Simple rule

Wi-Fi is a radio broadcast, so security depends on strong, modern encryption: use WPA3 (or WPA2 with a long passphrase), keep everything updated, and separate untrusted devices. On public Wi-Fi, HTTPS protects most of what matters, but metadata, DNS, and fake portals are still exposed, so be skeptical of login pages and use encrypted DNS or a trusted VPN when it counts.

## Related topics

- [The Physical and Data Link Layers](../concepts/physical-and-data-link.md)
- [ARP Spoofing and Local Network Attacks](arp-spoofing.md)
- [VPNs](vpns.md)
- [Encrypted DNS: DoT and DoH](encrypted-dns.md)
- [PKI and TLS](../../cryptography/pki-and-tls/README.md)
- [How Attackers See the Network](attacker-models.md)
- [Privacy and Anonymity](privacy-and-anonymity.md)
