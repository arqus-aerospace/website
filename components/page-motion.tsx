"use client";

import { useEffect } from "react";
import { installReferenceReveals } from "@/lib/reveal";

/**
 * Mounted once per page, after its sections: wires the scroll reveals
 * (lib/reveal.ts). The duotone itself lives with the pictures: the orbit
 * theatre maps its frame in its grading shader, news pictures go through
 * components/duotone-image.tsx.
 */
export default function PageMotion() {
  useEffect(() => installReferenceReveals(document), []);
  return null;
}
