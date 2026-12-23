// Experience shown in the About section, newest first.
// `status` is optional: leave it out for finished roles.

export interface Experience {
  when: string;
  role: string;
  org: string;
  place?: string;
  summary: string;
  status?: string;
}

export const EXPERIENCE: Experience[] = [
  {
    when: "2026",
    role: "Freelance web developer",
    org: "Freelance",
    place: "Pondicherry",
    summary:
      "Rebuilding the website for an AI training company in Next.js and Tailwind. Every course gets its own page, and there's a FAQ chatbot that runs in the browser with no AI model or server behind it.",
    status: "In review",
  },
  {
    when: "2026",
    role: "Chief Technology Officer",
    org: "Chal Yaaar Run Club",
    summary:
      "I run with the club and I'm building its website: sign-ups and payments for each run, plus an admin panel so the organisers can manage runs, photos and volunteers without touching code.",
    status: "In progress",
  },
];
