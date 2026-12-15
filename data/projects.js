/*
  All project content lives here. The homepage list, the preview card and each
  project page (project.html?p=<slug>) are built from this file.

  To add real content later:
  - cover:   path to a screenshot, e.g. "assets/projects/flowstate/cover.webp"
  - gallery: [{ src: "assets/projects/flowstate/1.webp", caption: "..." }, ...]
  - sections[].body: an array of paragraphs (plain text or simple HTML)
  Anything left as null shows a tidy placeholder.
*/
window.PROJECTS = [
  {
    slug: "flowstate",
    title: "FlowState",
    year: 2026,
    cats: ["web"],
    tagline: "MERN productivity suite with daily time quotas and a focus guardian that blocks distractions.",
    role: "Design & development",
    stack: ["React", "Node.js", "Express", "MongoDB"],
    links: { repo: "https://github.com/dangerouslyconfident/flowState" },
    tone: "radial-gradient(circle at 30% 30%, #ffc233, #1a1a1a 75%)",
    cover: null,
    sections: null,
    gallery: null,
  },
  {
    slug: "subtrack",
    title: "subtrack",
    year: 2026,
    cats: ["web"],
    tagline: "Subscription tracker that helps you save money for Steam sales.",
    role: "Design & development",
    stack: ["JavaScript", "HTML & CSS"],
    links: {
      live: "https://subtrack-mauve.vercel.app",
      repo: "https://github.com/dangerouslyconfident/subtrack",
    },
    tone: "linear-gradient(135deg, #ededed, #3a3a3a)",
    cover: null,
    sections: null,
    gallery: null,
  },
  {
    slug: "shell",
    title: "Shell from scratch",
    year: 2026,
    cats: ["systems"],
    tagline: "A POSIX-style shell written in Java for the CodeCrafters challenge.",
    role: "Development",
    stack: ["Java"],
    links: { repo: "https://github.com/dangerouslyconfident/ccbuildyourownshell" },
    tone: "radial-gradient(circle at 70% 35%, #ff8a00, #141414 70%)",
    cover: null,
    sections: null,
    gallery: null,
  },
  {
    slug: "fluxdictate",
    title: "FluxDictate",
    year: 2025,
    cats: ["ai", "web"],
    tagline: "Offline, real-time speech-to-text with Whisper, FastAPI and React.",
    role: "Design & development",
    stack: ["Python", "FastAPI", "Whisper", "React"],
    links: { repo: "https://github.com/dangerouslyconfident/devforge" },
    tone: "linear-gradient(160deg, #d4d4d4, #222)",
    cover: null,
    sections: null,
    gallery: null,
  },
  {
    slug: "interyt",
    title: "interYT",
    year: 2025,
    cats: ["ai", "web"],
    tagline: "Chrome extension to ask questions about, summarise and analyse YouTube videos with Gemini.",
    role: "Design & development",
    stack: ["JavaScript", "Chrome Extensions", "Gemini API"],
    links: { repo: "https://github.com/dangerouslyconfident/interYT" },
    tone: "radial-gradient(circle at 40% 60%, #ffe08a, #5c3b00 80%)",
    cover: null,
    sections: null,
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
    links: { repo: "https://github.com/dangerouslyconfident/py-rng" },
    tone: "linear-gradient(120deg, #a8a8a8, #0b0b0b)",
    cover: null,
    sections: null,
    gallery: null,
  },
];

window.PROJECT_CATEGORIES = { web: "Web", ai: "AI", games: "Games", systems: "Systems" };

// Used when a project has no sections / gallery of its own yet
window.PROJECT_DEFAULTS = {
  sections: ["Overview", "The problem", "What I built", "What I learned"],
  gallery: ["Main screen", "Detail view", "In action"],
};
