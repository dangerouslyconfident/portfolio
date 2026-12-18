/* Contact: copy the address, or compose a pre-filled email in the visitor's own mail app. */
const copyWrap = document.querySelector<HTMLElement>(".copy");
if (copyWrap) {
  const btn = copyWrap.querySelector<HTMLButtonElement>(".contact__email")!;
  const label = btn.querySelector<HTMLElement>(".ccard__btn-text") ?? btn;
  const status = copyWrap.querySelector<HTMLElement>(".copy__status")!;
  const original = label.textContent;
  let timer = 0;
  btn.addEventListener("click", async () => {
    const email = btn.dataset.email!;
    try {
      await navigator.clipboard.writeText(email);
      status.textContent = "Email address copied";
    } catch {
      location.href = `mailto:${email}`; // clipboard blocked: fall back to the mail app
      return;
    }
    copyWrap.classList.add("is-copied");
    label.textContent = "Copied ✓";
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      copyWrap.classList.remove("is-copied");
      label.textContent = original;
    }, 1800);
  });
}

const compose = document.querySelector<HTMLFormElement>(".compose");
if (compose) {
  const note = compose.querySelector<HTMLElement>(".compose__note")!;
  const defaultNote = note.textContent;
  const to = compose.dataset.to!;
  compose.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(compose);
    const field = (k: string) => String(data.get(k) ?? "").trim();
    const name = field("name");
    const subject = field("subject") || (name ? `Hello from ${name}` : "Hello from your portfolio");
    const message = field("message");
    if (!message) {
      compose.classList.add("is-error");
      note.textContent = "Add a message first.";
      compose.querySelector("textarea")?.focus();
      return;
    }
    compose.classList.remove("is-error");
    const body = name ? `${message}\n\n- ${name}` : message;
    location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = "Handing off to your email app…";
    compose.classList.add("is-sent");
    setTimeout(() => {
      compose.classList.remove("is-sent");
      note.textContent = defaultNote;
    }, 4000);
  });
  compose.addEventListener("input", () => {
    if (!compose.classList.contains("is-error")) return;
    compose.classList.remove("is-error");
    note.textContent = defaultNote;
  });
}

export {};
