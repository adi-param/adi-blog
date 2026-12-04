---
title: "Was my first AWS certification worth a fifth of my salary?"
description: "What preparing for AWS Certified Developer – Associate taught me about learning by doing and troubleshooting cloud networking."
date: 2026-11-30
image: /images/career/covers/aws.webp
imageAlt: "AWS Certified Developer – Associate badge"
tags:
  - career-journey
  - certifications
---

*AWS Certified Developer – Associate · November 2018*

The exam fee was about a fifth of my monthly salary in India. I mention that because it explains the pressure I felt. If I failed, paying for another attempt would hurt. I remember thinking, *I really have to pass this.*

It’s been eight years since I sat the exam. I still remember the weekend I spent racing through an Udemy course, the moment I found out I’d passed, and the message from IT asking what I was doing on my work laptop.

## Two days to finish the course

I bought an Udemy course and finished the whole thing over one weekend. It felt like a marathon. I watched one section after another, then looked online for practice tests and read blog after blog from people who’d already taken the exam. I wanted to know what they’d found difficult, how they’d prepared, and whether I was ready.

I also used AWS free credits to try some of the scenarios myself. That was where I found out how much easier it was to follow along with a course than to figure out why something I’d set up wasn’t working.

## The EC2 instance I couldn’t connect to

I spun up a test EC2 instance in my personal AWS account and couldn’t connect to it. I was using my office laptop, and I knew very little about networking. I’d come across security groups and network access control lists, but I didn’t yet understand what each one did or how to tell where the connection was failing.

So I opened every port I could think of. I changed both the security group and the network ACL. My thinking was about as simple as it sounds: *If I open everything, surely I’ll be able to connect.*

The activity triggered an alert on my work laptop, and IT reached out. I had to explain that I was learning AWS on a personal account and that the changes were on a test instance I’d created myself.

It was embarrassing, but it made me look at what I’d actually done. I’d had a specific problem, one connection that wouldn’t work, and I’d responded by opening the instance far more broadly than I needed to. Even if the connection had started working, I’d changed enough things at once that I still wouldn’t have known which rule mattered.

I’m glad I made that mistake on an instance I’d created to learn. I can imagine the pressure of trying to restore access in a real environment while people are waiting. That’s exactly when the shortcut starts to feel tempting. These days, when a connection fails, I want to understand what traffic I expect and where it’s being blocked before I change a rule.

## What I got for a fifth of my salary

I sat the exam and passed with a decent score. I was elated. After all the preparation and the worry about what it would cost to try again, seeing that I’d passed felt like a huge relief.

I still couldn’t tell you whether the credential made a difference to my profile at the time. What I can tell you is that without an exam to prepare for, I probably wouldn’t have started up an EC2 instance and tried to make it work myself. I might have learned the definitions of a security group and a network ACL and moved on. Instead, I got stuck and had to reckon with what I’d done to get unstuck.

A fifth of my monthly salary was a lot of money to spend on an exam. Eight years later, I’d still say it was worth it. I remember that I passed. I remember much more clearly what happened when I opened all those ports, and why I’d handle the same problem differently today.

[Back to my career timeline](/about/#career-aws)
