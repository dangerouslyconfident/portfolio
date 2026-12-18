/** Who the site is about. Used by the layout, contact section and meta tags. */
export const SITE = {
  name: "Aakash Krishnasamy",
  role: "Developer",
  description:
    "Aakash Krishnasamy is a developer in Bengaluru building full-stack apps, games in Unity and Unreal, Flutter apps and AI tools.",
  email: "krishnasamyaakash@gmail.com",
  github: "dangerouslyconfident",
  linkedin: "aakash-krishnasamy",
  location: "Bengaluru, India",
  timeZone: "Asia/Kolkata",
} as const;

/** Project categories, in the order the Work filter tabs show them. */
export const CATEGORIES = {
  web: "Web",
  ai: "AI",
  games: "Games",
  systems: "Systems",
} as const;

export type Category = keyof typeof CATEGORIES;
export const CATEGORY_KEYS = Object.keys(CATEGORIES) as [Category, ...Category[]];

/** Shared by the "Favourite games" tile and the terminal's `games` command. */
export const GAMES = [
  "Metal Gear Solid V: The Phantom Pain",
  "Detroit : Become Human",
  "The Last Of Us",
] as const;
