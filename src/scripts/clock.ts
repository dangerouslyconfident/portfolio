/* Footer year + "local time" readouts (in the timezone set on each element). */
document.querySelectorAll(".year").forEach((el) => (el.textContent = String(new Date().getFullYear())));

const timeEls = [...document.querySelectorAll<HTMLElement>(".local-time")];
if (timeEls.length) {
  const fmt = new Intl.DateTimeFormat([], { hour: "2-digit", minute: "2-digit", timeZone: timeEls[0]!.dataset.tz });
  const tick = () => timeEls.forEach((el) => (el.textContent = fmt.format(new Date())));
  tick();
  setInterval(tick, 15_000);
}

export {};
