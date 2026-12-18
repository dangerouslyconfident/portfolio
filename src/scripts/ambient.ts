/* The living background: colour fields sway with scroll and pointer, a glow trails the cursor. */
import { finePointer, reduceMotion } from "./env";

const amb = document.querySelector<HTMLElement>(".ambient");

if (amb && !reduceMotion) {
  const blobs = [...amb.querySelectorAll<HTMLElement>("span")];
  const glow = amb.querySelector<HTMLElement>(".ambient__glow");

  let mx = innerWidth / 2, my = innerHeight / 2; // pointer
  let gx = mx, gy = my; //                          glow (trails the pointer)
  let px = 0, py = 0; //                            smoothed pointer offset, -0.5..0.5
  let sway = scrollY, raf = 0;

  const frame = () => {
    gx += (mx - gx) * 0.06;
    gy += (my - gy) * 0.06;
    px += (mx / innerWidth - 0.5 - px) * 0.05;
    py += (my / innerHeight - 0.5 - py) * 0.05;
    sway += (scrollY - sway) * 0.08;

    blobs.forEach((b, i) => {
      const depth = (i + 1) * 0.6;
      const sx = px * 70 * depth + Math.sin(sway / 700 + i * 2) * 60;
      const sy = py * 50 * depth + Math.cos(sway / 900 + i) * 90;
      b.style.translate = `${sx.toFixed(1)}px ${sy.toFixed(1)}px`;
    });
    if (glow) glow.style.translate = `${gx.toFixed(1)}px ${gy.toFixed(1)}px`;

    const settled = Math.abs(mx - gx) < 0.5 && Math.abs(my - gy) < 0.5 && Math.abs(scrollY - sway) < 0.5;
    raf = settled ? 0 : requestAnimationFrame(frame);
  };
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  if (finePointer) {
    addEventListener(
      "pointermove",
      (e) => {
        mx = e.clientX;
        my = e.clientY;
        amb.classList.add("has-glow");
        wake();
      },
      { passive: true },
    );
    document.documentElement.addEventListener("pointerleave", () => amb.classList.remove("has-glow"));
  }
  addEventListener("scroll", wake, { passive: true });
  wake();
}

/*
  Low-rate idle loops. The background drift (blobs + grid floor) and the pulsing
  status dots loop forever, and every frame they change forces the frosted-glass
  panels to re-blur. They're slow or tiny, so step them at ~20fps instead of 60:
  same motion, a third of the repaints.
*/
if (!reduceMotion) {
  const FPS = 20;
  const drift = [
    ...(amb?.getAnimations({ subtree: true }) ?? []),
    ...[...document.querySelectorAll(".status-dot")].flatMap((d) => d.getAnimations({ subtree: true })),
  ];
  if (drift.length) {
    drift.forEach((a) => a.pause());
    const base = drift.map((a) => Number(a.currentTime) || 0);
    const start = performance.now();
    setInterval(() => {
      const t = performance.now() - start;
      drift.forEach((a, i) => (a.currentTime = base[i]! + t));
    }, 1000 / FPS);
  }
}
