"use client";

// The hero of both prototypes (/mirror and /mirror/stealth): one still
// (public/assets/hero/earth-limb.jpg) brought to life with img-auto-parallax
// (antfu, MIT).
//
// The parallax reads a depth map made offline by the library's own build
// tool, so no model runs in the browser. To remake it after changing the photo:
//   npx img-auto-parallax-build precompute public/assets/hero/earth-limb.jpg
// (Depth Anything V2 Small, Apache-2.0; only its output, the map, is shipped.)

import { createElement, useEffect, useState } from "react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const IMG = `${BASE}/assets/hero/earth-limb.jpg`;
const DEPTH = `${BASE}/assets/hero/earth-limb.depth.png`;

// ── parallax (img-auto-parallax) ────────────────────────────────────────────

function Parallax({ depth, strength, focus }: { depth: string; strength: number; focus: number }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    import("img-auto-parallax/define").then(() => live && setReady(true));
    return () => {
      live = false;
    };
  }, []);
  if (!ready) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="mr-fill mr-herovis__img" src={IMG} alt="" />;
  }
  return createElement("img-auto-parallax", {
    class: "mr-fill mr-herovis__img",
    src: IMG,
    "src-depth": depth,
    alt: "",
    strength,
    "focus-depth": focus,
    idle: "sway",
    trigger: "hover",
    "trigger-target": "document",
    smoothing: 600,
  });
}

// ── the hero ────────────────────────────────────────────────────────────────

export default function HeroVisuals() {
  return (
    <div className="mr-fill mr-herovis">
      <Parallax depth={DEPTH} strength={0.05} focus={0.5} />
    </div>
  );
}
