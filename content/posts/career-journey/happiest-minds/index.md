---
title: "My first production deployment at Happiest Minds Technologies"
description: "Taking responsibility for production for the first time, from a paper checklist to launching new websites."
date: 2026-11-30
image: /images/career/covers/happiest-minds.webp
imageAlt: "Happiest Minds logo"
tags:
  - career-journey
  - devops
---

*Bengaluru · 2017–2019*

## Achievements at a glance

- Built production environments from scratch and set up CI/CD pipelines that helped launch three products within a year, with no P1 incidents during those launches.
- Improved monitoring and on-call alerting, bringing incident detection and response time down from hours to minutes.
- Identified and removed unused resources in the cloud environment, saving about $30,000 a year.

## A smaller project and a bigger responsibility

I moved to Happiest Minds Technologies after four years at Accenture. The company was smaller, and so was the project I joined. But my part in it was bigger. At Accenture, I’d worked in development, test, and mostly UAT. In four years, I’d never had access to production.

At Happiest Minds, I was the only DevOps engineer on my project. I had to build the production environments and deploy to them myself. I already knew how to set up a pipeline and troubleshoot a deployment. What I hadn’t experienced was being the person who had to decide whether it was safe to take the next step on a live system.

## Copy the files. Restart the service.

My first production deployment was simple. Copy the files, then restart the service.

I wrote every step down on paper. I’d do a step, tick the box, and write down the time. Then I’d do the next step, tick the next box, and write down the time again. I was four years into my career, and I was scared to copy files and restart a service.

I can laugh about how much I wrote down for two steps. I’d probably still use a checklist. The thing I remember most is how different the same task felt in production. I’d done deployments before, but this time I was responsible for the live environment. There was no other DevOps engineer on the project to take over if I got stuck.

## Building the environments I’d have to deploy to

Over time, I went from deploying to a production environment to building new ones from scratch. I set up the infrastructure and databases and built the pipelines we used to release changes. Those environments supported several new websites, and the launches went ahead without a P1 incident.

We used Sitefinity, a content management system that let the team put websites together quickly. That helped on the application side. There was still a production environment to build, a database to set up, and a deployment process to make repeatable. I got to work on all of those pieces and see how the decisions I made while setting up an environment affected the team when it was time to go live.

My responsibilities continued after launch. I connected monitoring and on-call tools so alerts would reach someone who could investigate them. I also looked through our cloud usage and found resources we could stop paying for. My first production deployment had made me think hard about what happened during a release. Running those environments made me pay more attention to what happened in the weeks and months after one.

## Finding my way beyond Windows and Azure

Most of my experience up to that point was with Windows, Azure, and Microsoft tooling. Linux was still alien to me. I’d never even used SSH to log in to a Linux machine. I was seeing more people talk about AWS and Kubernetes, and I wanted to know how much of what I’d learned carried over.

I first tried Kubernetes on my own, through what people were sharing online. I also decided to study for the AWS Certified Developer – Associate exam and earned the certification in 2018. I’ll tell the story of how I prepared in [a separate post](/posts/aws/). What mattered to me at the time was finding out whether I could take the ideas I knew from one set of tools and apply them somewhere unfamiliar.

## What I took into my next role

I joined Happiest Minds knowing how to build and deploy software in the environments I’d worked in. By the time I left, I’d built production environments, launched websites, and had to think about how the team would operate them afterward. I’d also started learning outside the stack I was comfortable with.

When I think back to that job, I still picture the paper checklist. I wouldn’t tell that version of myself to stop being nervous. I’d tell him that writing down what he was about to do, checking each step, and keeping track of what happened were good instincts. He’d use them on much bigger deployments later.

[Back to my career timeline](/about/#career-happiest-minds)
