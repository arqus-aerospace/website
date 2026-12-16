"use client";

// The shield from the old site's scroll story, as a quiet backdrop: the
// theatre goes straight out to the far view, where 50 satellites on highly
// elliptical orbits launch one by one, once; the complete fleet then stays.
// No light bars, no threat cards, no readout.

import { useRef } from "react";
import { OrbitTheatre } from "@/components/ui/orbit-theatre";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function ShieldBackdrop({ className = "" }: { className?: string }) {
  const drive = useRef<{ zoom: number; shield: number; year?: number; count?: number }>({ zoom: 1, shield: 1 });
  return (
    <div className={`mr-fill mr-shield ${className}`}>
      <OrbitTheatre className="absolute inset-0" textureBase={`${BASE}/assets/earth`} stage={-1} drive={drive} ambient />
    </div>
  );
}
