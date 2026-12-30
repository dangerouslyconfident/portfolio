---
title: Chal Yaaar Run Club
order: 2
year: 2026
cats: [web]
tagline: "A run club's website and admin: sign-ups, payments and run-day check-in."
role: Design & development, as the club's CTO
status: In private preview
stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "PostgreSQL", "Neon", "Vercel Blob", "Cashfree Payments", "Playwright", "GitHub Actions"]
skills: ["Full-stack architecture", "Database design", "Payments integration", "Authentication & security", "Admin tooling", "Automated testing"]
links: {}
tone: "linear-gradient(135deg, #1f6bff, #02060f)"
# Taken from a local copy filled with made-up runners, never the club's real data
cover:
  src: ../../assets/projects/chal-yaaar/home.png
  alt: "The Chal Yaaar homepage opening on the next run, with its date, venue, price, spots left and a register button"
  position: 50% 0%
gallery:
  - src: ../../assets/projects/chal-yaaar/export-and-clear.png
    caption: "Download a finished run as Excel, then clear it from the database (sample data)"
    position: 50% 100%
  - src: ../../assets/projects/chal-yaaar/cleared.png
    caption: The same run after clearing, with its totals kept
    position: 50% 0%
  - src: ../../assets/projects/chal-yaaar/overview.png
    caption: The admin overview
    position: 50% 0%
  - src: ../../assets/projects/chal-yaaar/sign-ups.png
    caption: Sign-ups for a run, and where they came from
    position: 50% 0%
  - src: ../../assets/projects/chal-yaaar/run-day-desk.png
    caption: The check-in desk on the day of a run
    position: 50% 0%
---

## Overview

Chal Yaaar is a run club in Bengaluru, and this is the site built to run it. Runners find the next run, sign up, pay and get a pass with a QR code. The organisers handle everything else from an admin dashboard, without touching code.

It is a full-stack Next.js app. The public pages, runner accounts, admin dashboard and API all live in one TypeScript codebase, backed by a Postgres database, file storage and online payments.

## Key features

- **Sign-ups and payments**: Free and paid runs, group bookings, ticket types, early-bird prices, discount codes and add-ons, with payments through Cashfree.
- **Excel export and clean-up**: Admins can download everything about a finished run as one Excel file, then clear it from the database.
- **Check-in on the day**: Volunteers scan the QR code on a pass or search by name. Several phones can work the desk at once.
- **Waitlist**: When a spot frees up, it is offered to the next person and held for a set time.
- **Money book**: Online payments and refunds are recorded automatically, next to cash, sponsorship and expenses added by hand.
- **Editable website**: The team can rearrange the homepage, change the colours, add pages and go back to an earlier version.

## Exporting and clearing a run

Once a run is over, its sign-ups take up database space and hold personal details the club no longer needs online. An admin can download the whole run as a single Excel file, with separate sheets for the runners and their answers, the payments, the money book and a summary.

Clearing is only possible from a day after the run, and only while that download still matches the data. If anything changes in between, such as a late check-in or a refund, the file has to be downloaded again first.

The clean-up then runs as one database transaction, so it either finishes completely or changes nothing. Names, contact details, answers and sign-up payments are removed. The run's page and totals stay, and the money book keeps its amounts without the names.

## How it is built

The backend uses Next.js server actions and API routes. Production runs on Neon Postgres, while local development uses Postgres inside the Node process, so the site starts without any accounts or setup.

- A database lock and a single conditional insert protect the last spot, so two people can't book it at the same moment.
- The server confirms every payment with Cashfree directly instead of trusting the browser, and checks the signature on each webhook.
- Team logins use scrypt password hashes, sessions stored on the server and optional two-step sign-in. Volunteers get a check-in-only login that never shows payments or full phone numbers.
- 116 browser tests and 67 unit tests cover sign-up, payments, refunds, check-in, the website editor and the export.
