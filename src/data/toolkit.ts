/*
  The Toolkit section. Each tool lists the featured projects that use it (by slug,
  checked against src/content/projects at build time) and any other public repos
  that show it in use.
*/

export interface Tool {
  name: string;
  note: string;
  /** Slugs of featured projects (file names in src/content/projects) */
  projects?: string[];
  /** Keys of REPOS below */
  repos?: RepoKey[];
}

export interface Module {
  id: string;
  name: string;
  cat: keyof typeof TOOL_CATEGORIES;
  tools: Tool[];
}

export const TOOL_CATEGORIES = {
  lang: "Language",
  web: "Web",
  games: "Game engine",
  ai: "AI & ML",
  mobile: "Mobile",
} as const;

/** Other public repos (not featured as projects) that still show a tool in use */
export const REPOS = {
  mernlabt1: { name: "ShopKart", what: "MERN store", year: 2026 },
  devConnectSB: { name: "DevConnect API", what: "Spring Boot API", year: 2026 },
  justanotherbudgetingapp: { name: "PocketDepth", what: "budget tracker", year: 2026 },
  midterm3project: { name: "Job portal", what: "React app", year: 2026 },
  portfolio: { name: "This site", what: "source", year: 2026 },
  verycoolportfolio: { name: "verycoolportfolio", what: "old portfolio", year: 2025 },
  basictodoapp: { name: "Todo app", what: "vanilla JS", year: 2025 },
  sysm: { name: "sysm", what: "system monitor", year: 2024 },
} as const;

export type RepoKey = keyof typeof REPOS;

// Listed in this order so the modules flow into two balanced columns
export const MODULES: Module[] = [
  {
    id: "MOD-01",
    name: "Languages",
    cat: "lang",
    tools: [
      {
        name: "JavaScript",
        note: "My daily driver, from Chrome extensions to full MERN apps.",
        projects: ["flowstate", "subtrack", "interyt"],
        repos: ["mernlabt1", "justanotherbudgetingapp", "midterm3project", "verycoolportfolio", "basictodoapp"],
      },
      {
        name: "TypeScript",
        note: "Strict TypeScript across this site and the Chal Yaaar Run Club app, from database queries to client scripts.",
        projects: ["chal-yaaar"],
        repos: ["portfolio"],
      },
      {
        name: "Python",
        note: "From a terminal fan game and an offline speech-to-text engine to an RL agent that plays Doom.",
        projects: ["doomray", "fluxdictate", "py-rng"],
        repos: ["sysm"],
      },
      {
        name: "Java",
        note: "Wrote a POSIX-style shell from scratch; now building APIs with Spring Boot.",
        projects: ["shell"],
        repos: ["devConnectSB"],
      },
      {
        name: "C++",
        note: "Native tooling like touchi, a touchpad gesture engine for Windows and Linux, plus gameplay programming in Unreal Engine.",
        projects: ["touchi"],
      },
      { name: "C#", note: "Scripting gameplay and systems in Unity." },
      { name: "Dart", note: "The language behind my Flutter apps." },
    ],
  },
  {
    id: "MOD-03",
    name: "Game engines",
    cat: "games",
    tools: [
      { name: "Unity", note: "Building games and interactive worlds, scripted in C#." },
      { name: "Unreal Engine", note: "Making games in Unreal with C++." },
    ],
  },
  {
    id: "MOD-05",
    name: "Mobile",
    cat: "mobile",
    tools: [{ name: "Flutter", note: "Cross-platform mobile apps from a single Dart codebase." }],
  },
  {
    id: "MOD-02",
    name: "Web",
    cat: "web",
    tools: [
      {
        name: "React",
        note: "Component-driven interfaces for the Chal Yaaar site, FlowState, subtrack and FluxDictate.",
        projects: ["chal-yaaar", "flowstate", "subtrack", "fluxdictate"],
        repos: ["mernlabt1", "midterm3project"],
      },
      {
        name: "Next.js",
        note: "Runs the whole Chal Yaaar app: public pages, admin dashboard and API.",
        projects: ["chal-yaaar"],
      },
      {
        name: "Astro",
        note: "Builds this site: pre-rendered pages, typed content collections and only the JavaScript each page needs.",
        repos: ["portfolio"],
      },
      { name: "Node.js & Express", note: "The API layer behind FlowState.", projects: ["flowstate"], repos: ["mernlabt1"] },
      {
        name: "MongoDB",
        note: "Stores FlowState's tasks, quotas and focus sessions.",
        projects: ["flowstate"],
        repos: ["mernlabt1"],
      },
      {
        name: "PostgreSQL",
        note: "Holds the club's runs, sign-ups, payments and money book.",
        projects: ["chal-yaaar"],
      },
      { name: "FastAPI", note: "WebSocket backend that streams live transcription.", projects: ["fluxdictate"] },
      { name: "Spring Boot", note: "REST APIs in Java, like my devConnect API.", repos: ["devConnectSB"] },
      {
        name: "Chrome Extensions",
        note: "interYT lets you query any YouTube video; FlowState ships a focus-guard extension.",
        projects: ["interyt", "flowstate"],
      },
      {
        name: "HTML & CSS",
        note: "Hand-written CSS everywhere, including every pixel of this site's retro UI.",
        repos: ["portfolio", "justanotherbudgetingapp", "verycoolportfolio", "basictodoapp"],
      },
    ],
  },
  {
    id: "MOD-04",
    name: "AI & ML",
    cat: "ai",
    tools: [
      {
        name: "RL environments",
        note: "Designing environments and training agents with reinforcement learning, like a PPO player for ViZDoom.",
        projects: ["doomray"],
      },
      { name: "Whisper", note: "Local, offline speech recognition in FluxDictate.", projects: ["fluxdictate"] },
      {
        name: "Gemini API",
        note: "Q&A, summaries and comment analysis in interYT; AI task breakdown in FlowState.",
        projects: ["interyt", "flowstate"],
      },
    ],
  },
];
