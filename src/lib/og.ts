/*
  The preview image a project link shows on WhatsApp, LinkedIn, Discord and so on,
  drawn at build time in the style of the site: 1200 x 630, text on the left and
  the project's screenshot on the right. Without a screenshot, the text gets the
  whole width over the project's own colours.
*/
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import satori from "satori";
import sharp from "sharp";
import { SITE } from "../data/site";
import { catLabel, isTeamProject, type Project } from "./projects";

export const OG = { width: 1200, height: 630 };
/** The screenshot is this wide and as tall as its shape needs, up to maxHeight */
const SHOT = { width: 620, maxHeight: 420, middle: 340 };

const colors = { bg: "#031311", fg: "#d6fff4", muted: "#8fc4b6", accent: "#5ff5d2", line: "rgba(95,245,210,0.35)" };

const font = async (name: string, pkg: string, weight: 400 | 500 = 400) => ({
  name,
  weight,
  data: await readFile(join(process.cwd(), `node_modules/@fontsource/${pkg}/files/${pkg}-latin-${weight}-normal.woff`)),
});
const fonts = Promise.all([
  font("Serif", "instrument-serif"),
  font("Sans", "inter"),
  font("Mono", "jetbrains-mono"),
  font("Pixel", "vt323"),
]);

type Node = { type: string; props: Record<string, unknown> };
const box = (style: Record<string, unknown>, ...children: (Node | string)[]): Node => ({
  type: "div",
  props: { style: { display: "flex", ...style }, children },
});

/** The bright corners every panel on the site has. */
const corners = (size: number) =>
  (["top", "bottom"] as const).flatMap((y) =>
    (["Left", "Right"] as const).map((x) =>
      box({
        position: "absolute",
        [y]: -1,
        [x.toLowerCase()]: -1,
        width: size,
        height: size,
        [`border${y === "top" ? "Top" : "Bottom"}`]: `2px solid ${colors.accent}`,
        [`border${x}`]: `2px solid ${colors.accent}`,
      }),
    ),
  );

/** Faint horizontal lines, as if the picture were on a CRT. */
const scanlines = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${OG.width}" height="${OG.height}"><defs><pattern id="p" width="4" height="4" patternUnits="userSpaceOnUse"><rect y="3" width="4" height="1" fill="#000" fill-opacity="0.22"/></pattern></defs><rect width="100%" height="100%" fill="url(#p)"/></svg>`,
);

async function screenshot(p: Project): Promise<Node | null> {
  const image = p.data.thumb ?? p.data.cover;
  // Astro keeps the original file's path on the image, but not in its types
  const path = (image?.src as { fsPath?: string } | undefined)?.fsPath;
  if (!image || !path) return null;
  const { width } = SHOT;
  const height = Math.min(SHOT.maxHeight, Math.round((width * image.src.height) / image.src.width));
  const top = image.position?.endsWith(" 0%") ?? false;
  const data = await sharp(path)
    .resize(width, height, { fit: "cover", position: top ? "top" : "centre" })
    .png()
    .toBuffer();
  return box(
    { position: "absolute", right: 56, top: SHOT.middle - height / 2 - 11, padding: 10, border: `1px solid ${colors.line}`, backgroundColor: "rgba(95,245,210,0.06)" },
    { type: "img", props: { src: `data:image/png;base64,${data.toString("base64")}`, width, height, style: { borderRadius: 4 } } },
    ...corners(18),
  );
}

export async function projectOg(p: Project): Promise<Buffer> {
  const shot = await screenshot(p);
  const { title, tagline, tone, year } = p.data;
  const width = shot ? 420 : 940;
  // Long names wrap, but a single word never has to be split
  const longest = Math.max(...title.split(" ").map((w) => w.length));
  const titleSize = Math.min(shot ? 104 : 148, Math.floor(width / (longest * 0.44)));

  const tree = box(
    { ...OG, position: "relative", backgroundColor: colors.bg, color: colors.fg, fontFamily: "Sans" },
    shot
      ? box({ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 18% 30%, rgba(47,217,180,0.24), rgba(3,19,17,0) 62%)" })
      : box({ position: "absolute", inset: 0, opacity: 0.5, backgroundImage: tone }),
    shot ? "" : box({ position: "absolute", inset: 0, backgroundImage: "linear-gradient(90deg, rgba(3,19,17,0.88), rgba(3,19,17,0.35))" }),
    box(
      { position: "absolute", left: 56, right: 56, top: 44, justifyContent: "space-between", alignItems: "center" },
      box({ fontFamily: "Pixel", fontSize: 42, color: colors.accent, textShadow: "0 0 14px rgba(95,245,210,0.6)" }, "AK_"),
      box({ fontFamily: "Mono", fontSize: 21, color: colors.muted }, "aakashk.is-a.dev"),
    ),
    box(
      { position: "absolute", left: 56, top: 120, bottom: 68, width, flexDirection: "column", justifyContent: "center" },
      box({ fontFamily: "Mono", fontSize: 21, letterSpacing: 2.5, color: colors.accent }, `${catLabel(p)} · ${year}`.toUpperCase()),
      box({ marginTop: 18, fontFamily: "Serif", fontSize: titleSize, lineHeight: 1, letterSpacing: titleSize * -0.02 }, title),
      box({ marginTop: 26, fontSize: !shot ? 32 : tagline.length > 100 ? 24 : 27, lineHeight: 1.4, color: colors.muted, lineClamp: 5, display: "block", textWrap: "balance" }, tagline),
    ),
    shot ?? "",
    box({ position: "absolute", left: 56, bottom: 40, fontFamily: "Mono", fontSize: 19, color: colors.muted }, `by ${SITE.name}${isTeamProject(p) ? " & team" : ""}`),
  );

  const svg = await satori(tree as never, { ...OG, fonts: await fonts });
  return sharp(Buffer.from(svg))
    .composite([{ input: scanlines }])
    .jpeg({ quality: 88, chromaSubsampling: "4:4:4", mozjpeg: true })
    .toBuffer();
}
