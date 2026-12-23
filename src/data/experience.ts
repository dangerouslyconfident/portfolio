// Experience shown in the About section, current role first.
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
    when: "2026 – now",
    role: "Chief Technology Officer",
    org: "Chal Yaaar Run Club",
    summary:
      "I run with the club and I'm building its website: sign-ups and payments for each run, plus an admin panel so the organisers can manage runs, photos and volunteers without touching code.",
    status: "Current",
  },
  {
    when: "2026",
    role: "Freelance web developer",
    org: "AI training company",
    place: "Pondicherry",
    summary:
      "Rebuilding the company's website in Next.js and Tailwind. Every course gets its own page, and there's an FAQ chatbot that runs in the browser with no AI model or server behind it.",
    status: "In review",
  },
];
