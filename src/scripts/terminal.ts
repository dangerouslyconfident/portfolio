/* Off the clock: a tiny interactive terminal. */
import { GAMES } from "../data/site";
import { pad2 } from "../lib/format";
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

  const commands: Record<string, () => string[]> = {
    help: () => [dim("available commands:"), "  whoami   rig   linux   games", "  gym      car   study   clear"],
    whoami: () => ["Aakash Krishnasamy: CS student at BITS Pilani,", "developer and full-time tinkerer."],
    neofetch: () => [
      '<span class="hi">aakash</span>@<span class="hi">stealth16</span>',
      dim("----------------------"),
      kv("OS", "Arch Linux / Fedora"),
      kv("WM", "Hyprland (Wayland)"),
      kv("CPU", "Intel Core Ultra 9 185H"),
      kv("GPU", "RTX 4070 Laptop"),
      kv("RAM", "32 GB DDR5"),
      kv("Dots", "hand-written, no prefab"),
    ],
    rig: () => [
      "MSI Stealth 16 A1VGG",
      kv("CPU", "Core Ultra 9 185H"),
      kv("GPU", "RTX 4070 Laptop"),
      kv("RAM", "32 GB DDR5 · 1 TB SSD"),
      dim("hobbies: undervolting, thermals, BIOS tweaks"),
    ],
    linux: () => ["Arch and Fedora, Hyprland on Wayland.", "Configs built from scratch. No borrowed dotfiles."],
    games: () => [...GAMES.map((g, i) => `${pad2(i + 1)}  ${esc(g)}`), dim("into mechanics, world design and story")],
    gym: () => ["3–4 days a week.", "Hypertrophy, strength progression, recomp."],
    car: () => ["2007 Maruti Suzuki Alto. Manual.", dim("try the gear stick next door →")],
    study: () => ["BSc Computer Science @ BITS Pilani", "CS & AI @ Scaler School of Technology"],
    ls: () => ["projects/  skills/  dotfiles/  games/"],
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
    const name = cmd.split(/\s+/)[0]!.toLowerCase();
    if (name === "clear") return void (out.innerHTML = "");
    if (name === "sudo") return print(["nice try."]);
    if (name === "snake") return void snake();
    const fn = commands[name];
    print(fn ? fn() : [`command not found: ${esc(name)}`, dim("type help")]);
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
      print(commands.neofetch!());
    }
    print(["", `${dim("type")} help ${dim("to look around")}`]);
  };
  onceVisible(tile, boot, { threshold: 0.4 });
}
