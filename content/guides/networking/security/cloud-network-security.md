---
title: 'Cloud Network Security'
description: >-
  A beginner friendly tour of cloud networks (VPCs, subnets, gateways), the
  firewall controls cloud providers give you, and the common mistakes behind
  real cloud breaches.
topic: Networking
group: Network security
order: 114
slug: cloud-network-security
date: '2026-12-04'
---

# Cloud Network Security

When you run servers in a public cloud such as AWS (Amazon Web Services), Microsoft Azure, or Google Cloud, you do not plug in cables or buy routers. Instead, you describe the network you want in software, and the provider builds it for you. The same ideas from the [network layer](../concepts/network-layer.md) still apply: addresses, subnets, routes, and gateways. They just live in a configuration screen or a file instead of a server room.

That convenience cuts both ways. One wrong setting can expose a database to the whole internet in seconds. This page explains the building blocks, the cloud versions of [firewalls](firewalls.md), and the mistakes that most often lead to trouble. It uses AWS names and notes the equivalents in Azure and Google Cloud.

## Cloud networks for beginners

### VPC

A **VPC** (Virtual Private Cloud) is your own private, isolated network inside the cloud provider. Azure calls it a **VNet** (Virtual Network), and Google Cloud also calls it a VPC. Think of it as renting a floor in a large office building: the building (the provider's data centers) is shared, but your floor has its own walls and its own doors.

When you create a VPC, you choose an address range for it, written in CIDR notation, such as `10.0.0.0/16`. That range uses private addresses that are not reachable from the internet on their own.

### Subnets

A **subnet** is a smaller slice of the VPC's address range, such as `10.0.1.0/24`. In AWS, each subnet lives in one **availability zone** (one or more physically separate data centers within a region), so spreading subnets across zones protects against one building failing.

### Internet gateway and route tables

A **route table** is a list of rules that says where traffic for each destination should go. Each subnet is associated with one route table.

An **internet gateway** is the VPC's door to the internet. It only gets used if a route table points to it.

### Public vs private subnets

The difference between a public and a private subnet is not a checkbox. It is entirely about routing:

- A **public subnet** has a route table with a default route (`0.0.0.0/0`, meaning "everything else") pointing to the internet gateway. Machines in it can have public IP addresses and be reached from the internet, if the firewall rules allow.
- A **private subnet** has no route to the internet gateway. Machines in it cannot be reached directly from the internet at all.

### NAT gateway

Private machines still often need to reach out, for example to download software updates. A **NAT gateway** sits in a public subnet and lets private machines start outbound connections to the internet, while still blocking connections started from the internet. It is the cloud version of the NAT in your home router.

```text
                       Internet
                          |
                  [ Internet gateway ]
                          |
  VPC 10.0.0.0/16         |
  +-----------------------+-------------------------------+
  |  Public subnet 10.0.1.0/24                            |
  |    route 0.0.0.0/0 -> internet gateway                |
  |    [ load balancer ]      [ NAT gateway ]             |
  |-------------------------------------------------------|
  |  Private subnet 10.0.2.0/24                           |
  |    route 0.0.0.0/0 -> NAT gateway (outbound only)     |
  |    [ app servers ]        [ database ]                |
  +-------------------------------------------------------+
```

A common, sensible design: only the load balancer is public; application servers and databases live in private subnets.

## Security groups and network ACLs

AWS gives you two layers of network filtering. They behave differently, and mixing up their rules is a classic source of confusion.

**Security groups** are attached to individual resources (more precisely, to their network interfaces), like a host firewall that the cloud runs for you.

- **Stateful**: if inbound traffic is allowed, the reply is automatically allowed out, and the other way round. This is the connection tracking described in [Firewalls](firewalls.md).
- **Allow rules only**: you cannot write a deny rule. Anything not allowed is denied.
- All rules are considered together; order does not matter.
- A rule's source can be another security group, for example "allow port 5432 only from the app servers' group." This is often cleaner than listing IP addresses.

**Network ACLs** (network access control lists) are attached to subnets, like a filter on the doorway of a room.

- **Stateless**: replies are not automatically allowed. If you allow inbound HTTPS, you must also allow outbound traffic to the clients' ephemeral ports (see the ephemeral port discussion in [Firewalls](firewalls.md)).
- **Allow and deny rules**, which makes them useful for blocking a specific bad address range.
- **Ordered**: rules are numbered and checked from lowest number to highest; the first match wins.

```text
  Internet --> [ Network ACL on subnet ] --> [ Security group on instance ] --> Server
                stateless, ordered,           stateful, allow only,
                allow + deny                  all rules evaluated
```

| | AWS security group | AWS network ACL | Azure NSG | Google Cloud firewall rules |
|---|---|---|---|---|
| Attached to | Network interface | Subnet | Subnet or network interface | VPC network, targeted by tags or service accounts |
| Stateful? | Yes | No | Yes | Yes |
| Deny rules? | No | Yes | Yes | Yes |
| Order | Not relevant | Lowest number first | Lowest priority number first | Lowest priority number first |

Azure's **NSG** (Network Security Group) and Google Cloud's **VPC firewall rules** are both stateful like security groups, but support both allow and deny rules with numeric priorities, a bit like a mix of the two AWS controls. Google Cloud also adds hierarchical firewall policies that apply across many projects.

## Private endpoints and PrivateLink

Your servers often need to talk to the provider's own services, such as object storage or a managed database. By default, that traffic may go to a public endpoint on the internet, which means your private subnet needs internet access through a NAT gateway.

**Private endpoints** give those services an address inside your VPC instead, so traffic never leaves the provider's private network. AWS calls this **VPC endpoints** (with **PrivateLink** as the underlying technology for most services), Azure calls it **Private Endpoint** (part of Azure Private Link), and Google Cloud calls it **Private Service Connect**. Benefits: databases and storage can stay completely unreachable from the internet, and you can attach policies to the endpoint that limit which resources can be reached through it.

## The metadata service and SSRF

Every cloud virtual machine can reach a special **instance metadata service** at the link local address `169.254.169.254`. It answers questions like "what is my instance ID?" and, importantly, hands out **temporary credentials** for the permissions (the IAM role, from Identity and Access Management) attached to that machine. Software on the machine uses those credentials to call cloud services. It is a bit like a key cabinet in the server room that any program on the machine can open.

The danger comes from **SSRF** (Server Side Request Forgery). SSRF is a bug where an attacker can trick a server into making a web request to an address the attacker chooses. If the attacker points that request at `169.254.169.254`, the server fetches its own credentials and may hand them back to the attacker.

```text
  Attacker --(crafted request)--> Vulnerable web app or proxy on cloud VM
                                        |
                                        | app makes the request for the attacker
                                        v
                                169.254.169.254 (metadata service)
                                        |
                                temporary credentials
                                        |
  Attacker <--(credentials leaked)------+
     then uses them to call cloud APIs with the VM's permissions
```

### The 2019 Capital One breach

In 2019, an attacker exploited a misconfigured web application firewall running on AWS at Capital One. Through an SSRF style flaw, the attacker made it request credentials from the metadata service. The IAM role attached to that machine had far broader permissions than it needed, including access to storage buckets holding credit card application data. The breach affected about 100 million people in the United States and about 6 million in Canada, and the exposed data included roughly 140,000 US Social Security numbers and 80,000 linked bank account numbers. In 2020, the US Office of the Comptroller of the Currency (OCC) fined Capital One 80 million dollars, citing weaknesses in its risk management for the cloud migration.

The lesson is that no single control failed alone: an SSRF path, an easily reachable metadata service, and an overly powerful role combined.

### IMDSv2

AWS responded in late 2019 with **IMDSv2** (Instance Metadata Service version 2). Before reading metadata, software must first send an HTTP `PUT` request to get a session token, then include that token on later requests. This blocks many SSRF attacks, because most SSRF bugs only let the attacker trigger simple `GET` requests and cannot set custom headers. IMDSv2 also rejects token requests that carry an `X-Forwarded-For` header (a sign the request passed through a proxy), and sets the response's hop limit low by default so the token cannot travel beyond the machine. Newer AWS defaults and images increasingly require IMDSv2. Azure and Google Cloud protect their metadata services by requiring a special request header (`Metadata: true` and `Metadata-Flavor: Google`).

Defenses together: require IMDSv2, give each role only the permissions it needs (**least privilege**), and fix SSRF bugs in applications.

## Flow logs

**Flow logs** record summaries of the network traffic in your VPC: source and destination addresses and ports, protocol, packet and byte counts, and whether the traffic was accepted or rejected. AWS calls these VPC Flow Logs; Azure has virtual network flow logs, and Google Cloud has VPC Flow Logs. They do not contain the content of traffic, like the call log on a phone bill that shows who called whom but not what was said.

They are useful for investigating incidents ("did this server talk to that address?"), spotting unexpected traffic, and checking whether a security group rule is actually being used before removing it.

## Common misconfigurations

- **`0.0.0.0/0` on administrative and database ports.** Allowing the whole internet to reach SSH (22), RDP (Remote Desktop Protocol, 3389), or databases such as MySQL (3306), PostgreSQL (5432), or MongoDB (27017). Internet wide scanners find these within minutes. Prefer private subnets, a VPN or bastion host, or the provider's managed remote access tools.
- **Overly wide CIDR ranges.** Allowing `10.0.0.0/8` "because it is internal," when only one subnet needs access.
- **Forgetting IPv6.** A rule allowing `::/0` is the IPv6 equivalent of `0.0.0.0/0`.
- **Overpowered roles on machines.** As in the Capital One case, network access plus excessive permissions turns a small bug into a large breach.
- **Public storage buckets.** Not strictly a network setting, but a frequent cause of data exposure in the cloud.
- **Allowing everything outbound** with no flow logs, so data could leave with nobody noticing.
- **Manual changes nobody reviews.** Defining network rules as code (infrastructure as code) makes changes visible and reviewable.

## The shared responsibility model

Cloud providers describe security as a **shared responsibility**. The provider secures the cloud itself: data centers, physical hardware, the hypervisor, and the global network. You secure what you put in the cloud: your security group rules, your routes, your IAM permissions, your operating systems, and your data. The split moves depending on the service: with a raw virtual machine you manage more; with a fully managed database, the provider handles more of it.

In practice, most well known cloud breaches have come from the customer side of that line, through misconfiguration, rather than from the provider's infrastructure being broken.

## Simple rule

Keep servers in private subnets, open only the ports you need to only the sources that need them, and never expose administrative or database ports to `0.0.0.0/0`. Treat the metadata service and machine permissions as part of your network security, because a network bug plus a powerful role is how small mistakes become big breaches.

## Related topics

- The firewall basics behind security groups: [Firewalls](firewalls.md)
- Not trusting the network: [Zero Trust](zero-trust.md)
- Inspecting web traffic: [IDS, IPS, and Application Firewalls](ids-ips-and-waf.md)
- Private connectivity: [VPNs](vpns.md)
- Finding what is exposed: [Port Scanning and Attack Surface](port-scanning.md)
- Addresses, subnets, and routing: [The Network Layer (Layer 3)](../concepts/network-layer.md)
