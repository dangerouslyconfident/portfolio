/*
  Hero: a laptop made of particles, in the same style as the signature name. It
  forms from a scattered cloud once the page powers on; the cursor pushes the
  particles away, a click (or tap) blasts them out, and a spring pulls them home.
*/
import { finePointer, fontsReady, onResize, onThemeChange, reduceMotion, themeColor } from "./env";
import { ParticleField, fitCanvas, sample, trackPointer } from "./particles";

const wrap = document.querySelector<HTMLElement>(".laptop");
const canvas = wrap?.querySelector<HTMLCanvasElement>(".laptop__canvas");
const ctx = canvas?.getContext("2d");

if (wrap && canvas && ctx) {
  const hint = wrap.querySelector(".laptop__hint");
  if (hint) hint.textContent = finePointer ? "> hover to scatter · click to blast" : "> tap to blast";

  // Design space: a 400 x 270 laptop with a 30px margin for particles to fly into
  const DW = 460, DH = 330, M = 30;
  const BODY = 0, SCREEN = 1, CURSOR = 2;

  const field = new ParticleField();
  let W = 0, H = 0, size = 2;
  let fg = "#000", accent = "#f60";
  let formed = false, running = false, cursorOn = true;

  const readColors = () => {
    fg = themeColor("--fg");
    accent = themeColor("--accent");
  };

  // Body in red, screen text in green, blinking cursor in blue: one sampling pass
  // then tells us which group each particle belongs to.
  function art(o: CanvasRenderingContext2D) {
    o.lineJoin = "round";
    o.translate(M, M);
    // Lid + bezel
    o.strokeStyle = "#f00";
    o.lineWidth = 7;
    o.beginPath(); o.roundRect(42, 6, 316, 204, 12); o.stroke();
    o.lineWidth = 2.5;
    o.beginPath(); o.roundRect(56, 20, 288, 176, 4); o.stroke();
    o.fillStyle = "#f00";
    o.beginPath(); o.arc(200, 13, 2.2, 0, Math.PI * 2); o.fill(); // webcam
    // Screen: a tiny terminal
    o.fillStyle = "#0f0";
    o.font = `42px ${themeColor("--mono") || "monospace"}`;
    o.textBaseline = "alphabetic";
    o.strokeStyle = "#0f0";
    o.lineWidth = 1.6; // thicken the pixel font so it survives sampling
    for (const [t, y] of [["$ whoami", 72], ["aakash", 116], ["$ build", 160]] as const) {
      o.fillText(t, 74, y);
      o.strokeText(t, 74, y);
    }
    o.fillStyle = "#00f";
    o.fillRect(74 + o.measureText("$ build ").width, 132, 18, 30);
    // Hinge + base (a shallow trapezoid seen from the front)
    o.fillStyle = "#f00";
    o.fillRect(34, 212, 332, 6);
    o.strokeStyle = "#f00";
    o.lineWidth = 5;
    o.beginPath();
    o.moveTo(34, 220); o.lineTo(366, 220); o.lineTo(398, 254); o.lineTo(2, 254); o.closePath();
    o.stroke();
    // Keyboard rows, narrowing towards the hinge
    for (let r = 0; r < 3; r++) {
      const y0 = 226 + r * 7;
      const inset = 46 - r * 9;
      const keys = 13 + r;
      const kw = (400 - inset * 2) / keys;
      for (let k = 0; k < keys; k++) o.fillRect(inset + k * kw + 1.5, y0, kw - 3, 3.5);
    }
    o.fillRect(150, 247, 100, 3); // trackpad lip
    o.fillRect(0, 256, 400, 7); //   front edge
  }

  function build() {
    const r = canvas!.getBoundingClientRect();
    if (!r.width) return;
    W = Math.round(r.width);
    H = Math.round(r.height);
    fitCanvas(canvas!, ctx!, W, H);

    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;
    const o = off.getContext("2d", { willReadFrequently: true })!;
    o.scale(W / DW, H / DH);
    art(o);

    const step = W > 380 ? 3 : 2;
    size = Math.max(1.2, step - 0.8);
    const pts = sample(o.getImageData(0, 0, W, H).data, W, H, step, 110, (R, G, B) =>
      B > R && B > G ? CURSOR : G > R ? SCREEN : BODY,
    );
    field.set(pts, 3, (hx, hy) => [
      hx + (Math.random() - 0.5) * W * 0.9,
      hy + (Math.random() - 0.5) * H * 0.9,
      Math.random() * 0.35 + (1 - hy / H) * 0.15,
    ]);
  }

  function draw(alpha = 1) {
    ctx!.clearRect(0, 0, W, H);
    ctx!.globalAlpha = alpha;
    const body = new Path2D(), glow = new Path2D(), fast = new Path2D();
    const { x, y, kind } = field;
    for (let i = 0; i < field.count; i++) {
      if (kind[i] === CURSOR && !cursorOn) continue;
      (field.isFast(i) ? fast : kind[i] === BODY ? body : glow).rect(x[i], y[i], size, size);
    }
    ctx!.fillStyle = fg;
    ctx!.fill(body);
    ctx!.fillStyle = accent;
    ctx!.fill(glow);
    ctx!.fill(fast);
  }

  // Assemble from a scattered cloud once, shortly after the page powers on
  function form() {
    if (reduceMotion) {
      formed = true;
      wrap!.classList.add("is-formed");
      return draw();
    }
    const t0 = performance.now() + 500;
    const frame = (now: number) => {
      const p = Math.max(0, (now - t0) / 1600);
      field.form(p);
      draw(Math.min(1, p * 2.5));
      if (p < 1) return void requestAnimationFrame(frame);
      formed = true;
      wrap!.classList.add("is-formed");
    };
    requestAnimationFrame(frame);
  }

  const pointer = finePointer ? trackPointer(canvas, () => formed, () => run()) : null;

  function tick() {
    const moving = field.step(pointer?.frame() ?? null, Math.max(50, W * 0.14));
    draw();
    if (!pointer?.inside && moving === 0) {
      running = false;
      return;
    }
    requestAnimationFrame(tick);
  }
  function run() {
    if (!running && formed && !reduceMotion) {
      running = true;
      requestAnimationFrame(tick);
    }
  }

  // Click / tap: a shockwave from that point
  canvas.addEventListener("pointerdown", (e) => {
    if (!formed || reduceMotion) return;
    const r = canvas.getBoundingClientRect();
    field.blast(e.clientX - r.left, e.clientY - r.top, W * 0.75);
    run();
  });

  // Blinking terminal cursor (two cheap redraws a second, only while on screen)
  let visible = true;
  new IntersectionObserver(([e]) => (visible = !!e?.isIntersecting)).observe(canvas);
  if (!reduceMotion) {
    setInterval(() => {
      if (!formed || !visible || document.hidden) return;
      cursorOn = !cursorOn;
      if (!running) draw();
    }, 530);
  }

  fontsReady('42px "VT323"').then(() => {
    readColors();
    build();
    form();
  });

  let lastW = 0;
  onResize(() => {
    const w = Math.round(canvas.getBoundingClientRect().width);
    if (w === lastW) return;
    lastW = w;
    build();
    draw();
  });

  onThemeChange(() => {
    readColors();
    if (formed) draw();
  });
}
