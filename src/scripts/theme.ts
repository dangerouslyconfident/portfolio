/* Theme toggle. The saved choice is applied before paint by an inline script in <head>. */
const root = document.documentElement;

const current = () =>
  root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

document.querySelector(".theme-toggle")?.addEventListener("click", () => {
  const next = current() === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem("theme", next);
});

export {};
