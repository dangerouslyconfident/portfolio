---
title: subtrack
order: 4
year: 2026
cats: [web]
tagline: Subscription tracker that helps you save money for Steam sales.
role: Design & development
status: Live on Vercel
stack: ["React 19", "Vite", "Tailwind CSS 4", "Firebase Auth", "Cloud Firestore", "Recharts", "Framer Motion", "React Router"]
skills: ["Front-end architecture", "Authentication flows", "NoSQL data modelling", "Data visualisation", "Responsive UI", "Deployment"]
links:
  live: https://subtrack-mauve.vercel.app
  repo: https://github.com/dangerouslyconfident/subtrack
tone: "linear-gradient(135deg, #c9fff1, #0b3a31)"
# Taken from a local copy filled with sample subscriptions, not a real account
cover:
  src: ../../assets/projects/subtrack/dashboard.png
  alt: The subtrack dashboard with sample subscriptions, showing the monthly total, a form to add a service and the next renewals
  position: 50% 0%
gallery:
  - src: ../../assets/projects/subtrack/add.png
    caption: Adding a service, with suggestions from the built-in list
    position: 50% 0%
  - src: ../../assets/projects/subtrack/subscriptions.png
    caption: Upcoming renewals and every active subscription
  - src: ../../assets/projects/subtrack/analytics.png
    caption: Spending by category and by month
    position: 50% 0%
---

## Overview

subtrack is a web app for keeping recurring subscriptions under control. It shows what you are paying each month, what is about to renew and where the money goes, so unused services can be cut and the savings put somewhere better, like the next Steam sale.

Accounts are backed by Firebase Authentication, and each user's subscriptions are stored in Cloud Firestore so they follow you across devices.

## Key features

- **Smart add flow**: Autocomplete from a built-in catalogue of popular services and their real plans, with monthly and yearly billing cycles.
- **Upcoming charges**: A renewal radar that highlights which subscriptions are about to bill next.
- **Multi-currency**: Costs are converted and formatted in the user's chosen currency, which is remembered between visits.
- **Analytics**: Category breakdowns and spending trends rendered with Recharts.
- **Monthly reports**: Monthly totals are synced to Firestore automatically to build a spending history.
- **Protected routes**: Login and registration with route guards keeping the dashboard and analytics private.

## How it is built

The client is a React 19 single-page app built with Vite and styled with Tailwind CSS 4, using Framer Motion for transitions. Shared state such as the signed-in user and currency settings lives in React context providers.

A small service layer wraps Firestore for creating, reading, updating and deleting subscriptions and for syncing monthly reports. The app is deployed on Vercel.
