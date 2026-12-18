/*
  Signature: the name at the foot of the page is rebuilt from particles that drift
  into place as it scrolls into view, and scatter away from the cursor.
*/
import { finePointer, fontsReady, onResize, onThemeChange, reduceMotion, themeColor } from "./env";
import { ParticleField, fitCanvas, sample, trackPointer } from "./particles";

const sig = document.querySelector<HTMLElement>(".sig");
const nameEl = sig?.querySelector<HTMLElement>(".sig__name");

if (sig && nameEl) {
  // Scale the name so it spans the full column width
  const fit = () => {
    nameEl.style.fontSize = "";
    const base = parseFloat(getComputedStyle(nameEl).fontSize);
    nameEl.style.fontSize = `${(base * sig.clientWidth * 0.985) / nameEl.offsetWidth}px`;
  };
  const fonts = fontsReady('1em "Instrument Serif"');

  if (reduceMotion || !finePointer) {
    fonts.then(fit);
    addEventListener("resize", fit);
  } else {
    const canvas = document.createElement("canvas");
    canvas.className = "sig__canvas";
    canvas.setAttribute("aria-hidden", "true");
    sig.appendChild(canvas);
    const ctx = canvas.getContext("2d")!;

    const field = new ParticleField();
    let W = 0, H = 0, size = 2, fontPx = 100;
    let progress = 0, formed = false, running = false;
    let fg = "#000", accent = "#f60";

    const readColors = () => {
      fg = themeColor("--fg");
      accent = themeColor("--accent");
    };

    function build() {
      fit();
      const r = nameEl!.getBoundingClientRect();
      const sr = sig!.getBoundingClientRect();
      const padX = Math.round(r.width * 0.04);
      const padY = Math.round(r.height * 0.45);
      W = Math.round(r.width + padX * 2);
      H = Math.round(r.height + padY * 2);
      Object.assign(canvas.style, {
        left: `${r.left - sr.left - padX}px`,
        top: `${r.top - sr.top - padY}px`,
        width: `${W}px`,
        height: `${H}px`,
      });
      fitCanvas(canvas, ctx, W, H);

      // Draw the name off-screen, then sample it on a grid
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const o = off.getContext("2d", { willReadFrequently: true })!;
      const cs = getComputedStyle(nameEl!);
      fontPx = parseFloat(cs.fontSize);
      o.font = `${cs.fontStyle} ${cs.fontWeight} ${fontPx}px ${cs.fontFamily}`;
      if ("letterSpacing" in o) o.letterSpacing = cs.letterSpacing;
      o.textBaseline = "middle";
      o.fillText(nameEl!.textContent ?? "", padX, H / 2);

      const step = Math.max(2, Math.round(fontPx / 60));
      size = Math.max(1.2, step - 0.8);
      field.set(sample(o.getImageData(0, 0, W, H).data, W, H, step, 128), 2, (hx, hy) => [
        hx + (Math.random() - 0.5) * W * 0.5,
        hy + (Math.random() - 0.5) * H * 1.6,
        Math.random() * 0.35 + (hx / W) * 0.15,
      ]);
      sig!.classList.add("is-live");
    }

    function draw(alpha = 1) {
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = alpha;
      const { x, y } = field;
      const fast: number[] = [];
      ctx.beginPath();
      for (let i = 0; i < field.count; i++) {
        if (field.isFast(i)) fast.push(i);
        else ctx.rect(x[i], y[i], size, size);
      }
      ctx.fillStyle = fg;
      ctx.fill();
      if (fast.length) {
        ctx.beginPath();
        for (const i of fast) ctx.rect(x[i], y[i], size + 0.5, size + 0.5);
        ctx.fillStyle = accent;
        ctx.fill();
      }
    }

    // Particles drift in from scattered positions as the section scrolls into view
    const renderForming = () => {
      field.form(progress);
      draw(Math.min(1, progress * 2.5));
    };

    const readProgress = () => {
      const r = sig!.getBoundingClientRect();
      const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      return atBottom ? 1 : Math.min(1, Math.max(0, (innerHeight - r.top) / (r.height + innerHeight * 0.3)));
    };

    let scrollQueued = false;
    const onScroll = () => {
      if (scrollQueued || !field.count) return;
      scrollQueued = true;
      requestAnimationFrame(() => {
        scrollQueued = false;
        const p = readProgress();
        if (p === progress && (formed || p < 1)) return;
        progress = p;
        if (progress >= 1) {
          if (!formed) {
            formed = true;
            renderForming();
          }
        } else {
          formed = false;
          running = false;
          renderForming();
        }
      });
    };

    const pointer = trackPointer(canvas, () => formed, () => {
      if (running) return;
      running = true;
      requestAnimationFrame(tick);
    });

    // Cursor pushes particles away; a spring pulls them home
    function tick() {
      const moving = field.step(pointer.frame(), Math.max(70, fontPx * 0.5));
      draw();
      if (!formed || (!pointer.inside && moving === 0)) {
        running = false;
        return;
      }
      requestAnimationFrame(tick);
    }

    const rebuild = () => {
      build();
      progress = -1;
      formed = false;
      onScroll();
    };

    fonts.then(() => {
      readColors();
      rebuild();
      addEventListener("scroll", onScroll, { passive: true });
    });
    onResize(rebuild);

    onThemeChange(() => {
      readColors();
      if (field.count) formed ? draw() : renderForming();
    });
  }
}
