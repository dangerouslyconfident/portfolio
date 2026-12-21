/* Off the clock: gear shifter, VFD clock and tiles that tilt toward the cursor. */
import { finePointer, reduceMotion } from "./env";

// Gear shifter: the knob travels through a real H-pattern gate, either by
// picking a gear or by dragging the knob itself with a mouse or a finger
type Point = [x: number, y: number];
const car = document.querySelector<HTMLElement>(".tile--car");
if (car) {
  const gate = car.querySelector<SVGSVGElement>(".shifter__gate")!;
  const knob = car.querySelector<SVGGElement>(".shifter__knob")!;
  const readout = car.querySelector<HTMLElement>(".car__gear b")!;
  const buttons = [...car.querySelectorAll<HTMLButtonElement>(".shifter__buttons button")];

  // Gate geometry, in the SVG's own units: three slots joined by the neutral rail
  const RAIL = 75, TOP = 32, BOTTOM = 118;
  const SLOTS = [40, 100, 160] as const;
  const UP = ["1", "3", "5"], DOWN = ["2", "4", "R"];
  const pos: Record<string, Point> = {
    N: [100, RAIL], 1: [40, TOP], 2: [40, BOTTOM], 3: [100, TOP], 4: [100, BOTTOM], 5: [160, TOP], R: [160, BOTTOM],
  };

  let current = "N";
  let at: Point = pos.N!;
  const css = ([x, y]: Point) => `translate(${x}px, ${y}px)`;
  const place = (p: Point) => {
    at = p;
    knob.style.transform = css(p);
  };
  const glide = (path: Point[], duration: number) => {
    if (!reduceMotion) knob.animate(path.map((p) => ({ transform: css(p) })), { duration, easing: "cubic-bezier(0.65, 0, 0.35, 1)" });
    place(path.at(-1)!);
  };
  const select = (gear: string) => {
    current = gear;
    readout.textContent = gear;
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.gear === gear)));
  };
  place(at);

  const shift = (gear: string | undefined) => {
    if (!gear || gear === current || !pos[gear]) return;
    const [x0, y0] = at;
    const [x1, y1] = pos[gear];
    // Pull back to the neutral rail, slide across, then push in
    glide([[x0, y0], [x0, RAIL], [x1, RAIL], [x1, y1]], 520);
    select(gear);
  };

  buttons.forEach((b) => b.addEventListener("click", () => shift(b.dataset.gear)));
  car.querySelectorAll(".shifter__gate text").forEach((t) => t.addEventListener("click", () => shift(t.textContent ?? "")));

  // Dragging. The knob can only slide along a slot or along the rail, and
  // crosses between them where they meet, so it never cuts through the gate.
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const nearestSlot = (x: number) => SLOTS.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
  const follow = ([tx, ty]: Point): Point => {
    const [x, y] = at;
    const options: Point[] = [];
    if (Math.abs(y - RAIL) < 0.5) {
      const rx = clamp(tx, SLOTS[0], SLOTS[2]);
      options.push([rx, RAIL]);
      const s = nearestSlot(rx);
      if (Math.abs(rx - s) < 12) options.push([s, clamp(ty, TOP, BOTTOM)]);
    }
    const slot = nearestSlot(x);
    if (Math.abs(x - slot) < 0.5) {
      const sy = clamp(ty, TOP, BOTTOM);
      options.push([slot, sy]);
      if (Math.abs(sy - RAIL) < 12) options.push([clamp(tx, SLOTS[0], SLOTS[2]), RAIL]);
    }
    const dist = ([px, py]: Point) => (px - tx) ** 2 + (py - ty) ** 2;
    return options.reduce((a, b) => (dist(b) < dist(a) ? b : a), at);
  };
  const toGate = (e: PointerEvent): Point => {
    const m = gate.getScreenCTM();
    if (!m) return at;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [p.x, p.y];
  };

  let grip: Point | null = null; // pointer's offset from the knob's centre
  knob.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    knob.setPointerCapture(e.pointerId);
    knob.getAnimations().forEach((a) => a.finish());
    car.classList.add("is-shifting");
    car.style.transform = "";
    const [px, py] = toGate(e);
    grip = [at[0] - px, at[1] - py];
  });
  knob.addEventListener("pointermove", (e) => {
    if (!grip) return;
    const [px, py] = toGate(e);
    place(follow([px + grip[0], py + grip[1]]));
  });
  const release = () => {
    if (!grip) return;
    grip = null;
    car.classList.remove("is-shifting");
    const [x, y] = at;
    // Far enough into a slot engages that gear; anywhere else is neutral,
    // where the lever springs back to the middle of the rail
    const i = SLOTS.indexOf(nearestSlot(x));
    const gear = Math.abs(y - RAIL) < 18 ? "N" : (y < RAIL ? UP : DOWN)[i]!;
    glide(gear === "N" ? [at, [x, RAIL], pos.N!] : [at, pos[gear]!], 240);
    select(gear);
  };
  knob.addEventListener("pointerup", release);
  knob.addEventListener("pointercancel", release);
  knob.addEventListener("lostpointercapture", release);
}

// VFD clock
const vfd = document.querySelector<HTMLElement>(".vfd__time");
if (vfd) {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: vfd.dataset.tz,
  });
  const tick = () => (vfd.textContent = fmt.format(new Date()));
  tick();
  setInterval(tick, 1000);
}

// Tiles lean toward the cursor
if (!reduceMotion && finePointer) {
  document.querySelectorAll<HTMLElement>(".tile:not(.tile--term)").forEach((tile) => {
    tile.addEventListener("pointermove", (e) => {
      if (tile.classList.contains("is-shifting")) return; // holding the gear knob
      const r = tile.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tile.style.transition = "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)";
      tile.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-3px)`;
    });
    tile.addEventListener("pointerleave", () => (tile.style.transform = ""));
  });
}
