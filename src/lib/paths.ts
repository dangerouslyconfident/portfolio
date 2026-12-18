// BASE_URL is "/" locally and "/portfolio" (or "/" on a custom domain) when deployed
const BASE = import.meta.env.BASE_URL.replace(/\/?$/, "/");

/** Resolve a site-relative path against the configured base path. */
export const url = (path = ""): string => BASE + path.replace(/^\//, "");
