"use client";

import { useEffect } from "react";
import { installReferenceReveals } from "@/lib/site/reveal";

export default function SiteMotion() {
  useEffect(() => installReferenceReveals(document), []);
  return null;
}
