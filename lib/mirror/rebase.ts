import { ROOT } from "./content";

/**
 * The prototype's content links to /mirror/…; a restyled copy of the site
 * (/mirror2) reuses the same content, with every such link moved to its own
 * root. Deep-copies plain data; anything that is not a /mirror link is kept.
 */
export function rebase<T>(value: T, root: string): T {
  if (root === ROOT) return value;
  const move = (v: unknown): unknown => {
    if (typeof v === "string") {
      if (v === ROOT || v.startsWith(ROOT + "/") || v.startsWith(ROOT + "#") || v.startsWith(ROOT + "?")) return root + v.slice(ROOT.length);
      return v;
    }
    if (Array.isArray(v)) return v.map(move);
    if (v && typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype) {
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, move(x)]));
    }
    return v;
  };
  return move(value) as T;
}
