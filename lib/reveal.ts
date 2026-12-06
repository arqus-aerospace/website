/**
 * The page's one motion vocabulary for scroll entrances, three named reveals
 * sharing one easing:
 *
 *   rise      headlines and ledes: up 20px with opacity, 600ms
 *   plate     duotone media plates: up 24px with opacity, 700ms
 *   sequence  cards and captions in reading order: up 16px with opacity,
 *             500ms, staggered by data-reveal-index (70ms a step, capped at
 *             240ms) or delayed by data-reveal-delay (ms)
 *
 * CSS keeps every element visible by default. Only elements still below the
 * viewport when this runs are prepared hidden (a paused Web Animation with
 * fill: backwards), each observed on its own with threshold 0 and a positive
 * bottom rootMargin, played once, unobserved immediately and never reset.
 * Reduced motion, a hidden tab or a missing IntersectionObserver leave
 * everything in its final state. The returned cleanup cancels only the
 * animations created here and disconnects the observer.
 *
 * A jump (a fast fling, an anchor link, a programmatic scroll, a viewport
 * resize) can carry an element past the observer without it ever being
 * reported. A sweep on scroll and resize catches those: anything still
 * waiting whose top is already inside or above the viewport is settled in
 * its final state at once, so no visited content is ever left hidden.
 */

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const TYPES: Record<string, { transform: string; duration: number }> = {
  rise: { transform: "translateY(20px)", duration: 600 },
  plate: { transform: "translateY(24px)", duration: 700 },
  sequence: { transform: "translateY(16px)", duration: 500 },
};

function delayOf(element: HTMLElement) {
  const explicit = Number(element.dataset.revealDelay);
  if (Number.isFinite(explicit) && explicit > 0) return Math.min(explicit, 240);
  const index = Number(element.dataset.revealIndex);
  if (Number.isFinite(index) && index > 0) return Math.min(index * 70, 240);
  return 0;
}

export function installReferenceReveals(root: ParentNode = document) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const animations = new Map<HTMLElement, Animation>();
  let active = true;
  const elements = [...root.querySelectorAll<HTMLElement>("[data-reveal]")];

  const pending = new Set<HTMLElement>();
  const finish = (element: HTMLElement) => {
    element.dataset.revealPlayed = "true";
    pending.delete(element);
    observer?.unobserve(element);
    animations.get(element)?.cancel();
    animations.delete(element);
  };

  const observer =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver(
          (entries) => {
            if (!active) return;
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const element = entry.target as HTMLElement;
              if (!pending.has(element)) continue;
              observer?.unobserve(element);
              pending.delete(element);
              element.dataset.revealPlayed = "true";
              if (reduced.matches || document.visibilityState === "hidden" || entry.boundingClientRect.bottom <= 0)
                finish(element);
              else animations.get(element)?.play();
            }
          },
          { threshold: 0, rootMargin: "0px 0px 96px 0px" },
        )
      : undefined;

  // the safety net for anything the observer was carried past
  let sweepFrame = 0;
  const sweep = () => {
    sweepFrame = 0;
    if (!active || !pending.size) return;
    for (const element of [...pending]) {
      if (element.getBoundingClientRect().top < innerHeight) finish(element);
    }
  };
  const requestSweep = () => {
    if (!sweepFrame && pending.size) sweepFrame = requestAnimationFrame(sweep);
  };
  addEventListener("scroll", requestSweep, { passive: true });
  addEventListener("resize", requestSweep);

  const stop = () => {
    observer?.disconnect();
    elements.forEach(finish);
  };
  const onPreference = () => {
    if (reduced.matches) stop();
  };
  reduced.addEventListener("change", onPreference);

  for (const element of elements) {
    if (element.dataset.revealPlayed === "true") continue;
    const rect = element.getBoundingClientRect();
    // Never hide content that is already visible after first paint or a restored scroll.
    if (
      reduced.matches ||
      !observer ||
      typeof element.animate !== "function" ||
      rect.top < innerHeight ||
      document.visibilityState === "hidden"
    ) {
      finish(element);
      continue;
    }
    const type = TYPES[element.dataset.reveal ?? ""] ?? TYPES.rise;
    const animation = element.animate(
      [
        { opacity: 0, transform: type.transform },
        { opacity: 1, transform: "none" },
      ],
      { duration: type.duration, delay: delayOf(element), easing: EASE, fill: "backwards" },
    );
    animation.pause();
    animation.onfinish = () => finish(element);
    animations.set(element, animation);
    pending.add(element);
    observer.observe(element);
  }

  return () => {
    active = false;
    cancelAnimationFrame(sweepFrame);
    removeEventListener("scroll", requestSweep);
    removeEventListener("resize", requestSweep);
    observer?.disconnect();
    for (const animation of animations.values()) {
      animation.onfinish = null;
      animation.cancel();
    }
    animations.clear();
    pending.clear();
    reduced.removeEventListener("change", onPreference);
  };
}
