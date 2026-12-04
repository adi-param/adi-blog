---
title: "My first four years in software engineering at Accenture"
description: "From a failed database patch to automating deployments, the lessons that shaped my first four years in DevOps."
date: 2026-11-30
image: /images/career/covers/accenture.webp
imageAlt: "Accenture logo"
tags:
  - career-journey
  - devops
---

*Hyderabad · 2013–2017*

## Achievements at a glance

- Helped migrate source control from Team Foundation Server (TFS) to Git and reorganise the code into repositories by service, bringing build time down from about 90 minutes to 10.
- Automated build-agent provisioning with PowerShell and built CI/CD workflows that made deployments more consistent.
- Created reusable Azure deployment templates, helped move Windows workloads to Azure, and supported build and deployment operations for an estate of around 60 applications.

## At least I wouldn’t have to write code every day

I studied electrical and electronics engineering. My first job out of college was as a software engineer at Accenture. I went through Greenfield training and learned the basics of programming. That gave me somewhere to start. Then I joined my first project and found out how much there was to learn on the job.

My first project was for a large technology company. The scale felt intimidating, but when I found out I’d be working as a build and deployment engineer, I remember feeling relieved. *At least I won’t have to write code for a living every day.*

I hadn’t thought about who would get called when a deployment finished and the website wouldn’t come up.

## The database patch that failed twice

The developers made the database changes. My job was to generate a SQL script that took the database from its current state to the state the application needed. A patch could create a table, modify a stored procedure, and apply several other changes in the same run.

One patch made it through Dev and Test, then failed in user acceptance testing, or UAT. The script had already created a table by the time it hit an error while modifying a stored procedure. When it stopped, the table was still there.

The developer fixed the stored procedure, and I expected we could rerun the patch and get on with testing. Instead, it failed on the first step. It was trying to create a table that now existed.

I’d assumed that once the original error was fixed, we could start again. I hadn’t thought about what state the first attempt had left the database in.

That sounds obvious to me now. At the time, all I could think was, *I generated this patch, it’s stuck in UAT, and about twenty people are waiting to test.* I’d made mistakes in college. I’d never had a whole team waiting on one of them.

Once I understood why the retry was failing, I explained it to the developers. They understood straight away and helped me work out how to prepare a rollback script alongside the patch. Before the next deployment, we could talk through what to do if it stopped halfway.

I still ask a version of that question today. *If this fails halfway through, what state are we in, and what can we safely do next?*

## It worked in Dev. What changed in UAT?

On the web application side, I generated `.msi` packages and deployed them to Windows servers with Octopus Deploy. After a deployment, I’d log into the server, open the site locally, and check the configuration and certificate in Internet Information Services (IIS).

A lot of the problems came down to small things. You’d change a certificate and forget to select the new one in IIS. You’d carry over a configuration value that worked in Dev but needed to be different in UAT. A setting would be on when it should have been off. Any one of those could leave you staring at a site that wouldn’t load.

When that happened, the developers wanted to know what I’d changed and when they could get back to work. More often than I’d like to admit, I had no idea where to look. I’d go find a senior engineer and ask them to help me make sense of the error.

After seeing enough of the same failures, I began to recognise them. I knew which settings to check first, and I could fix more of the common problems myself. That was one of the first ways I could tell I was getting better at the job. An error that would have sent me straight to a senior engineer a few months earlier was now something I could start investigating on my own.

## Git was the first thing I went off and learned on my own

When the team started moving source control from TFS to Git, I knew a big change was coming and had only a vague idea of what Git was. So I went online and started reading before anyone gave me a task. I remember that because, up to then, I usually learned something when someone showed me how to do it or when it broke. This time, I wanted to understand what was coming before I had to work on it.

Around the migration, I started learning continuous integration and deployment in the tooling that became Azure DevOps. I learned how to set up build workflows, how deployment pipelines authenticated to the right servers, and how to turn the steps I’d been doing by hand into PowerShell scripts. I wrote a lot of PowerShell. Many of the scripts did variations of the same job, but I got to see how all those steps fit together.

Once we automated more of the process, the site went down less often after deployments. My first reaction was very practical. *If the pipeline runs the same steps every time, at least nobody can say I clicked the wrong thing.*

A pipeline could still deploy a bad configuration. What changed was that we could see which steps had run and narrow down what to check. That mattered when people were waiting for the site to come back and I was trying to work out what had changed.

## Seeing what was on the other side of the login

Before Azure, another team built the servers. I got the credentials, logged in, and deployed the application. That was about as much of the infrastructure as I saw.

I played a small part in moving some of the Windows workloads to Azure virtual machines. It was my first look at the cloud and at the work that happened before someone handed me a login. I could see how the server I deployed to was provisioned and how it fit into the rest of the environment. That gave me a better picture of where my work started and what it depended on.

## The engineer who left four years later

Toward the end of my time at Accenture, I came across the word *DevOps* and started reading about it. It helped me connect things I’d learned separately. A developer commits a change. A build produces a package. A pipeline has to authenticate to the right server and deploy it. A database patch has to account for what happens if it stops halfway. And after all of that, someone still has to check that the application actually works.

By the time I left in 2017, I was doing DevOps work with a focus on operations. I could set up a build or deployment pipeline, automate repeatable steps with PowerShell, and investigate the common reasons a Windows web application wouldn’t start. I was doing that as part of a team supporting around 60 applications. On my first day, I’d been relieved I wouldn’t have to write code every day. Four years later, writing scripts was one of the most useful things I could do.

These days, I work across software delivery, infrastructure, and security. I still judge a deployment process partly by how it helps the person who has to deal with a failure. Can they tell what ran? Can they see what changed? Do they know where it’s safe to start again?

I learned to care about those questions at Accenture, when I was the person looking at the error and twenty people were waiting.

[Back to my career timeline](/about/#career-accenture)
