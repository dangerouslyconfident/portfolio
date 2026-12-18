/* An endless marquee that eases down to a crawl while hovered. */
import { fontsReady, onResize, reduceMotion } from "./env";

const marquee = document.querySelector<HTMLElement>(".marquee");
const track = marquee?.querySelector<HTMLElement>(".marquee__track");
const group = track?.firstElementChild as HTMLElement | null | undefined;

if (marquee && track && group && !reduceMotion) {
  let anim: Animation | null = null;
  let rate = 1, targetRate = 1, rateLoop = 0;

  // Clone the group until the track is wider than the screen, then loop by one group width
  const setup = () => {
    while (track.children.length > 1) track.lastElementChild!.remove();
    const w = group.offsetWidth;
    if (!w) return;
    for (let k = 0; k < Math.ceil(innerWidth / w) + 1; k++) track.append(group.cloneNode(true));
    anim?.cancel();
    anim = track.animate([{ transform: "translateX(0)" }, { transform: `translateX(${-w}px)` }], {
      duration: (w / 50) * 1000,
      iterations: Infinity,
    });
    anim.playbackRate = rate;
  };

  // Ease the speed down on hover instead of snapping
  const easeRate = () => {
    rate += (targetRate - rate) * 0.08;
    if (Math.abs(targetRate - rate) < 0.01) rate = targetRate;
    if (anim) anim.playbackRate = rate;
    rateLoop = rate === targetRate ? 0 : requestAnimationFrame(easeRate);
  };
  const setRate = (r: number) => {
    targetRate = r;
    if (!rateLoop) rateLoop = requestAnimationFrame(easeRate);
  };
  marquee.addEventListener("pointerenter", () => setRate(0.2));
  marquee.addEventListener("pointerleave", () => setRate(1));

  fontsReady().then(setup);
  onResize(setup);
}
