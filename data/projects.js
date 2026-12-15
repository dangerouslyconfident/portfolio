/*
  All project content lives here. The homepage list, the preview card and each
  project page (project.html?p=<slug>) are built from this file.

  Fields used by the project page:
  - overview:  paragraphs for the opening "Overview" section
  - features:  [{ title, text }] shown as the "Key features" grid
  - sections:  [{ heading, body: [paragraphs] }] for any further sections
  - stack:     technologies (shown in the "Stack & skills" card)
  - skills:    engineering skills the project exercised (same card)
  - status, credits: optional lines shown in the "Project" card
  - cover / gallery: screenshots, e.g. "assets/projects/flowstate/cover.webp"
                     and [{ src, caption }]. Left as null they show placeholders.
  Paragraphs may contain simple HTML such as <code> or <a>.
*/
window.PROJECTS = [
  {
    slug: "doomray",
    title: "DoomRay PPO",
    year: 2026,
    cats: ["ai", "games"],
    tagline: "A PPO-trained agent that plays ViZDoom from 64 ray sensors: hunting keycards, opening doors and finding the exit.",
    role: "Co-developer",
    credits: "Built with Ananth VJ, Darshan J and Bhuvanesh MS",
    status: "Competition entry, Yugaantar DevForge Track 1",
    stack: ["Python", "PyTorch", "ViZDoom", "Gymnasium-style env", "uv", "Git LFS"],
    skills: ["Reinforcement learning", "PPO", "Neural network design", "Curriculum training", "Experiment evaluation", "Performance profiling"],
    links: { repo: "https://github.com/dangerouslyconfident/doomray-ppo" },
    tone: "radial-gradient(circle at 62% 38%, #2fd9b4, #010807 72%)",
    overview: [
      "DoomRay is an autonomous player for ViZDoom, built for Yugaantar DevForge Track 1. It ships with a trained PyTorch policy, the PPO trainer used to produce it, and tooling to evaluate gameplay on any map.",
      "The challenge is a classic exploration problem: a locked door may require leaving it behind, finding the matching keycard and returning from a different direction while staying alive. DoomRay explores whether an agent can learn that sequence purely from experience when it can only sense its immediate surroundings.",
      "The released agent, C749, takes the current sensor readings each tick and returns the buttons to press, controlling movement, turning, firing, weapon selection and interaction with doors and switches.",
    ],
    features: [
      { title: "Ray-based perception", text: "64 rays describe the surrounding geometry, encoded with a circular convolution so the first and last rays are treated as neighbours." },
      { title: "Entity awareness", text: "A second encoder summarises up to 32 visible entities, combined with player vitals and the previous action." },
      { title: "Short-term memory", text: "The policy keeps the current feature vector plus the three before it, giving it context about recent movement." },
      { title: "Factored action heads", text: "Six learned heads map the shared features onto the simulator's nine buttons." },
      { title: "Fast CPU inference", text: "2.22 ms average per decision over 11,446 decisions, with an 8.84 ms 99th percentile." },
      { title: "Reproducible evaluation", text: "Matched-seed comparisons, audit reports and a frozen release with a published weight checksum." },
    ],
    sections: [
      {
        heading: "Training",
        body: [
          "Parallel workers play live episodes that mix exploration, combat, resource management and keycard routes. Proximal Policy Optimisation uses the resulting rewards to update the action probabilities.",
          "C749's lineage covers 324,864 simulator transitions and 7,614 optimiser steps, and the final weights are just 386 KiB.",
        ],
      },
      {
        heading: "Results",
        body: [
          "C749 cleared 3/3 straight keycard routes and 1/3 backtracking routes on controlled layouts. Transfer to unfamiliar maps remains the open problem: on 16 unseen Freedoom layouts it survived 3 of 32 games without completing a key route.",
          "A later key-recovery model, U845, raised matched exits from 4/8 to 7/8 but died on a guarded route C749 had cleared, so C749 remains the competition entry. The repository documents these trade-offs openly, alongside the full research archive.",
        ],
      },
    ],
    cover: null,
    gallery: null,
  },
  {
    slug: "flowstate",
    title: "FlowState",
    year: 2026,
    cats: ["web"],
    tagline: "MERN productivity suite with daily time quotas and a focus guardian that blocks distractions.",
    role: "Design & development",
    status: "End-term project",
    stack: ["React 18", "Vite", "React Router", "Recharts", "Node.js", "Express", "MongoDB", "Mongoose", "JWT", "Chrome Extension (MV3)", "Web Audio API", "Gemini API"],
    skills: ["Full-stack architecture", "REST API design", "Authentication & security", "Browser extension development", "Data visualisation", "UI design systems"],
    links: { repo: "https://github.com/dangerouslyconfident/flowState" },
    tone: "radial-gradient(circle at 30% 30%, #5ff5d2, #031311 75%)",
    overview: [
      "FlowState is a full-stack MERN productivity platform built for deep focus. It combines detailed task planning, daily time quotas, real-time reminders and a Focus Guardian that intercepts distracting websites while a focus session is running.",
      "It targets three common failures of to-do apps: plans with no deadlines or time estimates, reflexive context switching to sites like YouTube or Reddit, and reminders that are passive or missing altogether.",
    ],
    features: [
      { title: "Task planning", text: "Due dates, target times, priorities, Eisenhower-matrix quadrants, reminder offsets and subtasks, with optional AI decomposition through Gemini." },
      { title: "Daily quota engine", text: "Per-task daily focus budgets, scheduled focus slots and adherence tracking with progress bars." },
      { title: "Focus Guardian", text: "A Manifest V3 companion extension that syncs with the active session and intercepts blacklisted sites with an intervention screen." },
      { title: "In-app tab guard", text: "Detects when the user leaves mid-session, flashes the tab title and logs the distraction on return." },
      { title: "Notification engine", text: "Native desktop notifications plus synthesised Web Audio chimes, driven by a background reminder ticker." },
      { title: "Analytics", text: "7, 14 and 30-day trends for focus minutes, quota compliance and a distraction-resistance score." },
    ],
    sections: [
      {
        heading: "Architecture",
        body: [
          "A React 18 + Vite client and the Manifest V3 extension both talk to a Node.js + Express REST API, with JWT bearer authentication on protected routes. Separate routers handle auth and blacklists, tasks and quotas, focus sessions and distractions, and analytics.",
          "Data lives in MongoDB through Mongoose. When no database is configured the server falls back to an in-memory MongoDB instance, so the project runs with zero setup.",
        ],
      },
      {
        heading: "Engineering notes",
        body: [
          "Passwords are hashed with bcrypt (12 rounds) and never serialised in responses, inputs are validated at the schema level, and the API is protected with Helmet, CORS rules and rate limiting.",
          "All audio, including the rain, white-noise and alpha-wave focus soundscapes, is synthesised with the Web Audio API, so the app has no external media dependencies. AI features degrade to offline heuristics when no API key is present.",
        ],
      },
    ],
    cover: null,
    gallery: null,
  },
  {
    slug: "subtrack",
    title: "subtrack",
    year: 2026,
    cats: ["web"],
    tagline: "Subscription tracker that helps you save money for Steam sales.",
    role: "Design & development",
    status: "Live on Vercel",
    stack: ["React 19", "Vite", "Tailwind CSS 4", "Firebase Auth", "Cloud Firestore", "Recharts", "Framer Motion", "React Router"],
    skills: ["Front-end architecture", "Authentication flows", "NoSQL data modelling", "Data visualisation", "Responsive UI", "Deployment"],
    links: {
      live: "https://subtrack-mauve.vercel.app",
      repo: "https://github.com/dangerouslyconfident/subtrack",
    },
    tone: "linear-gradient(135deg, #c9fff1, #0b3a31)",
    overview: [
      "subtrack is a web app for keeping recurring subscriptions under control. It shows what you are paying each month, what is about to renew and where the money goes, so unused services can be cut and the savings put somewhere better, like the next Steam sale.",
      "Accounts are backed by Firebase Authentication, and each user's subscriptions are stored in Cloud Firestore so they follow you across devices.",
    ],
    features: [
      { title: "Smart add flow", text: "Autocomplete from a built-in catalogue of popular services and their real plans, with monthly and yearly billing cycles." },
      { title: "Upcoming charges", text: "A renewal radar that highlights which subscriptions are about to bill next." },
      { title: "Multi-currency", text: "Costs are converted and formatted in the user's chosen currency, which is remembered between visits." },
      { title: "Analytics", text: "Category breakdowns and spending trends rendered with Recharts." },
      { title: "Monthly reports", text: "Monthly totals are synced to Firestore automatically to build a spending history." },
      { title: "Protected routes", text: "Login and registration with route guards keeping the dashboard and analytics private." },
    ],
    sections: [
      {
        heading: "How it is built",
        body: [
          "The client is a React 19 single-page app built with Vite and styled with Tailwind CSS 4, using Framer Motion for transitions. Shared state such as the signed-in user and currency settings lives in React context providers.",
          "A small service layer wraps Firestore for creating, reading, updating and deleting subscriptions and for syncing monthly reports. The app is deployed on Vercel.",
        ],
      },
    ],
    cover: null,
    gallery: null,
  },
  {
    slug: "shell",
    title: "Shell from scratch",
    year: 2026,
    cats: ["systems"],
    tagline: "A POSIX-style shell written in Java for the CodeCrafters challenge.",
    role: "Development",
    status: "CodeCrafters “Build Your Own Shell” challenge",
    stack: ["Java", "Maven", "ProcessBuilder API"],
    skills: ["Systems programming", "Parsing & tokenisation", "Process management", "I/O redirection", "Job control", "Test-driven development"],
    links: { repo: "https://github.com/dangerouslyconfident/ccbuildyourownshell" },
    tone: "radial-gradient(circle at 70% 35%, #1aa88f, #02100e 70%)",
    overview: [
      "A POSIX-style command shell written in Java as part of the CodeCrafters “Build Your Own Shell” challenge. It runs as an interactive REPL that parses input, executes built-in commands and launches external programs found on the system PATH.",
      "Each stage of the challenge is verified against an automated test suite, which pushed the implementation towards the edge-case behaviour of real shells rather than a simplified imitation.",
    ],
    features: [
      { title: "Built-in commands", text: "<code>echo</code>, <code>type</code>, <code>pwd</code>, <code>cd</code> (including <code>~</code>), <code>jobs</code> and <code>exit</code>." },
      { title: "External programs", text: "Resolves executables by searching PATH and runs them in the shell's current working directory." },
      { title: "Quoting & escaping", text: "A hand-written tokeniser handling single quotes, double quotes and backslash escapes." },
      { title: "Redirection", text: "Standard output and error redirection with <code>&gt;</code>, <code>&gt;&gt;</code>, <code>2&gt;</code> and <code>2&gt;&gt;</code>." },
      { title: "Pipelines", text: "Multi-stage pipelines joined with <code>|</code>, mixing built-ins and external commands." },
      { title: "Background jobs", text: "Commands ending in <code>&amp;</code> run in the background, tracked and reaped through a job list." },
    ],
    sections: [
      {
        heading: "How it works",
        body: [
          "Input is tokenised character by character so quoting rules apply exactly as a POSIX shell would, then split into pipeline stages and scanned for redirection operators.",
          "External stages are launched with Java's <code>ProcessBuilder</code>, using <code>startPipeline</code> to connect them, while built-ins write to whichever stream the redirection targets. Background jobs are tracked in a job list and reaped before each prompt.",
        ],
      },
    ],
    cover: null,
    gallery: null,
  },
  {
    slug: "fluxdictate",
    title: "FluxDictate",
    year: 2025,
    cats: ["ai", "web"],
    tagline: "Offline, real-time speech-to-text with Whisper, FastAPI and React.",
    role: "Design & development",
    stack: ["Python", "FastAPI", "faster-whisper", "NumPy", "WebSockets", "React", "Vite", "Web Audio API", "Canvas"],
    skills: ["Speech recognition", "Real-time streaming", "Voice activity detection", "API design", "Audio processing", "Front-end development"],
    links: { repo: "https://github.com/dangerouslyconfident/devforge" },
    tone: "linear-gradient(160deg, #8fd9c6, #061e1a)",
    overview: [
      "FluxDictate is an offline speech-to-text engine for real-time dictation and batch processing. It runs entirely on the local machine using faster-whisper, so no audio or text ever leaves the device.",
      "A FastAPI backend streams audio over WebSockets to the transcription pipeline, and a React front end provides live dictation, a scene-based batch mode and a real-time audio visualiser.",
    ],
    features: [
      { title: "Live dictation", text: "A dedicated <code>base.en</code> Whisper model with tuned voice activity detection, targeting latency under 1.5 seconds." },
      { title: "Scene batch mode", text: "Record longer passages, then apply grammar correction and style transfer: neutral, formal, casual or concise." },
      { title: "Hallucination defence", text: "Regex filtering and VAD tuning to strip the phantom phrases Whisper is known to produce on silence." },
      { title: "Real-time visualiser", text: "Terminal-style frequency bars driven by the Web Audio API and drawn on canvas." },
      { title: "Fully offline", text: "All inference runs locally through faster-whisper, with no cloud services involved." },
      { title: "Configurable pipeline", text: "Adjustable VAD threshold and per-mode model selection." },
    ],
    sections: [
      {
        heading: "Architecture",
        body: [
          "The Python backend exposes FastAPI endpoints and a WebSocket stream. Incoming audio is gated by an RMS-based voice activity detector before being passed to the Whisper engine, and a post-processing stage filters known hallucinations before results are returned.",
          "The React + Vite front end captures microphone input, renders the visualiser and presents live and batch transcripts in a glass-style interface with a Dynamic Island-like control bar.",
        ],
      },
    ],
    cover: null,
    gallery: null,
  },
  {
    slug: "interyt",
    title: "interYT",
    year: 2025,
    cats: ["ai", "web"],
    tagline: "Chrome extension to ask questions about, summarise and analyse YouTube videos with Gemini.",
    role: "Design & development",
    credits: "Special thanks to shwetankg07",
    status: "v1.1.0",
    stack: ["JavaScript", "Chrome Extensions (MV3)", "Gemini 2.5 Flash", "Google Search grounding", "jsPDF", "HTML & CSS"],
    skills: ["Browser extension development", "LLM integration", "Prompt design", "Resilient DOM scraping", "Error handling & retries", "UX design"],
    links: { repo: "https://github.com/dangerouslyconfident/interYT" },
    tone: "radial-gradient(circle at 40% 60%, #a8ffe9, #0b5446 80%)",
    overview: [
      "interYT is a Chrome extension that turns any YouTube video into something you can query. It reads the transcript and page metadata, then uses Google's Gemini 2.5 Flash to answer questions, summarise the video, analyse the comments and suggest related content.",
      "Answers are enriched with Google Search grounding and include clickable timestamps that jump straight to the relevant moment in the video.",
    ],
    features: [
      { title: "Video Q&A", text: "Context-aware answers built from the transcript, channel name and description." },
      { title: "Summaries", text: "Concise bullet-point summaries of the whole video." },
      { title: "Comment analysis", text: "Fetches top comments and produces an AI sentiment summary." },
      { title: "Related videos", text: "AI-suggested videos with direct links, falling back to YouTube search when no URL is available." },
      { title: "Export & share", text: "Save Q&A history and summaries to PDF, or share insights to WhatsApp and Telegram." },
      { title: "Secure settings", text: "Users supply their own Gemini key, kept in Chrome's local extension storage and sent only to the Gemini API." },
    ],
    sections: [
      {
        heading: "Engineering notes",
        body: [
          "YouTube changes its markup often, so the content script uses multiple fallback selectors for transcripts, metadata and comments. API calls retry with exponential backoff on rate limits and server errors.",
          "Gemini can return answers in several shapes, so a tolerant response parser walks the whole payload to find the text. For related videos it understands nine different list formats.",
        ],
      },
    ],
    cover: null,
    gallery: null,
  },
  {
    slug: "py-rng",
    title: "py-rng",
    year: 2024,
    cats: ["games"],
    tagline: "Text-based fan game of Sol's RNG, written entirely in Python.",
    role: "Game design & development",
    stack: ["Python"],
    skills: ["Game design", "Probability systems", "State management", "Save / load persistence", "CLI interface design"],
    links: { repo: "https://github.com/dangerouslyconfident/py-rng" },
    tone: "linear-gradient(120deg, #4f8f80, #020b09)",
    overview: [
      "py-rng is a text-based fan game inspired by the Roblox game Sol's RNG, written entirely in Python and played in the terminal.",
      "Players roll for auras of varying rarity, build up a collection and use what they find to craft and brew, with progress saved between sessions.",
    ],
    features: [
      { title: "Interactive main menu", text: "A fully navigable terminal menu tying the game's systems together." },
      { title: "Roll mode", text: "Weighted aura rolls with changing weather affecting the run." },
      { title: "Aura inventory", text: "A large collection of auras to discover and track." },
      { title: "Crafting", text: "Combine what you have rolled into new items." },
      { title: "Potion storage", text: "A dedicated menu for storing and managing potions." },
      { title: "Save system", text: "Persistent saves so a collection carries over between sessions." },
    ],
    sections: [],
    cover: null,
    gallery: null,
  },
];

window.PROJECT_CATEGORIES = { web: "Web", ai: "AI", games: "Games", systems: "Systems" };

// Captions for the screenshot placeholders when a project has no gallery yet
window.PROJECT_DEFAULTS = {
  gallery: ["Main screen", "Detail view", "In action"],
};
