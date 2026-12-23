/*
  Structured data (schema.org) for search engines: who the site belongs to, and
  that each project was made by the same person. Nobody sees it on the page.
*/
import { SITE } from "../data/site";
import { isTeamProject, projectUrl, type Project } from "./projects";
import { url } from "./paths";

const person = (site: URL) => ({ "@id": new URL(`${url()}#person`, site).href });

export function homeSchema(site: URL) {
  const home = new URL(url(), site).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${home}#website`, url: home, name: SITE.name, inLanguage: "en", publisher: person(site) },
      {
        "@type": "ProfilePage",
        url: home,
        isPartOf: { "@id": `${home}#website` },
        mainEntity: {
          "@type": "Person",
          ...person(site),
          name: SITE.name,
          alternateName: SITE.github,
          url: home,
          description: SITE.description,
          jobTitle: SITE.role,
          worksFor: { "@type": "Organization", name: "Chal Yaaar Run Club" },
          affiliation: ["BITS Pilani", "Scaler School of Technology"].map((name) => ({ "@type": "CollegeOrUniversity", name })),
          homeLocation: { "@type": "Place", name: SITE.location },
          sameAs: [`https://github.com/${SITE.github}`, `https://www.linkedin.com/in/${SITE.linkedin}/`],
        },
      },
    ],
  };
}

export function projectSchema(p: Project, site: URL, image: string) {
  const home = new URL(url(), site).href;
  const page = new URL(projectUrl(p), site).href;
  const { title, tagline, year, stack, links } = p.data;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": links.repo ? "SoftwareSourceCode" : "CreativeWork",
        name: title,
        description: tagline,
        url: page,
        image: new URL(image, site).href,
        dateCreated: String(year),
        keywords: stack.join(", "),
        codeRepository: links.repo,
        [isTeamProject(p) ? "contributor" : "author"]: { "@type": "Person", ...person(site), name: SITE.name, url: home },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE.name, item: home },
          { "@type": "ListItem", position: 2, name: title, item: page },
        ],
      },
    ],
  };
}
