/* Phones: open and close the folded nav menu. */
const nav = document.querySelector<HTMLElement>(".nav");
const toggle = nav?.querySelector<HTMLButtonElement>(".nav__toggle");

if (nav && toggle) {
  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";
  const set = (open: boolean) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  };

  toggle.addEventListener("click", () => set(!isOpen()));
  // Picking a section, tapping elsewhere or pressing Escape closes it
  nav.querySelectorAll(".nav__links a").forEach((a) => a.addEventListener("click", () => set(false)));
  document.addEventListener("pointerdown", (e) => {
    if (isOpen() && !nav.contains(e.target as Node)) set(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) {
      set(false);
      toggle.focus();
    }
  });
  // Growing past phone width brings the inline links back
  matchMedia("(min-width: 601px)").addEventListener("change", (e) => e.matches && set(false));
}

export {};
