/*
  A small tip about the Ctrl+K shortcut. It appears once per visit, after the first
  bit of scrolling, and leaves by itself. Anyone who has opened the palette, closed
  the tip or seen it on three visits won't get it again. Keyboard users only: on
  phones the footer has a button instead.
*/
import { finePointer } from "./env";

const hint = document.querySelector<HTMLElement>(".hint");
const KEY = "palette-hint";
const VISITS = 3;
const SHOW_FOR = 9000;

if (hint && finePointer) {
  const seen = () => Number(localStorage.getItem(KEY)) || 0;
  let timer = 0;

  const hide = () => {
    clearTimeout(timer);
    hint.hidden = true;
  };
  const leaveSoon = () => {
    clearTimeout(timer);
    timer = window.setTimeout(hide, SHOW_FOR);
  };
  const never = () => {
    localStorage.setItem(KEY, String(VISITS));
    removeEventListener("scroll", onScroll);
    hide();
  };
  const onScroll = () => {
    if (scrollY < innerHeight * 0.4) return;
    removeEventListener("scroll", onScroll);
    sessionStorage.setItem(KEY, "shown");
    localStorage.setItem(KEY, String(seen() + 1));
    hint.hidden = false;
    leaveSoon();
  };

  if (seen() < VISITS && !sessionStorage.getItem(KEY)) addEventListener("scroll", onScroll, { passive: true });

  // Don't take it away while someone is reading or tabbing through it
  for (const type of ["pointerenter", "focusin"]) hint.addEventListener(type, () => clearTimeout(timer));
  for (const type of ["pointerleave", "focusout"]) hint.addEventListener(type, leaveSoon);
  hint.querySelector(".hint__close")!.addEventListener("click", never);
  document.addEventListener("palette:open", never);
}
