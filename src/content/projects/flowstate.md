---
title: FlowState
order: 3
year: 2026
cats: [web]
tagline: MERN productivity suite with daily time quotas and a focus guardian that blocks distractions.
role: Design & development
status: End-term project
stack: ["React 18", "Vite", "React Router", "Recharts", "Node.js", "Express", "MongoDB", "Mongoose", "JWT", "Chrome Extension (MV3)", "Web Audio API", "Gemini API"]
skills: ["Full-stack architecture", "REST API design", "Authentication & security", "Browser extension development", "Data visualisation", "UI design systems"]
links:
  repo: https://github.com/dangerouslyconfident/flowState
tone: "radial-gradient(circle at 30% 30%, #5ff5d2, #031311 75%)"
cover:
  src: ../../assets/projects/flowstate/dashboard.png
  alt: "FlowState's dashboard: today's focus stats, the next tasks and an AI suggestion panel"
  position: 50% 0%
gallery:
  - src: ../../assets/projects/flowstate/tasks.png
    caption: "Tasks sorted into an Eisenhower matrix"
    position: 50% 0%
  - src: ../../assets/projects/flowstate/focus.png
    caption: "The focus timer, with soundscapes and a linked task"
    position: 50% 0%
  - src: ../../assets/projects/flowstate/analytics.png
    caption: "Analytics: streak, focus time and daily quota"
    position: 50% 0%
---

## Overview

FlowState is a full-stack MERN productivity platform built for deep focus. It combines detailed task planning, daily time quotas, real-time reminders and a Focus Guardian that intercepts distracting websites while a focus session is running.

It targets three common failures of to-do apps: plans with no deadlines or time estimates, reflexive context switching to sites like YouTube or Reddit, and reminders that are passive or missing altogether.

## Key features

- **Task planning**: Due dates, target times, priorities, Eisenhower-matrix quadrants, reminder offsets and subtasks, with optional AI decomposition through Gemini.
- **Daily quota engine**: Per-task daily focus budgets, scheduled focus slots and adherence tracking with progress bars.
- **Focus Guardian**: A Manifest V3 companion extension that syncs with the active session and intercepts blacklisted sites with an intervention screen.
- **In-app tab guard**: Detects when the user leaves mid-session, flashes the tab title and logs the distraction on return.
- **Notification engine**: Native desktop notifications plus synthesised Web Audio chimes, driven by a background reminder ticker.
- **Analytics**: 7, 14 and 30-day trends for focus minutes, quota compliance and a distraction-resistance score.

## Architecture

A React 18 + Vite client and the Manifest V3 extension both talk to a Node.js + Express REST API, with JWT bearer authentication on protected routes. Separate routers handle auth and blacklists, tasks and quotas, focus sessions and distractions, and analytics.

Data lives in MongoDB through Mongoose. When no database is configured the server falls back to an in-memory MongoDB instance, so the project runs with zero setup.

## Engineering notes

Passwords are hashed with bcrypt (12 rounds) and never serialised in responses, inputs are validated at the schema level, and the API is protected with Helmet, CORS rules and rate limiting.

All audio, including the rain, white-noise and alpha-wave focus soundscapes, is synthesised with the Web Audio API, so the app has no external media dependencies. AI features degrade to offline heuristics when no API key is present.
