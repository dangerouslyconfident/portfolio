/* Off the clock: a tiny interactive terminal that works as a command line for the site. */
import { SITE } from "../data/site";
import { pad2 } from "../lib/format";
import { url } from "../lib/paths";
import { coarsePointer, onceVisible, reduceMotion } from "./env";

const tile = document.querySelector<HTMLElement>(".tile--term");

if (tile) {
  const screen = tile.querySelector<HTMLElement>(".term__screen")!;
  const out = tile.querySelector<HTMLElement>(".term__out")!;
  const form = tile.querySelector<HTMLFormElement>(".term__form")!;
  const input = tile.querySelector<HTMLInputElement>(".term__input")!;
  const history: string[] = [];
  let hIndex = 0;

  const esc = (s: string) =>
    s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const kv = (k: string, v: string) => `<span class="key">${k}</span>${v}`;
  const dim = (s: string) => `<span class="dim">${s}</span>`;

  const link = (href: string, text: string, external = false) =>
    `<a href="${esc(href)}"${external ? ' target="_blank" rel="noopener"' : ""}>${esc(text)}</a>`;

  // The cards around the terminal hold the personal facts; the terminal is a
  // command line for the site itself, so nothing here repeats a card.
  interface Entry { slug: string; title: string; year: number; cats: string; href: string }
  const projects: Entry[] = JSON.parse(tile.dataset.projects ?? "[]");
  const sections: Record<string, string> = {
    work: "work", projects: "work", about: "about", toolkit: "skills", skills: "skills",
    "off-the-clock": "me", me: "me", contact: "contact",
  };

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  };
  const find = (q: string) => {
    const n = Number(q);
    if (Number.isInteger(n) && n >= 1) return projects[n - 1];
    const s = q.toLowerCase();
    return projects.find((p) => p.slug === s || p.title.toLowerCase().startsWith(s));
  };

  const commands: Record<string, (args: string[]) => string[]> = {
    help: () => [
      dim("available commands:"),
      "  projects   open &lt;n&gt;   contact   theme",
      "  ls         cd &lt;dir&gt;   neofetch  whoami",
      "  resume     clear",
    ],
    whoami: () => ["aakash: developer, student and full-time tinkerer."],
    neofetch: () => [
      '<span class="hi">aakash</span>@<span class="hi">stealth16</span>',
      dim("----------------------"),
      kv("OS", "Arch Linux / Fedora"),
      kv("WM", "Hyprland (Wayland)"),
      kv("Dots", "hand-written, no prefab"),
      kv("Theme", "phosphor turquoise"),
      kv("Site", "Astro + TypeScript"),
    ],
    projects: () => {
      const width = Math.max(...projects.map((p) => p.title.length));
      return [
        ...projects.map(
          (p, i) => `${pad2(i + 1)}  ${link(p.href, p.title)}${" ".repeat(width - p.title.length + 2)}${dim(`${p.cats} · ${p.year}`)}`,
        ),
        dim("open &lt;n&gt; to read one"),
      ];
    },
    open: ([q]) => {
      if (!q) return ["usage: open &lt;number or name&gt;"];
      const p = find(q);
      if (!p) return [`open: no project called ${esc(q)}`, dim("try projects")];
      setTimeout(() => (location.href = p.href), 450);
      return [`opening ${esc(p.title)}…`];
    },
    contact: () => [
      kv("Mail", link(`mailto:${SITE.email}`, SITE.email)),
      kv("Git", link(`https://github.com/${SITE.github}`, `github.com/${SITE.github}`, true)),
      kv("In", link(`https://www.linkedin.com/in/${SITE.linkedin}/`, `linkedin.com/in/${SITE.linkedin}`, true)),
    ],
    resume: () => {
      const href = url(SITE.resume);
      window.open(href, "_blank", "noopener");
      return [`opening ${link(href, "resume.pdf", true)}…`];
    },
    theme: () => {
      document.querySelector<HTMLButtonElement>(".theme-toggle")?.click();
      return [`theme: ${document.documentElement.dataset.theme === "light" ? "light (printout)" : "dark (phosphor)"}`];
    },
    ls: () => ["work/  about/  toolkit/  off-the-clock/  contact/", dim("cd &lt;dir&gt; to jump there")],
    cd: ([dir = "~"]) => {
      const d = dir.replace(/\/$/, "").toLowerCase();
      const id = d === "~" || d === ".." || d === "/" ? "top" : sections[d];
      if (!id) return [`cd: ${esc(dir)}: no such directory`, dim("try ls")];
      go(id);
      return [];
    },
    exit: () => ["there is no exit. scroll instead."],
  };

  const print = (lines: string[]) => {
    out.insertAdjacentHTML("beforeend", lines.map((l) => `<div>${l || "&nbsp;"}</div>`).join(""));
    screen.scrollTop = screen.scrollHeight;
  };
  const echo = (cmd: string) => print([`${dim("aakash@stealth16:~$")} ${esc(cmd)}`]);
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  // Hidden command (not in help): rain over a perimeter fence, a searchlight
  // sweeping the yard, and a familiar line. 30 columns wide so it fits phones.
  const NIGHT = [
    " '    ,    '    ,    '    ,",
    "    _|_  '    ,    '    ,    '",
    " ' |[*]|=-.._    ,    '    ,",
    "   |___|  '  ``-.._  '    ,",
    " ,  |X|    ,    '  ``-._   '",
    "    |X|  '    ,    '    `\\  ,",
    " '  |X|    ,    '    , .::::.",
    " ___|X|_______________::::::::",
    " /\\/\\/\\/\\/\\/\\/\\/\\/\\/\\/\\/\\/\\/\\/",
    " \\/\\/\\/\\/\\/\\/\\/\\/\\/\\/\\/\\/\\/\\/\\",
  ];
  const LINE = "Kept you waiting, huh?";
  let busy = false;

  const snake = async () => {
    const art = NIGHT.map((l) => `<span class="term__art">${esc(l)}</span>`);
    if (reduceMotion) return print([...art, "", `<span class="hi">${LINE}</span>`]);
    busy = true;
    for (const l of art) {
      print([l]);
      await wait(45);
    }
    await wait(350);
    print([""]);
    const said = document.createElement("span");
    said.className = "hi";
    const row = document.createElement("div");
    row.append(said);
    out.append(row);
    for (const ch of LINE) {
      said.textContent += ch;
      screen.scrollTop = screen.scrollHeight;
      await wait(ch === "," ? 260 : 55);
    }
    busy = false;
  };

  const run = (raw: string) => {
    const cmd = raw.trim();
    echo(cmd);
    if (!cmd) return;
    const [first = "", ...args] = cmd.split(/\s+/);
    const name = first.toLowerCase();
    if (name === "clear") return void (out.innerHTML = "");
    if (name === "sudo") return print(["nice try."]);
    if (name === "snake") return void snake();
    const fn = commands[name];
    print(fn ? fn(args) : [`command not found: ${esc(name)}`, dim("type help")]);
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (busy) return;
    if (input.value.trim()) history.push(input.value);
    hIndex = history.length;
    run(input.value);
    input.value = "";
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && hIndex > 0) input.value = history[--hIndex]!;
    else if (e.key === "ArrowDown") input.value = hIndex < history.length - 1 ? history[++hIndex]! : ((hIndex = history.length), "");
    else return;
    e.preventDefault();
  });
  // On touch screens, tapping the output should not pop up the keyboard
  screen.addEventListener("click", (e) => {
    if (coarsePointer && !(e.target as Element).closest(".term__form")) return;
    if (!getSelection()?.toString()) input.focus({ preventScroll: true });
  });

  // Tappable shortcuts for people without a keyboard handy
  tile.querySelectorAll<HTMLButtonElement>(".term__quick button").forEach((btn) =>
    btn.addEventListener("click", () => run(btn.textContent ?? "")),
  );

  // Boot: type "neofetch" once the terminal scrolls into view
  const boot = async () => {
    if (reduceMotion) {
      run("neofetch");
    } else {
      const line = document.createElement("div");
      line.innerHTML = `${dim("aakash@stealth16:~$")} `;
      out.append(line);
      for (const ch of "neofetch") {
        line.append(ch);
        await wait(70 + Math.random() * 60);
      }
      await wait(250);
      print(commands.neofetch!([]));
    }
    print(["", `${dim("type")} help ${dim("to look around")}`]);
  };
  onceVisible(tile, boot, { threshold: 0.4 });
}
