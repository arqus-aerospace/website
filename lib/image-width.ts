import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The pixel width of a PNG or JPEG under public/, read from its header at
 * build time, or 0 when it cannot be read. Lets a small picture be shown at
 * its own size instead of being blown up to fill a frame.
 */
export function imageWidth(sitePath: string): number {
  try {
    const b = readFileSync(join(process.cwd(), "public", sitePath));
    // PNG: the IHDR width, big-endian, at byte 16
    if (b[0] === 0x89 && b[1] === 0x50) return b.readUInt32BE(16);
    // JPEG: walk the segments to the first start-of-frame
    if (b[0] === 0xff && b[1] === 0xd8) {
      let i = 2;
      while (i + 9 < b.length) {
        if (b[i] !== 0xff) return 0;
        const marker = b[i + 1];
        const len = b.readUInt16BE(i + 2);
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc)
          return b.readUInt16BE(i + 7);
        i += 2 + len;
      }
    }
  } catch {
    // unreadable: treat as unknown
  }
  return 0;
}
