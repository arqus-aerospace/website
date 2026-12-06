"use client";

import { useEffect } from "react";

// Slow rise-in for [data-reveal] blocks as they enter the viewport, and the
// hero film held still for people who ask for reduced motion.
export default function LaunchMotion() {
  useEffect(() => {
    const root = document.querySelector(".lp");
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const film = root.querySelector<HTMLVideoElement>(".lp-hero__film");
    if (reduce && film) {
      film.removeAttribute("autoplay");
      film.pause();
    }
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    root.classList.add("lp--motion");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
