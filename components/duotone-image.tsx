"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Shadows to cobalt #2B3FD6, highlights to orange #F59A3C (the brand image duotone). */
const LOW = [43, 63, 214];
const HIGH = [245, 154, 60];
const MAX_SIDE = 900;

/** Mapped pictures by source, shared by both rows of the news lane. */
const done = new Map<string, string>();

function mapToDuotone(img: HTMLImageElement): string | null {
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;
  for (let i = 0; i < px.length; i += 4) {
    const l = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;
    px[i] = LOW[0] + (HIGH[0] - LOW[0]) * l;
    px[i + 1] = LOW[1] + (HIGH[1] - LOW[1]) * l;
    px[i + 2] = LOW[2] + (HIGH[2] - LOW[2]) * l;
  }
  ctx.putImageData(data, 0, 0);
  return canvas.toDataURL("image/webp", 0.86);
}

/**
 * A picture shown in the brand duotone. It loads as itself (greyed by CSS
 * until mapped), then, once loaded, is redrawn through the cobalt-to-orange
 * gradient map on a canvas. Without canvas support it stays grey.
 */
export default function DuotoneImage({ src, alt = "" }: { src: string; alt?: string }) {
  const [mapped, setMapped] = useState<string | null>(() => done.get(src) ?? null);
  const ref = useRef<HTMLImageElement | null>(null);

  const map = useCallback(() => {
    const img = ref.current;
    if (mapped || !img || !img.complete || !img.naturalWidth) return;
    try {
      const url = done.get(src) ?? mapToDuotone(img);
      if (url) {
        done.set(src, url);
        setMapped(url);
      }
    } catch {
      // tainted or unsupported canvas: keep the grey fallback
    }
  }, [mapped, src]);

  // a picture that finished loading before hydration never fires onLoad here
  useEffect(map, [map]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} src={mapped ?? src} alt={alt} loading="lazy" onLoad={map} data-duotone={mapped ? "" : undefined} />
  );
}
