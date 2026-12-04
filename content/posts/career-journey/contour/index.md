---
title: "My Experience as a Senior DevOps Engineer at Contour"
description: "Launching in a new region, importing live infrastructure into Terraform, and taking my first steps into DevSecOps."
date: 2026-11-30
image: /images/career/covers/contour.webp
imageAlt: "Contour logo"
tags:
  - career-journey
  - devops
---

*Singapore · Joined January 2022*

## Achievements at a glance

- Implemented real-time vulnerability and configuration monitoring for Kubernetes with Trivy and surfaced the results in Grafana. We brought critical and high-severity findings for cluster images and configurations down to zero.
- Led the rollout of Azure Sentinel to centralise infrastructure logs, built Log Analytics workbooks for DDoS defence, and set up real-time monitoring for security operations. The infrastructure penetration test reported zero critical, high, or medium-severity findings.
- Introduced security scanning earlier in development by onboarding Snyk for static analysis and third-party dependency scanning. The application penetration test reported zero critical or high-severity findings.
- Helped launch the product in a new region using refactored Terraform code, then used Terraform import to bring existing production infrastructure under the same configuration. This enabled GitOps adoption and made it easier to scale across regions.
- Reduced cloud costs by 30% by migrating Azure Database for PostgreSQL from Single Server to Flexible Server, moving web traffic protection to a web application firewall, and right-sizing AKS node pools and Kubernetes CPU requests and limits.

## My first startup

I joined Contour as a Senior DevOps Engineer. It was my first time working at a startup. The team was tiny, the product was new to the market, and we were building a fintech product with blockchain technology. We had to move fast, and whatever the team needed that week was what I had to pick up. Some weeks that meant working on Terraform. Other weeks it meant getting on a call with a security vendor and figuring out what to ask.

## Learning Terraform the other way around

When I joined Contour, we were preparing to launch the product in a new region. We refactored our Terraform code and used it to provision the new region. Then came the part I hadn’t done before. We needed to bring our existing production infrastructure under that same configuration while it was still running.

Until then, I’d mostly used Terraform in one direction. I’d write the code, and Terraform would create the infrastructure. This time, I had to describe what was already there, import the resources into Terraform state, and check the plan for changes we hadn’t intended to make.

I got it wrong plenty of times while figuring it out. By the end of the project, I understood Terraform better because I’d worked through it both ways. I knew how to build an environment from code, and I knew what it took to bring a live environment under that code.

## From scanning to vulnerability management

We had tools that could flag vulnerabilities, including Dependabot and Snyk. What we needed was a way to decide which findings to act on, track what happened to them, and report back to management.

I started by learning what the tools actually looked for. That meant getting familiar with software composition analysis (SCA) and static application security testing (SAST). Then I compared products, spoke with vendors, and weighed what each tool gave us against what we could afford.

We chose Snyk, and I led the work of rolling it out for static analysis and dependency scanning. Setting up the scans was only the first step. We also needed a process for triaging findings, tracking fixes, and giving management a view of where things stood.

## Finding my way into security

Kubernetes monitoring and Azure Sentinel took me further into security. With Trivy and Grafana, we could see the findings across our cluster images and configurations in one place. With Sentinel, we brought infrastructure logs together and built workbooks that helped us monitor for DDoS activity.

Around that time, I started reading through the MITRE ATT&CK matrix. Terms like reconnaissance and initial access gave me a way to think about what an attacker might be trying to do and what we might see in our logs. I was learning to look at the same infrastructure from a different perspective.

At BitTitan, I’d built the confidence to take on a production system I didn’t understand yet. At Contour, I used that confidence to take on security work I hadn’t done before. It started with a practical question about what to do with scanner findings. By the time I was working on Kubernetes monitoring and Sentinel, I knew I wanted to learn more about security beyond the deployment pipeline.

[Back to my career timeline](/about/#career-contour)
