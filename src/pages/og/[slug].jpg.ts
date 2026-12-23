import type { APIRoute, GetStaticPaths } from "astro";
import { projectOg } from "../../lib/og";
import { getProjects, type Project } from "../../lib/projects";

// One link preview image per project: /og/touchi.jpg
export const getStaticPaths = (async () =>
  (await getProjects()).map((project) => ({ params: { slug: project.id }, props: { project } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ project: Project }> = async ({ props }) =>
  new Response(new Uint8Array(await projectOg(props.project)), { headers: { "Content-Type": "image/jpeg" } });
