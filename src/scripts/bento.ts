/* Off the clock: gear shifter, VFD clock and tiles that tilt toward the cursor. */
import { finePointer, reduceMotion } from "./env";

// Gear shifter: the knob travels through a real H-pattern gate
const car = document.querySelector<HTMLElement>(".tile--car");
if (car) {
  const knob = car.querySelector<SVGGElement>(".shifter__knob")!;
  const readout = car.querySelector<HTMLElement>(".car__gear b")!;
  const buttons = [...car.querySelectorAll<HTMLButtonElement>(".shifter__buttons button")];
  const pos: Record<string, [number, number]> = {
    N: [100, 75], 1: [40, 32], 2: [40, 118], 3: [100, 32], 4: [100, 118], 5: [160, 32], R: [160, 118],
  };
  let current = "N";
  const at = ([x, y]: [number, number]) => `translate(${x}px, ${y}px)`;
  knob.style.transform = at(pos.N!);

  const shift = (gear: string | undefined) => {
    if (!gear || gear === current || !pos[gear]) return;
    const [x0, y0] = pos[current]!;
    const [x1, y1] = pos[gear];
    // Pull back to the neutral rail, slide across, then push in
    const frames = [at([x0, y0]), at([x0, 75]), at([x1, 75]), at([x1, y1])].map((transform) => ({ transform }));
    if (!reduceMotion) knob.animate(frames, { duration: 520, easing: "cubic-bezier(0.65, 0, 0.35, 1)" });
    knob.style.transform = at([x1, y1]);
    current = gear;
    readout.textContent = gear;
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.gear === gear)));
  };

  buttons.forEach((b) => b.addEventListener("click", () => shift(b.dataset.gear)));
  car.querySelectorAll(".shifter__gate text").forEach((t) => t.addEventListener("click", () => shift(t.textContent ?? "")));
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
      const r = tile.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tile.style.transition = "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)";
      tile.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-3px)`;
    });
    tile.addEventListener("pointerleave", () => (tile.style.transform = ""));
  });
}
