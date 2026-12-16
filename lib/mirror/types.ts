// The page model, taken from how anduril.com is built: every page is an
// ordered list of "slices" (typed content blocks), each with its own
// background colour, and the renderer simply walks the list. Nav, footer and
// newsroom are site-wide settings, not page content. Keeping the same shape
// means a CMS (Sanity, like theirs, or anything else) can drop in later
// without touching the components.

export type Tone = "black" | "bone" | "sand" | "gray";

export type Link = { text: string; href: string; external?: boolean };

/** "Sentinel / [SDA]": the label-with-bracketed-code they put on every product. */
export type Decal = { label: string; code: string };

/** "shield" is the live 3D constellation; it needs no src. */
export type Media = { src?: string; kind?: "image" | "video" | "shield" | "hero"; alt?: string; poster?: string; /** a VP9 version of a video, offered after the mp4 */ webm?: string };

export type SketchId = "redundant" | "denial" | "spoofing" | "sensing" | "eavesdrop" | "beams" | "gnss";

export type Slice =
  // home
  | { type: "homeHero"; media: Media; title: string; lede?: string; cta?: Link; film?: { src: string; poster: string; label: string } }
  | { type: "featuredAnnouncement"; eyebrow: string; title: string; tagline: string; media: Media; cta: Link }
  | {
      type: "featuredProducts";
      cards: { title: string; tagline: string; href: string; media: Media; layout?: "tall" | "wide" }[];
    }
  | { type: "arsenalList"; tone: Tone; title: string; items: { title: string; subtitle: string; href: string }[] }
  | { type: "newsFeatured"; title: string; cta: Link; count: number }
  | {
      type: "mediaLinks";
      cards: { label: string; title: string; tone: Tone; cta: Link; media?: Media }[];
    }
  // shared building blocks
  | { type: "spacer"; tone: Tone; size: "base" | "lg" | "xl" | "xxl" }
  | { type: "statement"; tone: Tone; lines: string[] }
  | { type: "headline"; tone: Tone; eyebrow: string; text: string; cta?: Link }
  | {
      type: "qualities";
      tone: Tone;
      card: Tone;
      title: string;
      items: { title: string; text: string }[];
    }
  | { type: "accordion"; tone: Tone; title: string; items: { title: string; text: string }[] }
  | {
      type: "tabbedAccordion";
      tone: Tone;
      title: string;
      tabs: { title: string; items: { title: string; text: string }[] }[];
    }
  | { type: "twoColumn"; tone: Tone; left: string; right: string[] }
  // product
  | { type: "productHeader"; title: string; decal: Decal; summary?: string; media: Media }
  | {
      type: "variations";
      tone: Tone;
      title: string;
      variants: { title: string; text?: string; specs: { label: string; value: string }[] }[];
    }
  | { type: "related"; tone: Tone; title: string; hrefs: string[] }
  // capability (a domain's overview: one row per product)
  | { type: "capabilityHeader"; eyebrow: string; title: string; summary: string; media?: Media }
  | {
      type: "capabilityRow";
      tone: Tone;
      title: string;
      decal: Decal;
      text: string;
      href: string;
      media: Media;
      align: "left" | "right";
    }
  // company
  | { type: "pageHero"; tone: Tone; eyebrow: string; title: string }
  | { type: "careerHero"; eyebrow: string; title: string; media: Media; cta: Link }
  | { type: "roles"; tone: Tone; title: string }
  | { type: "locations"; tone: Tone; title: string; places: { city: string; country: string; note: string }[] }
  | { type: "newsroomHeader"; eyebrow: string; title: string }
  | { type: "newsList"; title: string }
  | { type: "contactForm"; tone: Tone; id?: string; eyebrow: string; title: string; text: string; cta: Link }
  // backers and investors: the logo wall
  | { type: "backers"; tone: Tone; eyebrow: string; title: string; text?: string }
  // merch
  | {
      type: "merch";
      tone: Tone;
      note: string;
      cta: Link;
      items: { title: string; kind: string; tone: Tone; media?: Media }[];
    }
  // capabilities, each with a small animated line sketch
  | { type: "sketches"; tone: Tone; eyebrow: string; title: string; items: { title: string; sub: string; text: string; sketch: SketchId }[] }
  // the interactive phased-array explainer
  | { type: "phasedArray"; tone: Tone; eyebrow: string; title: string; facts: { title: string; text: string }[] }
  // product stills: one large, the rest in a grid, each with a caption
  | { type: "screens"; tone: Tone; eyebrow: string; title: string; items: { src: string; alt: string; title: string; text: string }[] }
  // temporary: review stills from the Blender film
  | {
      type: "gallery";
      tone: Tone;
      note?: string;
      groups: { title: string; ratio: "16/9" | "9/16"; items: { src: string; time: string; caption: string }[] }[];
    }
  // a long-form essay: its own hero, then a stream of blocks
  | { type: "essay"; hero: EssayHero; blocks: EssayBlock[] };

export type EssayHero = { kicker: string; title: string; dek: string; meta: string; img: string; credit: string; pos?: string };
export type ChartId = "launches" | "active" | "states" | "cost";
/** Paragraph text may carry [n] source markers and *emphasis*. */
export type EssayBlock =
  | { k: "lead"; text: string }
  | { k: "p"; text: string }
  | { k: "h"; text: string }
  | { k: "chapter"; id: string; num: string; kicker: string; title: string; img: string; credit: string; pos?: string }
  | { k: "figure"; src: string; alt: string; caption: string; credit: string; size: "full" | "wide" | "inset"; pos?: string }
  | { k: "pair"; items: { src: string; alt: string; caption: string; credit: string }[] }
  | { k: "quote"; text: string; who: string; src?: number }
  | { k: "stats"; items: { value: string; label: string; src?: number }[] }
  | { k: "chart"; id: ChartId; title: string; note?: string; src: number[] }
  | { k: "timeline"; title: string; items: { date: string; domain: string; text: string }[] }
  | { k: "point"; text: string }
  | { k: "creed"; title: string; items: { title: string; text: string }[] }
  | { k: "signature"; names: string[]; role: string; place: string }
  | { k: "contents" }
  | { k: "sources"; items: { text: string; url: string }[] };

export type Page = {
  path: string; // "" is home
  title: string;
  description: string;
  category: "home" | "product" | "capability" | "company";
  /** Nav colour over the first slice: light text on dark media, or dark on light. */
  nav: "light" | "dark";
  slices: Slice[];
};

/** One column of the mega menu: a domain, with its capabilities and their products. */
export type MenuSection = {
  title: string;
  description: string;
  groups: { title: string; href: string; products: { title: string; href: string; decal: string }[] }[];
};
