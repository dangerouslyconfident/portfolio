---
title: interYT
order: 7
year: 2025
cats: [ai, web]
tagline: Chrome extension to ask questions about, summarise and analyse YouTube videos with Gemini.
role: Design & development
credits: Special thanks to shwetankg07
status: v1.1.0
stack: ["JavaScript", "Chrome Extensions (MV3)", "Gemini 2.5 Flash", "Google Search grounding", "jsPDF", "HTML & CSS"]
skills: ["Browser extension development", "LLM integration", "Prompt design", "Resilient DOM scraping", "Error handling & retries", "UX design"]
links:
  repo: https://github.com/dangerouslyconfident/interYT
tone: "radial-gradient(circle at 40% 60%, #a8ffe9, #0b5446 80%)"
cover:
  src: ../../assets/projects/interyt/popup-tabs.png
  alt: "interYT's popup, showing its Q&A, Comments and Tools tabs"
  position: 50% 0%
gallery:
  - src: ../../assets/projects/interyt/qa.png
    caption: "Ask a question about the video's transcript"
  - src: ../../assets/projects/interyt/tools.png
    caption: "Summaries, related videos, export and sharing"
  - src: ../../assets/projects/interyt/comments.png
    caption: "Fetch and summarise the top comments"
---

## Overview

interYT is a Chrome extension that turns any YouTube video into something you can query. It reads the transcript and page metadata, then uses Google's Gemini 2.5 Flash to answer questions, summarise the video, analyse the comments and suggest related content.

Answers are enriched with Google Search grounding and include clickable timestamps that jump straight to the relevant moment in the video.

## Key features

- **Video Q&A**: Context-aware answers built from the transcript, channel name and description.
- **Summaries**: Concise bullet-point summaries of the whole video.
- **Comment analysis**: Fetches top comments and produces an AI sentiment summary.
- **Related videos**: AI-suggested videos with direct links, falling back to YouTube search when no URL is available.
- **Export & share**: Save Q&A history and summaries to PDF, or share insights to WhatsApp and Telegram.
- **Secure settings**: Users supply their own Gemini key, kept in Chrome's local extension storage and sent only to the Gemini API.

## Engineering notes

YouTube changes its markup often, so the content script uses multiple fallback selectors for transcripts, metadata and comments. API calls retry with exponential backoff on rate limits and server errors.

Gemini can return answers in several shapes, so a tolerant response parser walks the whole payload to find the text. For related videos it understands nine different list formats.
