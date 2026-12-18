/*
  A tiny particle engine shared by the hero laptop and the signature name.

  A shape is drawn off-screen, sampled on a grid, and each lit cell becomes a
  particle with a home position. The pointer pushes particles away, a click can
  blast them out, and a spring pulls them home. Nothing animates while the field
  is at rest, so an idle page costs nothing.
*/

export class ParticleField {
  count = 0;
  /** home */
  hx = new Float32Array(0);
  hy = new Float32Array(0);
  /** position */
  x = new Float32Array(0);
  y = new Float32Array(0);
  /** velocity */
  vx = new Float32Array(0);
  vy = new Float32Array(0);
  /** scattered start position + per-particle delay for the form-in animation */
  sx = new Float32Array(0);
  sy = new Float32Array(0);
  delay = new Float32Array(0);
  /** free per-particle tag, e.g. which part of the drawing it came from */
  kind = new Uint8Array(0);

  /**
   * Replace the particles. `points` holds `stride` numbers per particle: x, y and,
   * when stride is 3, a kind tag.
   */
  set(points: ArrayLike<number>, stride: 2 | 3, scatter: (hx: number, hy: number) => [sx: number, sy: number, delay: number]): void {
    const n = Math.floor(points.length / stride);
    this.count = n;
    for (const key of ["hx", "hy", "x", "y", "vx", "vy", "sx", "sy", "delay"] as const) this[key] = new Float32Array(n);
    this.kind = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const px = points[i * stride];
      const py = points[i * stride + 1];
      this.hx[i] = this.x[i] = px;
      this.hy[i] = this.y[i] = py;
      if (stride === 3) this.kind[i] = points[i * stride + 2];
      [this.sx[i], this.sy[i], this.delay[i]] = scatter(px, py);
    }
  }

  /** Place every particle along its path from the scattered start (progress 0) to home (1). */
  form(progress: number): void {
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const { hx, hy, x, y, vx, vy, sx, sy, delay } = this;
    for (let i = 0; i < this.count; i++) {
      const e = ease(Math.min(1, Math.max(0, (progress - delay[i]) / 0.5)));
      x[i] = sx[i] + (hx[i] - sx[i]) * e;
      y[i] = sy[i] + (hy[i] - sy[i]) * e;
      vx[i] = vy[i] = 0;
    }
  }

  /**
   * One physics step. The pointer (in field coordinates, with its velocity) pushes
   * particles within `radius`; every particle springs back home. Returns how many
   * are still moving, so callers can stop animating at rest.
   */
  step(pointer: { x: number; y: number; vx: number; vy: number } | null, radius: number): number {
    const { hx, hy, x, y, vx, vy } = this;
    const R2 = radius * radius;
    let moving = 0;
    for (let i = 0; i < this.count; i++) {
      if (pointer) {
        const dx = x[i] - pointer.x;
        const dy = y[i] - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = 1 - d / radius;
          vx[i] += (dx / d) * f * 1.4 + pointer.vx * f * f * 0.3;
          vy[i] += (dy / d) * f * 1.4 + pointer.vy * f * f * 0.3;
        }
      }
      vx[i] = (vx[i] + (hx[i] - x[i]) * 0.04) * 0.9;
      vy[i] = (vy[i] + (hy[i] - y[i]) * 0.04) * 0.9;
      x[i] += vx[i];
      y[i] += vy[i];
      if (Math.abs(vx[i]) + Math.abs(vy[i]) > 0.03 || Math.abs(x[i] - hx[i]) + Math.abs(y[i] - hy[i]) > 0.2) moving++;
    }
    return moving;
  }

  /** A shockwave from (cx, cy): everything within `reach` is thrown outwards. */
  blast(cx: number, cy: number, reach: number): void {
    const { x, y, vx, vy } = this;
    for (let i = 0; i < this.count; i++) {
      const dx = x[i] - cx;
      const dy = y[i] - cy;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (d > reach) continue;
      const f = Math.pow(1 - d / reach, 0.6) * (26 + Math.random() * 22);
      vx[i] += (dx / d) * f;
      vy[i] += (dy / d) * f;
    }
  }

  isFast(i: number): boolean {
    return Math.abs(this.vx[i]) + Math.abs(this.vy[i]) > 1.6;
  }
}

/**
 * Sample an off-screen canvas on a grid. Each cell whose centre is opaque enough
 * becomes a point; `classify` can tag it from the pixel's colour.
 */
export function sample(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  step: number,
  minAlpha: number,
  classify?: (r: number, g: number, b: number) => number,
): number[] {
  const half = step >> 1;
  const pts: number[] = [];
  for (let py = 0; py + half < height; py += step) {
    for (let px = 0; px + half < width; px += step) {
      const k = ((py + half) * width + px + half) * 4;
      if (classify) {
        if (data[k + 3] < minAlpha) continue;
        pts.push(px, py, classify(data[k], data[k + 1], data[k + 2]));
      } else if (data[k + 3] > minAlpha) {
        pts.push(px, py);
      }
    }
  }
  return pts;
}

/** Size a canvas's backing store for the screen's pixel density (capped at 2x). */
export function fitCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/**
 * Tracks a mouse over `canvas` (touch is ignored). `onInside` fires on every move
 * inside it, so the caller can start animating. Read the pointer each frame with
 * `frame()`, which returns its position in canvas coordinates and its velocity, or
 * null when it's elsewhere.
 */
export function trackPointer(canvas: HTMLCanvasElement, enabled: () => boolean, onInside: () => void) {
  const m = { x: -1e4, y: -1e4, px: -1e4, py: -1e4, inside: false };
  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse" || !enabled()) return;
      const r = canvas.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (inside && !m.inside) {
        m.px = e.clientX;
        m.py = e.clientY;
      }
      m.x = e.clientX;
      m.y = e.clientY;
      m.inside = inside;
      if (inside) onInside();
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", () => (m.inside = false));

  return {
    get inside() {
      return m.inside;
    },
    frame() {
      const rect = canvas.getBoundingClientRect();
      const out = {
        x: m.x - rect.left,
        y: m.y - rect.top,
        vx: Math.max(-40, Math.min(40, m.x - m.px)),
        vy: Math.max(-40, Math.min(40, m.y - m.py)),
      };
      m.px = m.x;
      m.py = m.y;
      return m.inside ? out : null;
    },
  };
}
