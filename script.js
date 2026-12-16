const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Theme toggle ---------- */
const root = document.documentElement;
const toggle = document.querySelector(".theme-toggle");

function currentTheme() {
  if (root.dataset.theme) return root.dataset.theme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

toggle.addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem("theme", next);
});

/* ---------- Year + local time ---------- */
document.querySelector(".year").textContent = new Date().getFullYear();

const timeEls = document.querySelectorAll(".local-time");
if (timeEls.length) {
  const fmt = new Intl.DateTimeFormat([], {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: timeEls[0].dataset.tz,
  });
  const tick = () => timeEls.forEach((el) => (el.textContent = fmt.format(new Date())));
  tick();
  setInterval(tick, 15_000);
}

/* ---------- Projects: built from data/projects.js ---------- */
const PROJECTS = window.PROJECTS || [];
const CATS = window.PROJECT_CATEGORIES || {};
const pad2 = (n) => String(n).padStart(2, "0");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// The slug goes in both the query and the hash: some static servers (e.g. `serve`)
// redirect project.html to /project and drop the query, but browsers keep the hash.
const projectUrl = (p) => `project.html?p=${encodeURIComponent(p.slug)}#${encodeURIComponent(p.slug)}`;
const catLabel = (p) => p.cats.map((c) => CATS[c] || c).join(", ");

// A screenshot slot: the real image if supplied, otherwise a labelled placeholder
const shot = (p, src, label = "Screenshot coming soon", alt = "") =>
  `<div class="shot" style="--tone: ${esc(p.tone)}">${
    src ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" />` : `<span class="shot__label">${esc(label)}</span>`
  }</div>`;

// Homepage list
const workList = document.querySelector(".work");
if (workList) {
  workList.innerHTML = PROJECTS.map(
    (p, i) => `
    <li class="work__item reveal" data-cats="${p.cats.join(" ")}">
      <a href="${projectUrl(p)}" class="work__link" data-slug="${esc(p.slug)}">
        <span class="work__index">${pad2(i + 1)}</span>
        <span class="work__title">${esc(p.title)}</span>
        <span class="work__desc">${esc(p.tagline)}</span>
        <span class="work__year">${p.year}</span>
        <span class="work__arrow" aria-hidden="true">→</span>
      </a>
    </li>`
  ).join("");
}

// Project page
const projectEl = document.querySelector("[data-project-page]");
if (projectEl) {
  const slug = new URLSearchParams(location.search).get("p") || decodeURIComponent(location.hash.slice(1));
  window.addEventListener("hashchange", () => location.reload());
  const index = PROJECTS.findIndex((p) => p.slug === slug);
  const p = PROJECTS[index];

  if (!p) {
    projectEl.classList.add("project--missing");
    projectEl.innerHTML = `<h1>Project not found</h1><a href="index.html#work">Back to all work</a>`;
  } else {
    const defaults = window.PROJECT_DEFAULTS || { gallery: [] };
    const gallery = p.gallery || (defaults.gallery || []).map((caption) => ({ src: null, caption }));
    const next = PROJECTS[(index + 1) % PROJECTS.length];
    const paras = (list) => (list || []).map((para) => `<p>${para}</p>`).join("");
    const tags = (list) => `<ul class="pcard__tags">${(list || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
    const repoPath = (url) => url.replace(/^https?:\/\/(www\.)?github\.com\//, "").replace(/\/$/, "");

    const facts = [
      ["Role", p.role],
      ["Year", p.year],
      ["Category", catLabel(p)],
      ["Status", p.status],
      ["Credits", p.credits],
    ].filter(([, v]) => v);

    const sections = [
      p.overview && { heading: "Overview", html: `<div class="project__body project__body--lead">${paras(p.overview)}</div>` },
      p.features && p.features.length && {
        heading: "Key features",
        html: `<ul class="project__features">${p.features.map((f) => `<li><h3>${esc(f.title)}</h3><p>${f.text}</p></li>`).join("")}</ul>`,
      },
      ...(p.sections || []).map((s) => ({
        heading: s.heading,
        html: `<div class="project__body">${s.body && s.body.length ? paras(s.body) : `<p class="placeholder">Write-up coming soon.</p>`}</div>`,
      })),
    ].filter(Boolean);

    document.title = `${p.title} — Aakash Krishnasamy`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", p.tagline);

    projectEl.innerHTML = `
      <a class="project__back glass reveal" href="index.html#work"><span aria-hidden="true">←</span> All work</a>
      <p class="project__eyebrow reveal">
        <span>${pad2(index + 1)} / ${pad2(PROJECTS.length)}</span><span>${esc(catLabel(p))}</span><span>${p.year}</span>
      </p>
      <h1 class="project__title" data-split>${esc(p.title)}</h1>
      <p class="project__tagline reveal">${esc(p.tagline)}</p>

      ${p.cover ? `<figure class="project__cover glass reveal">${shot(p, p.cover, "", p.title)}</figure>` : ""}

      <div class="project__layout">
        <div class="project__main">
          ${sections.map((s) => `
            <section class="project__section reveal">
              <h2>${esc(s.heading)}</h2>
              ${s.html}
            </section>`).join("")}

          <section class="project__section project__section--shots reveal">
            <h2>Screenshots</h2>
            <div class="project__gallery">
              ${gallery.map((g) => `
                <figure>${shot(p, g.src, "Screenshot coming soon", g.caption)}<figcaption>${esc(g.caption)}</figcaption></figure>`).join("")}
            </div>
          </section>
        </div>

        <aside class="project__aside" aria-label="Project details">
          <div class="pcard glass reveal">
            <p class="pcard__label">Project</p>
            <dl class="pcard__facts">
              ${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}
            </dl>
          </div>

          <div class="pcard glass reveal">
            <p class="pcard__label">Stack &amp; skills</p>
            <p class="pcard__sub">Built with</p>
            ${tags(p.stack)}
            ${p.skills && p.skills.length ? `<p class="pcard__sub">Skills used</p>${tags(p.skills)}` : ""}
          </div>

          ${p.links.repo || p.links.live ? `
          <div class="pcard pcard--source glass reveal">
            <p class="pcard__label">Source</p>
            ${p.links.repo ? `
            <a class="pcard__repo" href="${esc(p.links.repo)}" target="_blank" rel="noopener">
              <span class="pcard__icon" aria-hidden="true">&lt;/&gt;</span>
              <span class="pcard__repo-text">
                <span class="pcard__repo-owner">${esc(repoPath(p.links.repo).split("/")[0])} /</span>
                <span class="pcard__repo-path">${esc(repoPath(p.links.repo).split("/")[1] || "")}</span>
                <span class="pcard__repo-cta">View on GitHub <span aria-hidden="true">↗</span></span>
              </span>
            </a>` : ""}
            ${p.links.live ? `
            <a class="pcard__repo" href="${esc(p.links.live)}" target="_blank" rel="noopener">
              <span class="pcard__icon" aria-hidden="true">www</span>
              <span class="pcard__repo-text">
                <span class="pcard__repo-path">${esc(p.links.live.replace(/^https?:\/\//, ""))}</span>
                <span class="pcard__repo-cta">Open live site <span aria-hidden="true">↗</span></span>
              </span>
            </a>` : ""}
          </div>` : ""}
        </aside>
      </div>

      <a class="project__next reveal" href="${projectUrl(next)}">
        <small>Next project</small>
        <strong>${esc(next.title)} <span aria-hidden="true">→</span></strong>
      </a>`;
  }
}

/* ---------- Reveal on scroll ---------- */
const reveals = document.querySelectorAll(".reveal");

// Stagger siblings that enter together
reveals.forEach((el) => {
  const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
  el.style.setProperty("--delay", `${siblings.indexOf(el) * 0.08}s`);
});

if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px" }
  );
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-in"));
}

/* ---------- Liquid glass: light follows the pointer ---------- */
document.querySelectorAll(".glass, .work__link").forEach((el) => {
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  });
});

/* ---------- Contact: copy email + compose a pre-filled email ---------- */
const copyWrap = document.querySelector(".copy");
if (copyWrap) {
  const btn = copyWrap.querySelector(".contact__email");
  const label = btn.querySelector(".ccard__btn-text") || btn;
  const status = copyWrap.querySelector(".copy__status");
  const original = label.textContent;
  let timer = 0;
  btn.addEventListener("click", async () => {
    const email = btn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      status.textContent = "Email address copied";
    } catch {
      window.location.href = `mailto:${email}`; // clipboard blocked: fall back to mail app
      return;
    }
    copyWrap.classList.add("is-copied");
    label.textContent = "Copied ✓";
    clearTimeout(timer);
    timer = setTimeout(() => {
      copyWrap.classList.remove("is-copied");
      label.textContent = original;
    }, 1800);
  });
}

const compose = document.querySelector(".compose");
if (compose) {
  const note = compose.querySelector(".compose__note");
  const defaultNote = note.textContent;
  const to = "krishnasamyaakash@gmail.com";
  compose.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(compose);
    const name = String(data.get("name") || "").trim();
    const subject = String(data.get("subject") || "").trim() || (name ? `Hello from ${name}` : "Hello from your portfolio");
    const message = String(data.get("message") || "").trim();
    if (!message) {
      compose.classList.add("is-error");
      note.textContent = "Add a message first.";
      compose.querySelector("textarea").focus();
      return;
    }
    compose.classList.remove("is-error");
    const body = name ? `${message}\n\n- ${name}` : message;
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = "Handing off to your email app…";
    compose.classList.add("is-sent");
    setTimeout(() => {
      compose.classList.remove("is-sent");
      note.textContent = defaultNote;
    }, 4000);
  });
  compose.addEventListener("input", () => {
    if (compose.classList.contains("is-error")) {
      compose.classList.remove("is-error");
      note.textContent = defaultNote;
    }
  });
}

/* ---------- Signature: name made of particles ---------- */
(function signature() {
  const sig = document.querySelector(".sig");
  if (!sig) return;
  const nameEl = sig.querySelector(".sig__name");

  // Scale the name so it spans the full column width
  const fit = () => {
    nameEl.style.fontSize = "";
    const base = parseFloat(getComputedStyle(nameEl).fontSize);
    nameEl.style.fontSize = `${(base * sig.clientWidth * 0.985) / nameEl.offsetWidth}px`;
  };

  const interactive =
    !reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const fonts = document.fonts
    ? document.fonts.load(`1em "Instrument Serif"`).then(() => document.fonts.ready)
    : Promise.resolve();

  if (!interactive) {
    fonts.then(fit);
    window.addEventListener("resize", fit);
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.className = "sig__canvas";
  canvas.setAttribute("aria-hidden", "true");
  sig.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  let W = 0, H = 0, step = 3, size = 2, count = 0, fontPx = 100;
  let hx, hy, x, y, vx, vy, sx, sy, delay; // per-particle arrays
  let progress = 0, formed = false, running = false;
  let fg = "#000", accent = "#f60";
  const mouse = { x: -1e4, y: -1e4, px: -1e4, py: -1e4, inside: false };

  const readColors = () => {
    const cs = getComputedStyle(document.documentElement);
    fg = cs.getPropertyValue("--fg").trim();
    accent = cs.getPropertyValue("--accent").trim();
  };

  function build() {
    fit();
    const r = nameEl.getBoundingClientRect();
    const sr = sig.getBoundingClientRect();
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
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Draw the name off-screen, then sample it on a grid
    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;
    const o = off.getContext("2d", { willReadFrequently: true });
    const cs = getComputedStyle(nameEl);
    fontPx = parseFloat(cs.fontSize);
    o.font = `${cs.fontStyle} ${cs.fontWeight} ${fontPx}px ${cs.fontFamily}`;
    if ("letterSpacing" in o) o.letterSpacing = cs.letterSpacing;
    o.textBaseline = "middle";
    o.fillText(nameEl.textContent, padX, H / 2);

    const data = o.getImageData(0, 0, W, H).data;
    step = Math.max(2, Math.round(fontPx / 60));
    size = Math.max(1.2, step - 0.8);
    const half = step >> 1;
    const pts = [];
    for (let py = 0; py + half < H; py += step) {
      for (let px = 0; px + half < W; px += step) {
        if (data[((py + half) * W + px + half) * 4 + 3] > 128) pts.push(px, py);
      }
    }

    count = pts.length / 2;
    [hx, hy, x, y, vx, vy, sx, sy, delay] = Array.from({ length: 9 }, () => new Float32Array(count));
    for (let i = 0; i < count; i++) {
      hx[i] = x[i] = pts[i * 2];
      hy[i] = y[i] = pts[i * 2 + 1];
      sx[i] = hx[i] + (Math.random() - 0.5) * W * 0.5;
      sy[i] = hy[i] + (Math.random() - 0.5) * H * 1.6;
      delay[i] = Math.random() * 0.35 + (hx[i] / W) * 0.15;
    }
    sig.classList.add("is-live");
  }

  function draw(alpha = 1) {
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = alpha;
    const fast = [];
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      if (Math.abs(vx[i]) + Math.abs(vy[i]) > 1.6) fast.push(i);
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
  function renderForming() {
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    for (let i = 0; i < count; i++) {
      const t = Math.min(1, Math.max(0, (progress - delay[i]) / 0.5));
      const e = ease(t);
      x[i] = sx[i] + (hx[i] - sx[i]) * e;
      y[i] = sy[i] + (hy[i] - sy[i]) * e;
      vx[i] = vy[i] = 0;
    }
    draw(Math.min(1, progress * 2.5));
  }

  function readProgress() {
    const r = sig.getBoundingClientRect();
    const vh = window.innerHeight;
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    return atBottom ? 1 : Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh * 0.3)));
  }

  let scrollQueued = false;
  function onScroll() {
    if (scrollQueued || !count) return;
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
  }

  // Cursor pushes particles away; a spring pulls them home
  function tick() {
    const rect = canvas.getBoundingClientRect();
    const mx = mouse.x - rect.left;
    const my = mouse.y - rect.top;
    const mvx = Math.max(-40, Math.min(40, mouse.x - mouse.px));
    const mvy = Math.max(-40, Math.min(40, mouse.y - mouse.py));
    mouse.px = mouse.x;
    mouse.py = mouse.y;

    const R = Math.max(70, fontPx * 0.5);
    const R2 = R * R;
    let moving = 0;

    for (let i = 0; i < count; i++) {
      if (mouse.inside) {
        const dx = x[i] - mx;
        const dy = y[i] - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = 1 - d / R;
          vx[i] += (dx / d) * f * 1.4 + mvx * f * f * 0.3;
          vy[i] += (dy / d) * f * 1.4 + mvy * f * f * 0.3;
        }
      }
      vx[i] = (vx[i] + (hx[i] - x[i]) * 0.04) * 0.9;
      vy[i] = (vy[i] + (hy[i] - y[i]) * 0.04) * 0.9;
      x[i] += vx[i];
      y[i] += vy[i];
      if (Math.abs(vx[i]) + Math.abs(vy[i]) > 0.03 || Math.abs(x[i] - hx[i]) + Math.abs(y[i] - hy[i]) > 0.2) moving++;
    }
    draw();

    if (!formed || (!mouse.inside && moving === 0)) {
      running = false;
      return;
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !formed) return;
    const r = canvas.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (inside && !mouse.inside) {
      mouse.px = e.clientX;
      mouse.py = e.clientY;
    }
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.inside = inside;
    if (inside && !running) {
      running = true;
      requestAnimationFrame(tick);
    }
  }, { passive: true });

  document.addEventListener("pointerleave", () => (mouse.inside = false));

  const rebuild = () => {
    build();
    progress = -1;
    formed = false;
    onScroll();
  };

  fonts.then(() => {
    readColors();
    rebuild();
    window.addEventListener("scroll", onScroll, { passive: true });
  });

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(rebuild, 200);
  });

  // Recolour when the theme changes
  const recolor = () => {
    readColors();
    if (count) formed ? draw() : renderForming();
  };
  new MutationObserver(recolor).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", recolor);
})();

/* ---------- Hero: particle laptop ---------- */
// Same particle style as the signature name: a laptop drawn off-screen, sampled on a
// grid, then rebuilt from particles. The cursor pushes them away, a click (or tap)
// blasts them out, and a spring pulls them home. Nothing runs while it's at rest.
(function laptop() {
  const wrap = document.querySelector(".laptop");
  if (!wrap) return;
  const canvas = wrap.querySelector(".laptop__canvas");
  const hint = wrap.querySelector(".laptop__hint");
  const ctx = canvas.getContext("2d");
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (hint) hint.textContent = fine ? "> hover to scatter · click to blast" : "> tap to blast";

  // Design space: a 400 x 270 laptop with a 30px margin for particles to fly into
  const DW = 460, DH = 330, M = 30;
  const BODY = 0, SCREEN = 1, CURSOR = 2;

  let W = 0, H = 0, size = 2, count = 0;
  let hx, hy, x, y, vx, vy, sx, sy, delay, kind;
  let fg = "#000", accent = "#f60";
  let formed = false, running = false, cursorOn = true;
  const mouse = { x: -1e4, y: -1e4, px: -1e4, py: -1e4, inside: false };

  const readColors = () => {
    const cs = getComputedStyle(document.documentElement);
    fg = cs.getPropertyValue("--fg").trim();
    accent = cs.getPropertyValue("--accent").trim();
  };

  // Body in red, screen text in green, blinking cursor in blue: one sampling pass
  // then tells us which group each particle belongs to.
  function art(o) {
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
    o.font = `42px ${getComputedStyle(document.documentElement).getPropertyValue("--mono") || "monospace"}`;
    o.textBaseline = "alphabetic";
    o.strokeStyle = "#0f0";
    o.lineWidth = 1.6; // thicken the pixel font so it survives sampling
    [["$ whoami", 72], ["aakash", 116], ["$ build", 160]].forEach(([t, y]) => {
      o.fillText(t, 74, y);
      o.strokeText(t, 74, y);
    });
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
      const span = 400 - inset * 2;
      const kw = span / keys;
      for (let k = 0; k < keys; k++) o.fillRect(inset + k * kw + 1.5, y0, kw - 3, 3.5);
    }
    o.fillRect(150, 247, 100, 3);  // trackpad lip
    o.fillRect(0, 256, 400, 7);    // front edge
  }

  function build() {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    W = Math.round(r.width);
    H = Math.round(r.height);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;
    const o = off.getContext("2d", { willReadFrequently: true });
    o.scale(W / DW, H / DH);
    art(o);

    const data = o.getImageData(0, 0, W, H).data;
    const step = W > 380 ? 3 : 2;
    size = Math.max(1.2, step - 0.8);
    const half = step >> 1;
    const pts = [];
    for (let py = 0; py + half < H; py += step) {
      for (let px = 0; px + half < W; px += step) {
        const k = ((py + half) * W + px + half) * 4;
        if (data[k + 3] < 110) continue;
        const [R, G, B] = [data[k], data[k + 1], data[k + 2]];
        pts.push(px, py, B > R && B > G ? CURSOR : G > R ? SCREEN : BODY);
      }
    }

    count = pts.length / 3;
    [hx, hy, x, y, vx, vy, sx, sy, delay] = Array.from({ length: 9 }, () => new Float32Array(count));
    kind = new Uint8Array(count);
    for (let i = 0; i < count; i++) {
      hx[i] = x[i] = pts[i * 3];
      hy[i] = y[i] = pts[i * 3 + 1];
      kind[i] = pts[i * 3 + 2];
      sx[i] = hx[i] + (Math.random() - 0.5) * W * 0.9;
      sy[i] = hy[i] + (Math.random() - 0.5) * H * 0.9;
      delay[i] = Math.random() * 0.35 + (1 - hy[i] / H) * 0.15;
    }
  }

  function draw(alpha = 1) {
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = alpha;
    const body = new Path2D(), glow = new Path2D(), fast = new Path2D();
    for (let i = 0; i < count; i++) {
      if (kind[i] === CURSOR && !cursorOn) continue;
      const moving = Math.abs(vx[i]) + Math.abs(vy[i]) > 1.6;
      (moving ? fast : kind[i] === BODY ? body : glow).rect(x[i], y[i], size, size);
    }
    ctx.fillStyle = fg;
    ctx.fill(body);
    ctx.fillStyle = accent;
    ctx.fill(glow);
    ctx.fill(fast);
  }

  // Assemble from a scattered cloud once, shortly after the page powers on
  function form() {
    if (reduceMotion) {
      formed = true;
      wrap.classList.add("is-formed");
      return draw();
    }
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const t0 = performance.now() + 500;
    const frame = (now) => {
      const p = Math.max(0, (now - t0) / 1600);
      for (let i = 0; i < count; i++) {
        const e = ease(Math.min(1, Math.max(0, (p - delay[i]) / 0.5)));
        x[i] = sx[i] + (hx[i] - sx[i]) * e;
        y[i] = sy[i] + (hy[i] - sy[i]) * e;
      }
      draw(Math.min(1, p * 2.5));
      if (p < 1) return requestAnimationFrame(frame);
      formed = true;
      wrap.classList.add("is-formed");
    };
    requestAnimationFrame(frame);
  }

  // Cursor pushes particles away; a spring pulls them home
  function tick() {
    const rect = canvas.getBoundingClientRect();
    const mx = mouse.x - rect.left;
    const my = mouse.y - rect.top;
    const mvx = Math.max(-40, Math.min(40, mouse.x - mouse.px));
    const mvy = Math.max(-40, Math.min(40, mouse.y - mouse.py));
    mouse.px = mouse.x;
    mouse.py = mouse.y;
    const R = Math.max(50, W * 0.14);
    const R2 = R * R;
    let moving = 0;
    for (let i = 0; i < count; i++) {
      if (mouse.inside) {
        const dx = x[i] - mx;
        const dy = y[i] - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const f = 1 - d / R;
          vx[i] += (dx / d) * f * 1.4 + mvx * f * f * 0.3;
          vy[i] += (dy / d) * f * 1.4 + mvy * f * f * 0.3;
        }
      }
      vx[i] = (vx[i] + (hx[i] - x[i]) * 0.04) * 0.9;
      vy[i] = (vy[i] + (hy[i] - y[i]) * 0.04) * 0.9;
      x[i] += vx[i];
      y[i] += vy[i];
      if (Math.abs(vx[i]) + Math.abs(vy[i]) > 0.03 || Math.abs(x[i] - hx[i]) + Math.abs(y[i] - hy[i]) > 0.2) moving++;
    }
    draw();
    if (!mouse.inside && moving === 0) {
      running = false;
      return;
    }
    requestAnimationFrame(tick);
  }
  const run = () => {
    if (!running && formed && !reduceMotion) {
      running = true;
      requestAnimationFrame(tick);
    }
  };

  if (fine) {
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || !formed) return;
      const r = canvas.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (inside && !mouse.inside) {
        mouse.px = e.clientX;
        mouse.py = e.clientY;
      }
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.inside = inside;
      if (inside) run();
    }, { passive: true });
    document.addEventListener("pointerleave", () => (mouse.inside = false));
  }

  // Click / tap: a shockwave from that point
  canvas.addEventListener("pointerdown", (e) => {
    if (!formed || reduceMotion) return;
    const r = canvas.getBoundingClientRect();
    const cx = e.clientX - r.left;
    const cy = e.clientY - r.top;
    const reach = W * 0.75;
    for (let i = 0; i < count; i++) {
      const dx = x[i] - cx;
      const dy = y[i] - cy;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      if (d > reach) continue;
      const f = Math.pow(1 - d / reach, 0.6) * (26 + Math.random() * 22);
      vx[i] += (dx / d) * f;
      vy[i] += (dy / d) * f;
    }
    run();
  });

  // Blinking terminal cursor (two cheap redraws a second, only while on screen)
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
  if (!reduceMotion) {
    setInterval(() => {
      if (!formed || !visible || document.hidden) return;
      cursorOn = !cursorOn;
      if (!running) draw();
    }, 530);
  }

  const fonts = document.fonts ? document.fonts.load(`42px "VT323"`).then(() => document.fonts.ready) : Promise.resolve();
  fonts.then(() => {
    readColors();
    build();
    form();
  });

  let resizeTimer = 0, lastW = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (Math.round(canvas.getBoundingClientRect().width) === lastW) return;
      lastW = Math.round(canvas.getBoundingClientRect().width);
      build();
      draw();
    }, 200);
  });

  new MutationObserver(() => {
    readColors();
    if (formed) draw();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();

/* ---------- Letter-by-letter headings ---------- */
document.querySelectorAll("[data-split]").forEach((el) => {
  if (reduceMotion) return el.classList.add("is-split", "is-in");

  // Screen readers get the plain sentence; the animated letters are hidden from them
  const label = el.textContent.replace(/\s+/g, " ").trim();
  const visual = document.createElement("span");
  visual.setAttribute("aria-hidden", "true");
  visual.append(...el.childNodes);

  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.ELEMENT_NODE) return walk(child);
      if (child.nodeType !== Node.TEXT_NODE) return;
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) return frag.append(" ");
        const word = document.createElement("span");
        word.className = "split-word";
        for (const ch of part) {
          const c = document.createElement("span");
          c.className = "split-char";
          c.textContent = ch;
          c.style.setProperty("--i", i++);
          word.append(c);
        }
        frag.append(word);
      });
      child.replaceWith(frag);
    });
  };
  walk(visual);

  const sr = document.createElement("span");
  sr.className = "sr-only";
  sr.textContent = label;
  el.append(sr, visual);
  el.classList.add("is-split");

  const io = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      el.classList.add("is-in");
      io.disconnect();
    }
  }, { rootMargin: "0px 0px -10% 0px" });
  io.observe(el);
});

/* ---------- Rotating word ---------- */
const rotator = document.querySelector(".rotator");
if (rotator && !reduceMotion) {
  const words = rotator.dataset.words.split("|");
  const make = (text) => {
    const s = document.createElement("span");
    s.textContent = text;
    return s;
  };
  let index = 0;
  let current = make(words[0]);
  rotator.replaceChildren(current);

  setInterval(() => {
    if (document.hidden) return;
    index = (index + 1) % words.length;
    const next = make(words[index]);
    next.classList.add("is-enter");
    rotator.style.width = `${current.offsetWidth}px`;
    rotator.append(next);
    const width = next.offsetWidth; // forces layout so the enter state applies
    requestAnimationFrame(() => {
      rotator.style.width = `${width}px`;
      next.classList.remove("is-enter");
      current.classList.add("is-out");
      const old = current;
      setTimeout(() => old.remove(), 700);
      current = next;
    });
  }, 2600);
}

/* ---------- Marquee ---------- */
const marquee = document.querySelector(".marquee");
if (marquee && !reduceMotion) {
  const track = marquee.querySelector(".marquee__track");
  const group = track.firstElementChild;
  let anim = null;
  let rate = 1, targetRate = 1, rateLoop = 0;

  const setup = () => {
    while (track.children.length > 1) track.lastElementChild.remove();
    const w = group.offsetWidth;
    if (!w) return;
    for (let k = 0; k < Math.ceil(window.innerWidth / w) + 1; k++) track.append(group.cloneNode(true));
    anim?.cancel();
    anim = track.animate(
      [{ transform: "translateX(0)" }, { transform: `translateX(${-w}px)` }],
      { duration: (w / 50) * 1000, iterations: Infinity }
    );
    anim.playbackRate = rate;
  };

  // Ease the speed down on hover instead of snapping
  const easeRate = () => {
    rate += (targetRate - rate) * 0.08;
    if (Math.abs(targetRate - rate) < 0.01) rate = targetRate;
    if (anim) anim.playbackRate = rate;
    rateLoop = rate === targetRate ? 0 : requestAnimationFrame(easeRate);
  };
  const setRate = (r) => {
    targetRate = r;
    if (!rateLoop) rateLoop = requestAnimationFrame(easeRate);
  };
  marquee.addEventListener("pointerenter", () => setRate(0.2));
  marquee.addEventListener("pointerleave", () => setRate(1));

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(setup);
  let t = 0;
  window.addEventListener("resize", () => {
    clearTimeout(t);
    t = setTimeout(setup, 200);
  });
}

/* ---------- Smooth scroll (mouse wheel + in-page links) ---------- */
if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  root.style.scrollBehavior = "auto";
  let target = window.scrollY, current = target, lastSet = target, raf = 0, lastTime = 0;
  const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

  const step = (now) => {
    // Something else moved the page (scrollbar drag, keyboard): hand control back
    if (Math.abs(window.scrollY - lastSet) > 2) {
      target = current = window.scrollY;
      raf = 0;
      return;
    }
    const dt = Math.min(64, now - (lastTime || now - 16));
    lastTime = now;
    current += (target - current) * (1 - Math.exp(-dt / 110));
    if (Math.abs(target - current) < 0.5) current = target;
    window.scrollTo(0, current);
    lastSet = window.scrollY;
    raf = current === target ? 0 : requestAnimationFrame(step);
  };

  const scrollToY = (y) => {
    target = Math.max(0, Math.min(maxScroll(), y));
    if (!raf) {
      current = lastSet = window.scrollY;
      lastTime = 0;
      raf = requestAnimationFrame(step);
    }
  };

  window.addEventListener("wheel", (e) => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // pinch-zoom / sideways
    // Let inner scroll areas (like the terminal) scroll themselves until they hit an end
    const box = e.target.closest && e.target.closest("[data-native-scroll]");
    if (box && box.scrollHeight > box.clientHeight) {
      const atTop = box.scrollTop <= 0;
      const atEnd = box.scrollTop + box.clientHeight >= box.scrollHeight - 1;
      if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atEnd)) return;
    }
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
    scrollToY((raf ? target : window.scrollY) + e.deltaY * unit);
  }, { passive: false });

  document.querySelectorAll('a[href^="#"]:not(.skip)').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      const el = id === "#top" ? null : document.querySelector(id);
      if (id !== "#top" && !el) return;
      e.preventDefault();
      const y = el
        ? el.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0)
        : 0;
      scrollToY(y);
      history.replaceState(null, "", id);
    });
  });
}

/* ---------- Filter tabs (shared by Work and Toolkit) ---------- */
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function setupFilter(tabsEl, items, onFilter) {
  const tabs = [...tabsEl.querySelectorAll(".tabs__tab")];
  const indicator = tabsEl.querySelector(".tabs__indicator");
  const active = () => tabs.find((t) => t.getAttribute("aria-pressed") === "true") || tabs[0];

  // Fade the edges when the tab strip scrolls sideways (small screens)
  const edges = () => {
    const max = tabsEl.scrollWidth - tabsEl.clientWidth;
    tabsEl.classList.toggle("more-left", tabsEl.scrollLeft > 4);
    tabsEl.classList.toggle("more-right", max > 4 && tabsEl.scrollLeft < max - 4);
  };
  tabsEl.addEventListener("scroll", edges, { passive: true });
  window.addEventListener("resize", edges);
  requestAnimationFrame(edges);

  const moveIndicator = (tab, instant = false) => {
    indicator.style.transition = instant ? "none" : "";
    indicator.style.width = `${tab.offsetWidth}px`;
    indicator.style.transform = `translateX(${tab.offsetLeft}px)`;
  };

  const run = (tab) => {
    const cat = tab.dataset.filter;
    tabs.forEach((t) => t.setAttribute("aria-pressed", String(t === tab)));
    moveIndicator(tab);
    if (tabsEl.scrollWidth > tabsEl.clientWidth) {
      tabsEl.scrollTo({ left: tab.offsetLeft - 16, behavior: reduceMotion ? "auto" : "smooth" });
    }

    // FLIP: note positions, filter, then animate each item from its old spot
    const before = new Map(items.map((el) => [el, el.hidden ? null : el.getBoundingClientRect()]));
    items.forEach((el) => (el.hidden = cat !== "all" && !el.dataset.cats.split(" ").includes(cat)));
    const visible = items.filter((el) => !el.hidden);

    if (!reduceMotion) {
      visible.forEach((el, i) => {
        const a = before.get(el);
        const b = el.getBoundingClientRect();
        if (a) {
          const dx = a.left - b.left;
          const dy = a.top - b.top;
          if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 550, easing: EASE });
        } else {
          el.animate(
            [{ opacity: 0, transform: "translateY(12px) scale(0.96)" }, { opacity: 1, transform: "none" }],
            { duration: 450, delay: i * 35, easing: EASE, fill: "backwards" }
          );
        }
      });
    }
    onFilter(visible, cat);
  };

  tabs.forEach((tab) => tab.addEventListener("click", () => run(tab)));
  const place = () => moveIndicator(active(), true);
  place();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(place);
  window.addEventListener("resize", place);
}

// Elements lean toward the cursor
function magnetic(els, strengthX = 0.22, strengthY = 0.4) {
  if (reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  els.forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * strengthX}px, ${(e.clientY - r.top - r.height / 2) * strengthY}px)`;
    });
    el.addEventListener("pointerleave", () => (el.style.transform = ""));
  });
}

const swapIn = (el) => {
  if (reduceMotion) return;
  // Opacity + a small slide only: animating blur/transform on text makes Chrome
  // re-rasterise glyphs when it ends, which can leave letters looking skewed.
  el.getAnimations().forEach((an) => an.cancel());
  el.animate(
    [{ opacity: 0, transform: "translate3d(0, 8px, 0)" }, { opacity: 1, transform: "translate3d(0, 0, 0)" }],
    { duration: 380, easing: EASE }
  );
};

/* ---------- Work: hover a project to preview it in the card ---------- */
(function work() {
  const section = document.getElementById("work");
  if (!section || !workList) return;

  const items = [...workList.querySelectorAll(".work__item")];
  const links = items.map((li) => li.querySelector(".work__link"));
  const card = section.querySelector(".work-card__inner");
  const count = section.querySelector(".work__count");
  const bySlug = new Map(PROJECTS.map((p, i) => [p.slug, { p, i }]));
  let pinned = links[0];
  let shown = null;
  let intent = 0;

  function show(link) {
    if (!link || link === shown) return;
    shown = link;
    links.forEach((l) => l.classList.toggle("is-current", l === link));
    const { p, i } = bySlug.get(link.dataset.slug);
    card.innerHTML = `
      <a class="work-card__link" href="${projectUrl(p)}" tabindex="-1">
        ${shot(p, p.cover, "Screenshot coming soon", p.title)}
        <div class="work-card__body">
          <div class="work-card__top"><span>${esc(catLabel(p))} · ${p.year}</span><span>${pad2(i + 1)} / ${pad2(PROJECTS.length)}</span></div>
          <p class="work-card__title">${esc(p.title)}</p>
          <p class="work-card__tagline">${esc(p.tagline)}</p>
          <ul class="tags">${p.stack.slice(0, 4).map((s) => `<li>${esc(s)}</li>`).join("")}${p.stack.length > 4 ? `<li>+${p.stack.length - 4}</li>` : ""}</ul>
          <span class="work-card__cta">View project <span aria-hidden="true">→</span></span>
        </div>
      </a>`;
    swapIn(card);
  }

  links.forEach((link) => {
    link.addEventListener("focus", () => show(link));
  });
  // Hover intent: a row takes over the card only once the pointer comes to rest on it,
  // so sweeping across other rows on the way to the card never swaps it.
  workList.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(intent);
    const link = e.target.closest(".work__link");
    if (link && link !== shown) intent = setTimeout(() => show(link), 80);
  });
  workList.addEventListener("pointerleave", () => clearTimeout(intent));
  // No reset on pointerleave: the last project hovered stays in the card

  const setCount = (n, cat) =>
    (count.textContent = cat === "all" ? `${pad2(n)} projects` : `${pad2(n)} / ${pad2(PROJECTS.length)}`);

  setupFilter(section.querySelector(".tabs"), items, (visible, cat) => {
    setCount(visible.length, cat);
    pinned = visible[0]?.querySelector(".work__link");
    show(pinned);
  });

  setCount(items.length, "all");
  show(pinned);
})();

/* ---------- Toolkit: inventory modules + CRT readout ---------- */
(function toolkit() {
  const section = document.querySelector(".skills");
  if (!section) return;

  const tools = [...section.querySelectorAll(".tool")];
  const readout = section.querySelector(".readout");
  const $ = (sel) => readout.querySelector(sel);
  const el = {
    path: $(".readout__path"), cat: $(".readout__cat"), idx: $(".readout__idx"), name: $(".readout__name"),
    note: $(".readout__note"), bars: $(".readout__bars"), n: $(".readout__signal-n"),
    label: $(".readout__label"), projects: $(".readout__projects"),
  };
  const categories = { lang: "Language", web: "Web", games: "Game engine", ai: "AI & ML", mobile: "Mobile" };
  const byTitle = new Map(PROJECTS.map((p) => [p.title, p]));
  const maxBars = 5;
  const projectsOf = (t) => (t.dataset.projects || "").split("|").filter(Boolean);
  // Other public repos (not featured as projects) that still show a tool in use
  const REPOS = {
    mernlabt1: { name: "ShopKart", what: "MERN store", year: 2026 },
    devConnectSB: { name: "DevConnect API", what: "Spring Boot API", year: 2026 },
    justanotherbudgetingapp: { name: "PocketDepth", what: "budget tracker", year: 2026 },
    midterm3project: { name: "Job portal", what: "React app", year: 2026 },
    portfolio: { name: "This site", what: "source", year: 2026 },
    verycoolportfolio: { name: "verycoolportfolio", what: "old portfolio", year: 2025 },
    basictodoapp: { name: "Todo app", what: "vanilla JS", year: 2025 },
    sysm: { name: "sysm", what: "system monitor", year: 2024 },
  };
  const reposOf = (t) => (t.dataset.repos || "").split("|").filter((r) => REPOS[r]);
  const usesOf = (t) => projectsOf(t).length + reposOf(t).length;
  const slugify = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  // Fill in each row's project count
  tools.forEach((t) => {
    const n = usesOf(t);
    t.querySelector(".tool__count").textContent = n ? pad2(n) : "--";
    t.classList.toggle("tool--none", !n);
    t.setAttribute("aria-label", `${t.querySelector(".tool__name").textContent}, ${n ? `used in ${n} project${n > 1 ? "s" : ""} or repo${n > 1 ? "s" : ""}` : "no public project yet"}`);
  });
  section.querySelector(".skills__count").textContent = `${tools.length} tools · ${section.querySelectorAll(".module").length} modules`;

  let shown = null;
  let typing = 0;

  const type = (node, text) => {
    clearInterval(typing);
    if (reduceMotion) return void (node.textContent = text);
    let i = 0;
    node.textContent = "";
    node.classList.add("is-typing");
    typing = setInterval(() => {
      i += 2;
      node.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(typing);
        node.classList.remove("is-typing");
      }
    }, 14);
  };

  function show(tool) {
    if (!tool || tool === shown) return;
    shown = tool;
    tools.forEach((t) => {
      t.classList.toggle("is-active", t === tool);
      t.setAttribute("aria-pressed", String(t === tool));
    });

    const name = tool.querySelector(".tool__name").textContent;
    const list = projectsOf(tool);
    const repos = reposOf(tool);
    const total = list.length + repos.length;
    el.path.textContent = `readout://toolkit/${slugify(name)}`;
    el.cat.textContent = categories[tool.dataset.cat] || "";
    el.idx.textContent = `${pad2(tools.indexOf(tool) + 1)} / ${pad2(tools.length)}`;
    el.name.textContent = name;
    el.bars.innerHTML = Array.from({ length: maxBars }, (_, i) => `<i class="${i < total ? "on" : ""}"></i>`).join("");
    el.n.textContent = pad2(total);
    el.projects.innerHTML = total
      ? list.map((t) => {
          const p = byTitle.get(t);
          const meta = p ? `${catLabel(p).toLowerCase()} · ${p.year}` : "";
          return `<li><a href="${p ? projectUrl(p) : "#work"}"><span class="readout__arrow" aria-hidden="true">&gt;</span>${esc(t)}<small>${esc(meta)}</small></a></li>`;
        }).join("") +
        repos.map((r) => {
          const R = REPOS[r];
          return `<li><a class="is-repo" href="https://github.com/dangerouslyconfident/${r}" target="_blank" rel="noopener"><span class="readout__arrow" aria-hidden="true">&#8599;</span>${esc(R.name)}<small>${esc(R.what)} · ${R.year}</small></a></li>`;
        }).join("")
      : `<li class="readout__empty">No public project yet. Ask me about it.</li>`;
    type(el.note, tool.dataset.note);
    readout.classList.remove("is-flash");
    void readout.offsetWidth; // restart the flash animation
    readout.classList.add("is-flash");
  }

  // Selection only changes on a deliberate click / tap / key press, never on hover,
  // so moving the mouse across other rows can't swap the readout by accident.
  tools.forEach((tool, i) => {
    tool.addEventListener("click", () => show(tool));
    tool.addEventListener("keydown", (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (e.key === "Home" || e.key === "End" || step) {
        e.preventDefault();
        const next = e.key === "Home" ? tools[0] : e.key === "End" ? tools[tools.length - 1] : tools[(i + step + tools.length) % tools.length];
        next.focus();
        show(next);
      }
    });
  });

  const hint = readout.querySelector(".readout__hint");
  if (hint) hint.textContent = matchMedia("(pointer: coarse)").matches ? "Tap any tool to inspect it" : "Click a tool to inspect it · ↑ ↓ to browse";

  show(tools[0]);
})();

/* ---------- Living background: parallax sway + cursor glow ---------- */
(function ambient() {
  const amb = document.querySelector(".ambient");
  if (!amb || reduceMotion) return;
  const blobs = [...amb.querySelectorAll("span")];
  const glow = amb.querySelector(".ambient__glow");
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  let mx = innerWidth / 2, my = innerHeight / 2; // pointer
  let gx = mx, gy = my;                           // glow (trails the pointer)
  let px = 0, py = 0;                             // smoothed pointer offset, -0.5..0.5
  let sway = window.scrollY, raf = 0;

  const frame = () => {
    gx += (mx - gx) * 0.06;
    gy += (my - gy) * 0.06;
    px += (mx / innerWidth - 0.5 - px) * 0.05;
    py += (my / innerHeight - 0.5 - py) * 0.05;
    sway += (window.scrollY - sway) * 0.08;

    blobs.forEach((b, i) => {
      const depth = (i + 1) * 0.6;
      const sx = px * 70 * depth + Math.sin(sway / 700 + i * 2) * 60;
      const sy = py * 50 * depth + Math.cos(sway / 900 + i) * 90;
      b.style.translate = `${sx.toFixed(1)}px ${sy.toFixed(1)}px`;
    });
    if (glow) glow.style.translate = `${gx.toFixed(1)}px ${gy.toFixed(1)}px`;

    const settled =
      Math.abs(mx - gx) < 0.5 && Math.abs(my - gy) < 0.5 && Math.abs(window.scrollY - sway) < 0.5;
    raf = settled ? 0 : requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  if (fine) {
    window.addEventListener("pointermove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      amb.classList.add("has-glow");
      wake();
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => amb.classList.remove("has-glow"));
  }
  window.addEventListener("scroll", wake, { passive: true });
  wake();
})();

/* ---------- Low-rate idle loops ---------- */
// The background drift (blobs + grid floor) and the pulsing status dots loop forever,
// and every frame they change forces the frosted-glass panels to re-blur. They're slow
// or tiny, so step them at ~20fps instead of 60: same motion, a third of the repaints.
(function idleLoops() {
  if (reduceMotion) return;
  const FPS = 20;
  const drift = [
    ...(document.querySelector(".ambient")?.getAnimations({ subtree: true }) || []),
    ...[...document.querySelectorAll(".status-dot")].flatMap((d) => d.getAnimations({ subtree: true })),
  ];
  if (!drift.length) return;
  drift.forEach((a) => a.pause());
  const base = drift.map((a) => a.currentTime || 0);
  const start = performance.now();
  setInterval(() => {
    const t = performance.now() - start;
    drift.forEach((a, i) => (a.currentTime = base[i] + t));
  }, 1000 / FPS);
})();

/* ---------- Off the clock: terminal ---------- */
(function terminal() {
  const tile = document.querySelector(".tile--term");
  if (!tile) return;
  const screen = tile.querySelector(".term__screen");
  const out = tile.querySelector(".term__out");
  const form = tile.querySelector(".term__form");
  const input = tile.querySelector(".term__input");
  const history = [];
  let hIndex = 0;

  const kv = (k, v) => `<span class="key">${k}</span>${v}`;
  const commands = {
    help: () => [
      '<span class="dim">available commands:</span>',
      "  whoami   rig   linux   games",
      "  gym      car   study   clear",
    ],
    whoami: () => ["Aakash Krishnasamy: CS student at BITS Pilani,", "developer and full-time tinkerer."],
    neofetch: () => [
      '<span class="hi">aakash</span>@<span class="hi">stealth16</span>',
      '<span class="dim">----------------------</span>',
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
      '<span class="dim">hobbies: undervolting, thermals, BIOS tweaks</span>',
    ],
    linux: () => [
      "Arch and Fedora, Hyprland on Wayland.",
      "Configs built from scratch. No borrowed dotfiles.",
    ],
    games: () => [
      "01  Metal Gear Solid V: The Phantom Pain",
      "02  Detroit : Become Human",
      "03  The Last Of Us",
      '<span class="dim">into mechanics, world design and story</span>',
    ],
    gym: () => ["3–4 days a week.", "Hypertrophy, strength progression, recomp."],
    car: () => ["2007 Maruti Suzuki Alto. Manual.", '<span class="dim">try the gear stick next door →</span>'],
    study: () => ["BSc Computer Science @ BITS Pilani", "CS & AI @ Scaler School of Technology"],
    ls: () => ["projects/  skills/  dotfiles/  games/"],
    exit: () => ["there is no exit. scroll instead."],
  };

  const print = (lines) => {
    out.insertAdjacentHTML("beforeend", lines.map((l) => `<div>${l || "&nbsp;"}</div>`).join(""));
    screen.scrollTop = screen.scrollHeight;
  };
  const echo = (cmd) => print([`<span class="dim">aakash@stealth16:~$</span> ${esc(cmd)}`]);

  const run = (raw) => {
    const cmd = raw.trim();
    echo(cmd);
    if (!cmd) return;
    const name = cmd.split(/\s+/)[0].toLowerCase();
    if (name === "clear") return (out.innerHTML = "");
    if (name === "sudo") return print(["nice try."]);
    const fn = commands[name];
    print(fn ? fn() : [`command not found: ${esc(name)}`, '<span class="dim">type help</span>']);
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (input.value.trim()) history.push(input.value);
    hIndex = history.length;
    run(input.value);
    input.value = "";
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && hIndex > 0) input.value = history[--hIndex];
    else if (e.key === "ArrowDown") input.value = hIndex < history.length - 1 ? history[++hIndex] : ((hIndex = history.length), "");
    else return;
    e.preventDefault();
  });
  // On touch screens, tapping the output should not pop up the keyboard
  const touch = matchMedia("(pointer: coarse)").matches;
  screen.addEventListener("click", (e) => {
    if (touch && !e.target.closest(".term__form")) return;
    if (!window.getSelection().toString()) input.focus({ preventScroll: true });
  });

  // Tappable shortcuts for people without a keyboard handy
  tile.querySelectorAll(".term__quick button").forEach((btn) =>
    btn.addEventListener("click", () => run(btn.textContent))
  );

  // Boot: type "neofetch" once the terminal scrolls into view
  const boot = async () => {
    if (reduceMotion) {
      run("neofetch");
    } else {
      const line = document.createElement("div");
      line.innerHTML = '<span class="dim">aakash@stealth16:~$</span> ';
      out.append(line);
      for (const ch of "neofetch") {
        line.append(ch);
        await new Promise((r) => setTimeout(r, 70 + Math.random() * 60));
      }
      await new Promise((r) => setTimeout(r, 250));
      print(commands.neofetch());
    }
    print(["", '<span class="dim">type</span> help <span class="dim">to look around</span>']);
  };
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      io.disconnect();
      boot();
    }
  }, { threshold: 0.4 });
  io.observe(tile);
})();

/* ---------- Off the clock: gear shifter ---------- */
(function shifter() {
  const tile = document.querySelector(".tile--car");
  if (!tile) return;
  const knob = tile.querySelector(".shifter__knob");
  const readout = tile.querySelector(".car__gear b");
  const buttons = [...tile.querySelectorAll(".shifter__buttons button")];
  const pos = { N: [100, 75], 1: [40, 32], 2: [40, 118], 3: [100, 32], 4: [100, 118], 5: [160, 32], R: [160, 118] };
  let current = "N";
  const at = ([x, y]) => `translate(${x}px, ${y}px)`;
  knob.style.transform = at(pos.N);

  const shift = (gear) => {
    if (gear === current) return;
    const [x0, y0] = pos[current];
    const [x1, y1] = pos[gear];
    // Real gates: pull back to the neutral rail, slide across, then push in
    const frames = [at([x0, y0]), at([x0, 75]), at([x1, 75]), at([x1, y1])].map((transform) => ({ transform }));
    if (!reduceMotion) knob.animate(frames, { duration: 520, easing: "cubic-bezier(0.65, 0, 0.35, 1)" });
    knob.style.transform = at([x1, y1]);
    current = gear;
    readout.textContent = gear;
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.gear === gear)));
  };

  buttons.forEach((b) => b.addEventListener("click", () => shift(b.dataset.gear)));
  tile.querySelectorAll(".shifter__gate text").forEach((t) => t.addEventListener("click", () => shift(t.textContent)));
})();

/* ---------- Off the clock: VFD clock + tilting tiles ---------- */
(function extras() {
  const vfd = document.querySelector(".vfd__time");
  if (vfd) {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: vfd.dataset.tz,
    });
    const tick = () => (vfd.textContent = fmt.format(new Date()));
    tick();
    setInterval(tick, 1000);
  }

  if (reduceMotion || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.querySelectorAll(".tile:not(.tile--term)").forEach((tile) => {
    tile.addEventListener("pointermove", (e) => {
      const r = tile.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tile.style.transition = "transform 0.4s cubic-bezier(0.22, 1, 0.36, 1)";
      tile.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-3px)`;
    });
    tile.addEventListener("pointerleave", () => (tile.style.transform = ""));
  });
})();
