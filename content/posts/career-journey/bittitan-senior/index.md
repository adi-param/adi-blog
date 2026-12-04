---
title: "My Experience as a Senior DevOps Engineer at BitTitan"
description: "Taking MigrationWiz into a government Azure environment, moving databases to managed services, and getting started in security."
date: 2026-11-30
image: /images/career/covers/bittitan.webp
imageAlt: "BitTitan logo"
tags:
  - career-journey
  - devops
---

*Singapore · Promoted June 2021*

## Achievements at a glance

- Helped package and deploy MigrationWiz in a government customer’s Azure environment so they could migrate their email from legacy systems to the Microsoft cloud.
- Led the move from self-managed infrastructure to Azure managed services, including migrating databases off Azure VMs.
- Helped tune firewall rules and automate IP blocking to reduce disruptions from unwanted traffic.
- Helped build a reusable set of answers to the Consensus Assessments Initiative Questionnaire (CAIQ) so the sales team could respond to customer security reviews more easily.

## Growing into the senior role

By the time I was promoted to Senior DevOps Engineer, I’d been at BitTitan longer than anyone else on the DevOps team. I’d joined as the only DevOps engineer in Singapore and spent much of my first year figuring out how MigrationWiz ran in production. Now that I knew the system well, I had more room to ask what we could improve and what the business needed from us next.

One of the clearest examples came when a government customer needed to migrate its email to the Microsoft cloud.

## MigrationWiz in a Box

The customer used an Azure environment built for government workloads. They needed to run the migration themselves inside that environment. To make that possible, we had to take a product we were used to running in our own cloud, package it into something portable, and deploy it in theirs. We called it **MigrationWiz in a Box**.

We’d spent years making MigrationWiz work in an environment we controlled. Now we had to figure out what it took to run the whole product somewhere else. It was one of the most challenging projects I worked on at BitTitan, and the customer successfully completed the migration.

It was also the first time I could see how much revenue a specific piece of work my team had done brought in. I was used to seeing the results of DevOps work in things like a smoother release or a production incident resolved. Here, I could point to a customer who could migrate their email because of something we’d built. I’m still proud of that.

## Moving databases off Azure VMs

We were getting tired of provisioning another server every time something needed to scale. A lot of our infrastructure still ran on VMs, including databases we managed ourselves. I led the work to move those databases and other workloads to Azure managed services. That reduced the number of servers we had to provision and maintain directly.

## My first steps into security

Our IT team handled much of the company’s security, and our team handled issues tied to the application. Web crawlers could drive up traffic to our services, and port scans were a regular occurrence. I helped set up firewall rules and automate some IP blocking so the services could keep running with fewer disruptions.

I also learned why customers sent us security questionnaires in the first place. They were trusting MigrationWiz with their email migrations and needed to understand how we protected the service. We were answering many of the same questions for different customers, so we worked through the CAIQ and documented our answers in one place. That gave sales a resource they could use for future reviews.

There was still plenty of day-to-day work, from managing the Elastic Stack to joining war rooms when something broke in production. That work gave me a close view of where we were spending our time. As a senior engineer, I could use what I’d learned from running the system to decide what was worth changing, whether that meant taking databases off VMs or getting MigrationWiz to run in a customer’s cloud.

[Read about my time as a DevOps Engineer II at BitTitan](/posts/bittitan/)

[Back to my career timeline](/about/#career-bittitan-senior)
