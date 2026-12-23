/* Command palette: open with Ctrl+K, Cmd+K or "/", type to filter, arrows and Enter to go. */
import { reduceMotion } from "./env";

const dialog = document.querySelector<HTMLDialogElement>("dialog.palette");

if (dialog) {
  const input = dialog.querySelector<HTMLInputElement>(".palette__input")!;
  const items = [...dialog.querySelectorAll<HTMLLIElement>(".palette__item")];
  const empty = dialog.querySelector<HTMLElement>(".palette__empty")!;
  const status = dialog.querySelector<HTMLElement>(".palette__status")!;
  let shown = items;
  let active = -1;

  const select = (i: number) => {
    items.forEach((el) => el.setAttribute("aria-selected", "false"));
    active = shown.length ? (i + shown.length) % shown.length : -1;
    const el = shown[active];
    if (el) {
      el.setAttribute("aria-selected", "true");
      input.setAttribute("aria-activedescendant", el.id);
      el.scrollIntoView({ block: "nearest" });
    } else {
      input.removeAttribute("aria-activedescendant");
    }
  };

  // Every word typed has to appear somewhere in the option's text
  const filter = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    shown = items.filter((el) => {
      const hit = words.every((w) => el.dataset.search!.includes(w));
      el.hidden = !hit;
      return hit;
    });
    empty.hidden = shown.length > 0;
    status.textContent = words.length ? `${shown.length} ${shown.length === 1 ? "result" : "results"}` : "";
    select(0);
  };

  const open = () => {
    if (dialog.open) return;
    input.value = "";
    filter();
    dialog.showModal();
    input.focus();
    document.dispatchEvent(new Event("palette:open")); // the tip has done its job
  };
  const close = () => dialog.open && dialog.close();

  const activate = async (el: HTMLLIElement | undefined) => {
    if (!el) return;
    const { href, action } = el.dataset;
    if (action === "copy-email") {
      const sub = el.querySelector<HTMLElement>(".palette__sub")!;
      try {
        await navigator.clipboard.writeText(dialog.dataset.email!);
        sub.textContent = "Copied to the clipboard";
      } catch {
        sub.textContent = dialog.dataset.email!; // clipboard blocked: leave it showing to copy by hand
        return;
      }
      status.textContent = "Email address copied";
      setTimeout(() => {
        close();
        sub.textContent = dialog.dataset.email!;
      }, 700);
      return;
    }
    if (action === "theme") {
      document.querySelector<HTMLButtonElement>(".theme-toggle")?.click();
      return close();
    }
    if (!href) return;
    close();
    if (el.hasAttribute("data-external")) {
      window.open(href, "_blank", "noopener");
    } else if (href.startsWith("#")) {
      document.getElementById(href.slice(1))?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      history.replaceState(null, "", href);
    } else {
      location.href = href;
    }
  };

  input.addEventListener("input", filter);
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") select(active + 1);
    else if (e.key === "ArrowUp") select(active - 1);
    else if (e.key === "Home" && e.ctrlKey) select(0);
    else if (e.key === "End" && e.ctrlKey) select(shown.length - 1);
    else if (e.key === "Enter") void activate(shown[active]);
    else return;
    e.preventDefault();
  });

  items.forEach((el) => {
    el.addEventListener("click", () => void activate(el));
    el.addEventListener("pointermove", () => {
      const i = shown.indexOf(el);
      if (i !== active) select(i);
    });
  });

  // A click on the dimmed backdrop (the dialog itself, outside its box) closes it
  dialog.addEventListener("click", (e) => e.target === dialog && close());
  dialog.querySelector(".palette__esc")!.addEventListener("click", close);

  const typing = (t: EventTarget | null) =>
    t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
      e.preventDefault();
      dialog.open ? close() : open();
    } else if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !typing(e.target) && !dialog.open) {
      e.preventDefault();
      open();
    }
  });

  document.querySelectorAll<HTMLButtonElement>("[data-palette-open]").forEach((btn) => btn.addEventListener("click", open));

  // Show the shortcut the visitor's keyboard actually has
  if (/Mac|iPhone|iPad/.test(navigator.platform)) {
    document.querySelectorAll(".kbd-mod").forEach((el) => (el.textContent = "⌘"));
  }
}

export {};
