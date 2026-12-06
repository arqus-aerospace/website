/** Scroll reveals. CSS stays on the painted frame. Opacity changes only while an
 * animation is playing, and a cancelled animation returns to opaque. */
export function installReferenceReveals(root: ParentNode = document) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const animations = new Map<HTMLElement, Animation>();
  let active = true;
  const elements = [...root.querySelectorAll<HTMLElement>("[data-reveal]")];

  const restore = (element: HTMLElement) => {
    element.style.opacity = "";
    element.style.transform = "";
  };

  const finish = (element: HTMLElement) => {
    element.dataset.revealPlayed = "true";
    const animation = animations.get(element);
    if (animation) {
      animation.onfinish = null;
      animation.oncancel = null;
      animation.cancel();
      animations.delete(element);
    }
    restore(element);
  };

  let rootMargin = "0px 0px 12% 0px";
  if (typeof IntersectionObserver === "function") {
    try {
      const probe = new IntersectionObserver(() => {}, { rootMargin });
      probe.disconnect();
    } catch {
      rootMargin = "0px 0px 96px 0px";
    }
  }

  const play = (element: HTMLElement) => {
    if (!active || element.dataset.revealPlayed === "true") return;
    const rect = element.getBoundingClientRect();
    const alreadyInside = rect.top < innerHeight * 0.72 && rect.bottom > 0;
    if (
      reduced.matches ||
      document.visibilityState === "hidden" ||
      !element.animate ||
      rect.bottom <= 0 ||
      alreadyInside
    ) {
      finish(element);
      return;
    }
    element.dataset.revealPlayed = "true";
    const media = element.dataset.reveal === "media";
    const duration = Number(element.dataset.revealDuration || (media ? 700 : 560));
    const delay = Number(element.dataset.revealDelay || 0);
    const animation = element.animate(
      media
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            { opacity: 0, transform: "translateY(12px)" },
            { opacity: 1, transform: "none" },
          ],
      {
        duration: Number.isFinite(duration) ? duration : 560,
        delay: Number.isFinite(delay) ? Math.min(Math.max(delay, 0), 240) : 0,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "backwards",
      },
    );
    const settle = () => {
      animations.delete(element);
      restore(element);
    };
    animation.onfinish = settle;
    animation.oncancel = settle;
    animations.set(element, animation);
  };

  const observer =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver(
          (entries) => {
            if (!active) return;
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const element = entry.target as HTMLElement;
              observer?.unobserve(element);
              play(element);
            }
          },
          { threshold: 0, rootMargin },
        )
      : undefined;

  const stop = () => {
    observer?.disconnect();
    elements.forEach(finish);
  };

  const onPreference = () => {
    if (reduced.matches) stop();
  };
  const onVisibility = () => {
    if (document.visibilityState === "hidden") {
      for (const element of animations.keys()) finish(element);
    }
  };
  reduced.addEventListener("change", onPreference);
  document.addEventListener("visibilitychange", onVisibility);

  for (const element of elements) {
    if (element.dataset.revealPlayed === "true") continue;
    const rect = element.getBoundingClientRect();
    if (
      reduced.matches ||
      !observer ||
      !element.animate ||
      rect.top < innerHeight ||
      rect.bottom <= 0 ||
      rect.left >= innerWidth ||
      rect.right <= 0 ||
      document.visibilityState === "hidden"
    ) {
      finish(element);
      continue;
    }
    observer.observe(element);
  }

  return () => {
    active = false;
    observer?.disconnect();
    for (const animation of animations.values()) {
      animation.onfinish = null;
      animation.oncancel = null;
      animation.cancel();
    }
    animations.clear();
    elements.forEach(restore);
    reduced.removeEventListener("change", onPreference);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
