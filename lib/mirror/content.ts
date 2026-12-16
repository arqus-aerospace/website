// The prototype's content: Arqus copy poured into anduril.com's structure.
// Where the copy is ours (the slogan, the thesis, the fleet, the news, the
// roles) it is reused; everything else, and every spec value, is a
// placeholder and is marked as one.
//
// The menu runs see → decide → act, since Arqus is space-only and Anduril's
// split by domain (land, sea, air) does not apply:
//   Orbital Defense  See: Array, Arqus Fleet · Act: Laser, Pulse   (≈ their domains)
//   SPAC2          the C2 software                          (≈ their Lattice)
//   Careers          a plain link
//   Company          Mission, Newsroom, Armory (merch), Thesis
// Laser and EW are shown as their own systems; if they turn out to be payloads
// on the fleet's satellites, they move into the fleet's "variations" slice instead.

import { THESIS, THESIS_HERO } from "./thesis";
import type { Media, MenuSection, Page, Slice } from "./types";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const ROOT = "/mirror";
/** A prototype route. */
export const r = (p = "") => `${ROOT}${p ? "/" + p : ""}`;
/** A file in /public. */
export const a = (p: string) => `${BASE}${p}`;

const PH = "Placeholder."; // prefix for copy nobody has signed off yet

// Public-domain NASA imagery (sources in public/assets/mirror/CREDITS.txt).
// Stand-ins until we have our own photography: none of it shows Arqus hardware.
const M = (f: string) => a(`/assets/mirror/${f}`);
const img = {
  shield: { kind: "shield" as const },
  /** The Earth-limb still, in one of the prototype hero visuals (components/mirror/hero-visuals.tsx) */
  hero: { kind: "hero" as const },
  /** ISS 4K: the day side rolling past, 18 s loop */
  orbit: { kind: "video" as const, src: M("orbit.mp4"), poster: M("orbit-poster.jpg") },
  /** ISS 4K: city lights, then the sun comes up over the limb */
  sunrise: { kind: "video" as const, src: M("sunrise.mp4"), poster: M("sunrise-poster.jpg") },
  europe: { src: M("europe-night.jpg"), alt: "Italy and the Mediterranean at night, seen from orbit" },
  med: { src: M("med-night.jpg"), alt: "City lights along the Mediterranean at night, seen from orbit" },
  smallsat: { src: M("smallsat-deploy.jpg"), alt: "A small satellite drifting above the Earth's limb" },
  arrayLimb: { src: M("array-limb.jpg"), alt: "A solar array over the Earth's limb and airglow" },
  laser: { src: M("laser-moon.jpg"), alt: "A green ranging laser fired into the night sky" },
  beams: { src: M("laser-beams.jpg"), alt: "Laser beams crossing a night sky" },
  dish: { src: M("dish-night.jpg"), alt: "A large dish antenna under the night sky" },
  dishes: { src: M("dishes-madrid.jpg"), alt: "A field of dish antennas at night" },
  sunriseLimb: { src: M("sunrise-limb.jpg"), alt: "Sunrise along the Earth's limb, seen from orbit" },
  aurora: { src: M("aurora.jpg"), alt: "The aurora over the night side of the Earth, seen from orbit" },
  /** Our own: the EW phased array on the bench, a slow push (slowed and looped) */
  ewArray: { kind: "video" as const, src: M("ew-array.mp4"), poster: M("ew-array-poster.jpg") },
  /** …and the same shot, jammed: clean, then tearing, then lost */
  ewJammed: { kind: "video" as const, src: M("ew-array-jammed.mp4"), poster: M("ew-array-poster.jpg") },
  ewStill: { src: M("ew-array.jpg"), alt: "The Arqus EW phased array: a four-by-four grid of radiating elements" },
  /** Our own: Mission Control (SPAC2) media, 16 Dec 2026 (SharePoint: Product images & videos/Mission Control UI - Dec 2026/Website media) */
  /** Hero film v2: screen recordings of the console, cut together */
  c2Hero: { kind: "video" as const, src: M("spac2/mission-control-hero-v2-1080p.mp4"), webm: M("spac2/mission-control-hero-v2-1080p.webm"), poster: M("spac2/mission-control-hero-v2-poster.jpg") },
  c2Feeds: { src: M("spac2/mission-control-09-dual-isr-feeds.jpg"), alt: "Arqus Mission Control on two screens: an imaging pass over North America, and the live public feeds" },
  c2Response: { src: M("spac2/mission-control-08-response-approved.jpg"), alt: "Arqus Mission Control: a response plan approved, in a simulated exercise" },
};
const C2 = (f: string) => M(`spac2/mission-control-${f}.jpg`);

// ── site settings: the mega menu, the footer ────────────────────────────────

export const MENU: MenuSection[] = [
  {
    title: "Orbital Defense",
    description: `${PH} One system to see what moves in orbit and to answer it: the Arqus Fleet keeps watch, the effectors act.`,
    groups: [
      {
        title: "See",
        href: r("orbital-defense"),
        products: [
          { title: "Arqus Fleet", href: r("array"), decal: "Constellation" },
          { title: "Satellite Platform", href: r("fleet"), decal: "Spacecraft" },
        ],
      },
      {
        title: "Act",
        href: r("orbital-defense"),
        products: [
          { title: "Laser", href: r("laser"), decal: "Directed energy" },
          { title: "Electronic Warfare", href: r("ew"), decal: "Hosted payload" },
        ],
      },
    ],
  },
  {
    title: "SPAC2",
    description: `${PH} The command and control software that ties the Arqus Fleet, the Satellite Platform and the effectors into one picture and one decision.`,
    groups: [
      {
        title: "Software",
        href: r("spac2"),
        products: [
          { title: "SPAC2", href: r("spac2"), decal: "Command & control" },
          { title: "Request a briefing", href: r("spac2") + "#briefing", decal: "For agencies & primes" },
        ],
      },
    ],
  },
];

/** Top-level links with no menu behind them. */
export const NAV_LINKS = [
  { text: "Careers", href: r("careers") },
  // temporary: the Blender review stills; remove with the renders page
  { text: "Renders", href: r("renders") },
];

export const COMPANY_LINKS = [
  { text: "Mission", href: r("mission") },
  { text: "Newsroom", href: r("news") },
  { text: "Armory", href: r("armory") },
  { text: "Thesis", href: r("thesis") },
];

export const FOOTER = {
  columns: [
    { title: "Company", links: COMPANY_LINKS },
    {
      title: "Work with us",
      links: [
        { text: "Careers", href: r("careers") },
        { text: "Open roles", href: r("careers") + "#roles" },
        { text: "Contact", href: "mailto:contact@arqusaerospace.com" },
      ],
    },
    {
      title: "Systems",
      links: [
        { text: "Orbital Defense", href: r("orbital-defense") },
        { text: "Arqus Fleet", href: r("array") },
        { text: "Satellite Platform", href: r("fleet") },
        { text: "Laser", href: r("laser") },
        { text: "Electronic Warfare", href: r("ew") },
        { text: "SPAC2", href: r("spac2") },
      ],
    },
  ],
  smallPrint: [
    { text: "Imprint", href: a("/imprint") },
    { text: "Privacy", href: a("/imprint") },
  ],
  copyright: "© 2026 Arqus GmbH · Munich",
  email: "contact@arqusaerospace.com",
};

// ── pages ───────────────────────────────────────────────────────────────────

/** The logo wall of investors, programmes and partners, on home and Mission. */
const BACKERS_SLICE: Slice = {
  type: "backers",
  tone: "black",
  eyebrow: "Backed by",
  title: "Investors & partners",
  text: "The investors, programmes and institutions behind Arqus.",
};

const home: Page = {
  path: "",
  title: "Arqus Aerospace",
  description: "A guardian fleet in orbit.",
  category: "home",
  nav: "light",
  slices: [
    {
      type: "homeHero",
      media: img.hero,
      title: "Building the space arsenal.",
      lede: "Arqus watches what moves in space, so Europe can act early and calmly.",
      film: { src: a("/assets/film/film.mp4"), poster: a("/assets/film/poster.jpg"), label: "Watch the film" },
    },
    {
      type: "featuredAnnouncement",
      eyebrow: "Introducing",
      title: "Satellite Platform",
      tagline: "Hold station. See first.",
      media: img.orbit,
      cta: { text: "Discover the platform", href: r("fleet") },
    },
    {
      type: "featuredProducts",
      cards: [
        { title: "Arqus Fleet", tagline: "A guardian over every orbit", href: r("array"), media: img.europe, layout: "tall" },
        { title: "Laser", tagline: "Answer at the speed of light", href: r("laser"), media: img.beams },
        { title: "Electronic Warfare", tagline: "Own the spectrum", href: r("ew"), media: img.ewStill },
        { title: "SPAC2", tagline: "One picture. One decision.", href: r("spac2"), media: img.c2Feeds, layout: "wide" },
      ],
    },
    { type: "spacer", tone: "black", size: "xl" },
    {
      type: "arsenalList",
      tone: "gray",
      title: "Explore",
      items: [
        { title: "Orbital Defense", subtitle: "See, decide, act: the whole system", href: r("orbital-defense") },
        { title: "Thesis", subtitle: "Why the high ground is moving to orbit", href: r("thesis") },
        { title: "Study", subtitle: "Orbital regimes, from LEO to the geostationary belt", href: a("/study") },
      ],
    },
    BACKERS_SLICE,
    { type: "newsFeatured", title: "News & Insights", cta: { text: "All articles", href: r("news") }, count: 3 },
    {
      type: "mediaLinks",
      cards: [
        { label: "PT — 01 / 02", title: "The high ground\nis moving", tone: "sand", cta: { text: "Read the thesis", href: r("thesis") } },
        { label: "PT — 02 / 02", title: "Building the\nspace arsenal", tone: "gray", cta: { text: "Our mission", href: r("mission") } },
      ],
    },
  ],
};

// the overview: like Anduril's "Air Defense", one row per system
const orbitalDefense: Page = {
  path: "orbital-defense",
  title: "Orbital Defense",
  description: "See what moves in orbit, decide early, and answer it.",
  category: "capability",
  nav: "light",
  slices: [
    {
      type: "capabilityHeader",
      eyebrow: "See · Decide · Act",
      title: "Orbital Defense",
      summary:
        "Space is no longer a safe haven. Satellites now shadow, stalk and grapple one another in orbit. Arqus gives Europe the eyes to see it first, and the means to answer.",
      media: img.shield,
    },
    { type: "spacer", tone: "black", size: "xl" },
    {
      type: "capabilityRow",
      tone: "black",
      title: "Arqus Fleet",
      decal: { label: "See · Constellation", code: "SDA" },
      text: `${PH} The fleet across every orbit that matters to Europe, so nothing moves unseen.`,
      href: r("array"),
      media: img.europe,
      align: "left",
    },
    { type: "spacer", tone: "black", size: "xl" },
    {
      type: "capabilityRow",
      tone: "black",
      title: "Satellite Platform",
      decal: { label: "See · Spacecraft", code: "SDA" },
      text: `${PH} Holds station beside what it watches and tells you before it matters.`,
      href: r("fleet"),
      media: img.arrayLimb,
      align: "right",
    },
    { type: "spacer", tone: "black", size: "xl" },
    {
      type: "capabilityRow",
      tone: "black",
      title: "SPAC2",
      decal: { label: "Decide · Command & control", code: "C2" },
      text: `${PH} Turns what the Arqus Fleet sees into one picture and one decision, early, while it is a calm one.`,
      href: r("spac2"),
      media: img.c2Response,
      align: "left",
    },
    { type: "spacer", tone: "black", size: "xl" },
    {
      type: "capabilityRow",
      tone: "black",
      title: "Laser",
      decal: { label: "Act · Directed energy", code: "DEW" },
      text: `${PH} A reversible, precise answer to a threat in orbit.`,
      href: r("laser"),
      media: img.laser,
      align: "right",
    },
    { type: "spacer", tone: "black", size: "xl" },
    {
      type: "capabilityRow",
      tone: "black",
      title: "Electronic Warfare",
      decal: { label: "Act · Spectrum", code: "EW" },
      text: "A software-defined phased array that links, listens and denies across S to Ka band. No debris.",
      href: r("ew"),
      media: img.ewStill,
      align: "left",
    },
    { type: "spacer", tone: "black", size: "xxl" },
    { type: "statement", tone: "black", lines: ["See it.", "Answer it."] },
    { type: "spacer", tone: "black", size: "xxl" },
  ],
};

const array: Page = {
  path: "array",
  title: "Arqus Fleet",
  description: "A guardian fleet across every orbit that matters to Europe.",
  category: "product",
  nav: "light",
  slices: [
    {
      type: "productHeader",
      title: "Arqus Fleet",
      decal: { label: "Constellation", code: "SDA" },
      summary: `${PH} The fleet's satellites spread across every orbit that matters, so nothing moves unseen.`,
      media: img.shield,
    },
    { type: "spacer", tone: "black", size: "xxl" },
    {
      type: "qualities",
      tone: "black",
      card: "gray",
      title: "Capabilities",
      items: [
        { title: "Coverage", text: `${PH} From LEO to GEO, the regimes Europe depends on.` },
        { title: "Revisit", text: `${PH} Each asset of interest seen again within hours.` },
        { title: "Resilience", text: `${PH} No single satellite the Arqus Fleet depends on.` },
      ],
    },
    { type: "statement", tone: "black", lines: ["Nothing moves", "unseen."] },
    { type: "spacer", tone: "black", size: "xl" },
    { type: "related", tone: "black", title: "Related systems", hrefs: ["fleet", "spac2", "laser", "ew"] },
  ],
};

const fleet: Page = {
  path: "fleet",
  title: "Satellite Platform",
  description: "The spacecraft that holds station beside what it watches.",
  category: "product",
  nav: "light",
  slices: [
    {
      type: "productHeader",
      title: "Satellite Platform",
      decal: { label: "Spacecraft", code: "SDA" },
      summary:
        "Placeholder. Each satellite of the fleet holds station beside what it watches, sees what it does, and tells you before it matters.",
      media: img.smallsat,
    },
    { type: "spacer", tone: "black", size: "xxl" },
    {
      type: "qualities",
      tone: "black",
      card: "bone",
      title: "Fleet build qualities",
      items: [
        { title: "Close and persistent", text: `${PH} Holds station near its target for weeks, not a single fly-by.` },
        { title: "Sees in the dark", text: `${PH} Watches through eclipse, when an adversary is most likely to move.` },
        { title: "Decides at the edge", text: `${PH} Flags behaviour on board, so SPAC2 hears what matters first.` },
        { title: "Built in Europe", text: `${PH} Designed and built in Munich, for European sovereignty in orbit.` },
      ],
    },
    { type: "spacer", tone: "black", size: "lg" },
    { type: "statement", tone: "black", lines: ["Hold station.", "See first."] },
    { type: "spacer", tone: "black", size: "xxl" },
    {
      type: "variations",
      tone: "black",
      title: "Configurations",
      variants: [
        {
          title: "Satellite Platform · LEO",
          text: `${PH} Low Earth orbit.`,
          specs: [
            { label: "Orbit", value: "LEO" },
            { label: "Mission", value: "Inspection, characterisation" },
            { label: "Mass", value: "TBD" },
            { label: "Dimensions", value: "TBD" },
          ],
        },
        {
          title: "Satellite Platform · GEO",
          text: `${PH} The geostationary belt.`,
          specs: [
            { label: "Orbit", value: "GEO" },
            { label: "Mission", value: "Patrol, rendezvous & proximity ops" },
            { label: "Mass", value: "TBD" },
            { label: "Dimensions", value: "TBD" },
          ],
        },
      ],
    },
    { type: "related", tone: "black", title: "Related systems", hrefs: ["array", "spac2", "laser", "ew"] },
  ],
};

/** The two effectors share a template. */
function effector(o: {
  path: string;
  title: string;
  label: string;
  code: string;
  summary: string;
  media: Media;
  qualities: { title: string; text: string }[];
  statement: string[];
  specs: { label: string; value: string }[];
  related: string[];
}): Page {
  return {
    path: o.path,
    title: o.title,
    description: o.summary,
    category: "product",
    nav: "light",
    slices: [
      { type: "productHeader", title: o.title, decal: { label: o.label, code: o.code }, summary: `${PH} ${o.summary}`, media: o.media },
      { type: "spacer", tone: "black", size: "xxl" },
      { type: "qualities", tone: "black", card: "bone", title: `${o.title} build qualities`, items: o.qualities },
      { type: "spacer", tone: "black", size: "lg" },
      { type: "statement", tone: "black", lines: o.statement },
      { type: "spacer", tone: "black", size: "xxl" },
      { type: "variations", tone: "black", title: "Specifications", variants: [{ title: o.title, text: `${PH} Values to follow.`, specs: o.specs }] },
      { type: "related", tone: "black", title: "Related systems", hrefs: o.related },
    ],
  };
}

const laser = effector({
  path: "laser",
  title: "Laser",
  label: "Directed energy",
  code: "DEW",
  summary: "A precise, reversible answer to a threat in orbit, at the speed of light.",
  media: img.laser,
  qualities: [
    { title: "Precise", text: `${PH} Acts on one target, nothing around it.` },
    { title: "Reversible", text: `${PH} Dazzle, not destroy: a measured answer that leaves no debris.` },
    { title: "Instant", text: `${PH} No time of flight; the answer arrives as it is given.` },
    { title: "Cued by SPAC2", text: `${PH} Tasked from the same picture the Arqus Fleet builds.` },
  ],
  statement: ["Answer at the", "speed of light."],
  specs: [
    { label: "Effect", value: "TBD" },
    { label: "Range", value: "TBD" },
    { label: "Platform", value: "TBD" },
    { label: "Mass", value: "TBD" },
  ],
  related: ["ew", "spac2", "array"],
});

// Pulse: the EW payload. A hosted payload: a 4×4 fully digital phased array
// (Ku band on top), the unit on the bench is what flies. Facts from the team;
// the null depth is a stand-in number, marked as one.
const ew: Page = {
  path: "ew",
  title: "Electronic Warfare",
  description: "Electronic warfare payload: a fully software-defined phased array, S to Ka band.",
  category: "product",
  nav: "light",
  slices: [
    {
      type: "productHeader",
      title: "Electronic Warfare",
      decal: { label: "Hosted payload", code: "EW" },
      summary: "A fully software-defined phased array for the spectrum: sixteen digital channels, every one steerable, from S to Ka band. One hosted payload that links, listens and denies.",
      media: img.ewJammed,
    },
    { type: "spacer", tone: "black", size: "xl" },
    { type: "statement", tone: "black", lines: ["Own the", "spectrum."] },
    {
      type: "phasedArray",
      tone: "black",
      eyebrow: "At a glance",
      title: "Sixteen elements, all software",
      facts: [
        { title: "16 digital channels", text: "A 4 × 4 array; every element its own fully digital, fully steerable channel." },
        { title: "S, Ku, K and Ka band", text: "One aperture across the bands that matter in orbit." },
        { title: "Up to 8 beams", text: "Steered at solid-state speed: no gimbal, no moving parts." },
        { title: "5 kg hosted payload", text: "About 50 × 50 × 20 cm. The unit in the film is what flies." },
      ],
    },
    { type: "spacer", tone: "black", size: "lg" },
    {
      type: "variations",
      tone: "black",
      title: "Specifications",
      variants: [
        {
          title: "Electronic Warfare",
          text: "Field tests under way; in-orbit flight planned.",
          specs: [
            { label: "Array", value: "4 × 4, 16 elements" },
            { label: "Channels", value: "Fully digital, every element steerable" },
            { label: "Architecture", value: "Fully software-defined" },
            { label: "Bands", value: "S, Ku, K, Ka" },
            { label: "Simultaneous beams", value: "Up to 8" },
            { label: "Beam steering", value: "Electronic, at solid-state speed" },
            { label: "Null depth", value: "> 40 dB (placeholder)" },
            { label: "Instantaneous bandwidth", value: "Not disclosed" },
            { label: "Power", value: "Not disclosed" },
            { label: "Mass", value: "≈ 5 kg" },
            { label: "Size", value: "≈ 50 × 50 × 20 cm" },
            { label: "Platform", value: "Hosted payload" },
            { label: "Status", value: "Field tests · flight planned" },
          ],
        },
      ],
    },
    { type: "related", tone: "black", title: "Related systems", hrefs: ["laser", "spac2", "array"] },
  ],
};

const spac2: Page = {
  path: "spac2",
  title: "SPAC2",
  description: "Command and control for space: one picture, one decision.",
  category: "product",
  nav: "light",
  slices: [
    { type: "capabilityHeader", eyebrow: "Command & control", title: "SPAC2", summary: `${PH} One picture of everything in orbit that matters, the anomalies already flagged, and the Arqus Fleet and the effectors one command away.`, media: img.c2Hero },
    {
      type: "twoColumn",
      tone: "sand",
      left: "Command & control",
      right: [
        `${PH} SPAC2 fuses what the fleet sees with the public catalogue and partner sensors.`,
        `${PH} Operators see behaviour, not dots: approach, shadowing, manoeuvre, release. And from the same screen, they task the Laser and EW.`,
      ],
    },
    {
      type: "screens",
      tone: "black",
      eyebrow: "Mission Control",
      title: "The software, as it runs",
      items: [
        {
          src: C2("10-missile-warning"),
          alt: "Close-up of the missile warning screen: a launch detected over open ocean, its track and predicted impact",
          title: "Missile warning",
          text: `${PH} Detection, track, impact ellipse, assessment, warning: each step in front of the operator as it happens. Shown: a simulated exercise.`,
        },
        {
          src: C2("07-isr-pass"),
          alt: "The ISR screen: a satellite imaging pass drawn as a swath over North America at night",
          title: "Open-source ISR",
          text: `${PH} Space weather, hot spots from orbit, daily imagery and the next Sentinel or Landsat pass, drawn on the ground. Real, public data.`,
        },
        {
          src: C2("08-response-approved"),
          alt: "The response planning screen: a plan checked, deconflicted and approved with two signatures",
          title: "Response planning",
          text: `${PH} Nominate, check, pair, deconflict, review, and two signatures before anything moves. Shown: a simulated exercise.`,
        },
        {
          src: C2("11-live-feeds"),
          alt: "The live feeds screen: upcoming launches, newly catalogued objects and space news around the globe",
          title: "Live public feeds",
          text: `${PH} Upcoming launches and their pads, newly catalogued objects and the news, as published. Real, public data.`,
        },
        {
          src: C2("12-dual-warning-response"),
          alt: "Two screens: the missile warning on one, the response being planned on the other",
          title: "From warning to response",
          text: `${PH} The warning on one screen, the response being planned on the other. Shown: a simulated exercise.`,
        },
      ],
    },
    {
      type: "qualities",
      tone: "sand",
      card: "bone",
      title: "Features",
      items: [
        { title: "Detect", text: `${PH} Manoeuvres and approaches flagged as they happen.` },
        { title: "Characterise", text: `${PH} What an object is, and what it is doing.` },
        { title: "Decide", text: `${PH} Options in front of an operator early, while they are calm ones.` },
        { title: "Act", text: `${PH} Task the fleet, the Laser and Electronic Warfare from one place.` },
      ],
    },
    { type: "statement", tone: "sand", lines: ["One picture.", "One decision."] },
    {
      type: "contactForm",
      tone: "bone",
      id: "briefing",
      eyebrow: "Talk to us",
      title: "Request a briefing",
      text: `${PH} For agencies and primes who want to see SPAC2 on their own data.`,
      cta: { text: "Get in touch", href: "mailto:contact@arqusaerospace.com?subject=SPAC2%20briefing" },
    },
  ],
};

const armory: Page = {
  path: "armory",
  title: "Armory",
  description: "Arqus gear.",
  category: "company",
  nav: "dark",
  slices: [
    { type: "pageHero", tone: "sand", eyebrow: "Armory", title: "Gear for the guardians." },
    {
      type: "merch",
      tone: "sand",
      note: "Placeholder. The store opens soon; ask us in the meantime.",
      cta: { text: "Ask about gear", href: "mailto:contact@arqusaerospace.com?subject=Armory" },
      items: [
        { title: "Arqus Fleet tee", kind: "T-shirt", tone: "black" },
        { title: "Mission hoodie", kind: "Hoodie", tone: "gray" },
        { title: "Fleet patch", kind: "Patch", tone: "bone" },
        { title: "Watch cap", kind: "Beanie", tone: "black" },
        { title: "Orbit mug", kind: "Mug", tone: "bone" },
        { title: "Mission poster", kind: "Print", tone: "gray" },
      ],
    },
  ],
};

const mission: Page = {
  path: "mission",
  title: "Mission",
  description: "Building the space arsenal.",
  category: "company",
  nav: "dark",
  slices: [
    { type: "pageHero", tone: "sand", eyebrow: "Mission", title: "Building the space arsenal." },
    {
      type: "headline",
      tone: "sand",
      eyebrow: "Why",
      text:
        "Two hundred years ago, whoever controlled the seas controlled trade, power, and the future. Fifty years ago, the same was true of airspace. Today, that high ground is moving to orbit.",
    },
    { type: "spacer", tone: "sand", size: "xxl" },
    { type: "statement", tone: "sand", lines: ["A guardian fleet", "in orbit"] },
    { type: "spacer", tone: "sand", size: "xxl" },
    BACKERS_SLICE,
    {
      type: "mediaLinks",
      cards: [
        { label: "PT — 01 / 02", title: "The high ground\nis moving", tone: "sand", cta: { text: "Read the thesis", href: r("thesis") } },
        { label: "PT — 02 / 02", title: "Orbits,\nexplained", tone: "gray", cta: { text: "Open the study", href: a("/study") } },
      ],
    },
  ],
};

const careers: Page = {
  path: "careers",
  title: "Careers",
  description: "Join the guardian fleet.",
  category: "company",
  nav: "light",
  slices: [
    { type: "careerHero", eyebrow: "Careers", title: "Join the guardian fleet", media: img.sunrise, cta: { text: "Explore open roles", href: "#roles" } },
    { type: "headline", tone: "black", eyebrow: "Who we are", text: "This is demanding work, on problems nobody has solved, at a pace that leaves little slack. It is not for everyone, and that is fine. But if you want to give Europe the means to defend what it depends on in orbit, if you are proud to serve the people who protect it, and if you would rather build hardware than slides, in the lab, the cleanroom or the field, then we want to hear from you.", cta: { text: "Explore open roles", href: "#roles" } },
    {
      type: "qualities",
      tone: "bone",
      card: "sand",
      title: "How we work",
      items: [
        { title: "Ownership", text: `${PH} You own what you build, from the first sketch to orbit.` },
        { title: "Speed", text: `${PH} Hardware in months, not years.` },
        { title: "Mission", text: `${PH} Everything we make serves European sovereignty in space.` },
      ],
    },
    { type: "spacer", tone: "bone", size: "xxl" },
    { type: "statement", tone: "bone", lines: ["Built for", "the high ground"] },
    { type: "spacer", tone: "bone", size: "xxl" },
    { type: "roles", tone: "bone", title: "Open roles" },
    {
      type: "tabbedAccordion",
      tone: "bone",
      title: "Benefits",
      tabs: [
        {
          title: "Germany",
          items: [
            { title: "Equity", text: `${PH} Everyone owns a part of what we build.` },
            { title: "Learning", text: `${PH} A yearly budget for courses, conferences and certifications.` },
          ],
        },
        {
          title: "Netherlands",
          items: [{ title: "Equity", text: `${PH} Everyone owns a part of what we build.` }],
        },
      ],
    },
    {
      type: "locations",
      tone: "black",
      title: "Arqus around Europe",
      places: [
        { city: "Munich", country: "Germany", note: "Headquarters" },
        { city: "Netherlands", country: "Netherlands", note: "Placeholder" },
      ],
    },
  ],
};

const news: Page = {
  path: "news",
  title: "Newsroom",
  description: "News and insights from Arqus Aerospace.",
  category: "company",
  nav: "dark",
  slices: [
    { type: "newsroomHeader", eyebrow: "Newsroom", title: "News & Insights" },
    { type: "newsList", title: "All articles" },
  ],
};

// temporary: review stills of the Blender version of the opening chase
const shot = (tag: string, t: number, caption: string) => ({
  src: a(`/assets/renders/${tag}_${t.toFixed(2).padStart(5, "0")}.jpg`),
  time: `${t.toFixed(1)} s`,
  caption,
});
const thesis: Page = {
  path: "thesis",
  title: "The high ground is moving",
  description: "Why space is the new warfighting domain, and why its prime is still undecided.",
  category: "company",
  nav: "light",
  slices: [{ type: "essay", hero: THESIS_HERO, blocks: THESIS }],
};

const renders: Page = {
  path: "renders",
  title: "Renders",
  description: "Review stills of the Blender chase film.",
  category: "company",
  nav: "dark",
  slices: [
    { type: "pageHero", tone: "bone", eyebrow: "Temporary · Blender review", title: "The chase, in stills." },
    {
      type: "gallery",
      tone: "bone",
      note: "Look test v2 (top): Cycles stills of blender/arqus-chase/arqus_lookdev.py, after the Apollo-undocking reference. Ground: Sentinel-2 cloudless 2016 by EOX (contains modified Copernicus Sentinel data 2016) and NASA Blue Marble; stars: NASA SVS. The first EEVEE pass is kept below for comparison. Click a still for full size.",
      groups: [
        {
          title: "Film v5 · final render, 1080p",
          ratio: "16/9",
          items: [
            {
              src: a("/assets/renders/v5_film_1080p.mp4"),
              time: "36 s · 1080p · 24 fps",
              caption: "The full-quality render of the v4 move with the new models: ARQUS 0 (an original design, scaled up 2.3×) and a generic imaging satellite as the target (1.6×), both sharp. Cycles, 64 samples, denoised. Built by blender/arqus-chase/render_film.sh; until it has finished, this player stays empty. Internal only.",
            },
          ],
        },
        {
          title: "Draft v4 · new hand-off from the chase to the constellation",
          ratio: "16/9",
          items: [
            {
              src: a("/assets/renders/v4_film_tiny.mp4"),
              time: "36 s · 108p · 20 fps",
              caption: "The whole film as a tiny draft, to judge the move only. After the chase the camera cranes round behind the pair, rides along the track with the limb ahead, then climbs away in one steady pull; the craft shrink into ARQUS 0, its orbit draws once the globe is in view, then the launches. Our craft is blurred. Internal only.",
            },
          ],
        },
        {
          title: "Look test v3 · high-fidelity model, space look",
          ratio: "16/9",
          items: [
            { src: a("/assets/renders/v3_film_tiny.mp4"), time: "34 s · 108p · 20 fps", caption: "The whole film as a tiny draft (192 × 108, shown enlarged), to judge timing only: the chase over the Alps with our craft blurred out and the target sharp, the laser, the EW, the rise off the Earth, the far view. At this size the constellation’s rings and labels are below a pixel. Internal only." },
            { src: a("/assets/renders/v3_hero.jpg"), time: "3.6 s", caption: "The laser moment with a detailed stand-in model (NASA’s Aquarius/SAC-D, from NASA 3D Resources, re-surfaced: crinkled gold and silver foil, kapton, anodised metal, glassy cells) carrying our turret and Pulse panel. Filmic, sun at 100, two glares, lens dispersion, a blue/orange grade. A stand-in for the look only: not Arqus hardware." },
          ],
        },
        {
          title: "Look test v2 · nadir, true scale, Cycles",
          ratio: "16/9",
          items: [
            { src: a("/assets/renders/v2_approach.jpg"), time: "1.5 s", caption: "Straight down from 64 m: ARQUS 0 closes on the target over the Valais Alps, 700 km below." },
            { src: a("/assets/renders/v2_laser.jpg"), time: "3.6 s", caption: "The laser dazzles the target’s optics: a dead-horizontal beam, as in the Apollo reference." },
            { src: a("/assets/renders/v2_ew.jpg"), time: "5.6 s", caption: "EW: the nose array lit, faint wavefronts, the target’s beacon dying." },
            { src: a("/assets/renders/v2_rise.jpg"), time: "9.0 s", caption: "The rise: 1,600 km up, still looking straight down; the Alps and the Po valley." },
            { src: a("/assets/renders/v2_globe.jpg"), time: "11.0 s", caption: "14,500 km up: the Earth becomes a globe; ARQUS 0’s ring draws round." },
            { src: a("/assets/renders/v2_fleet.jpg"), time: "33.0 s", caption: "The full fleet over the real Earth." },
          ],
        },
        {
          title: "First pass · Desktop · 16:9",
          ratio: "16/9",
          items: [
            shot("desktop", 1.5, "ARQUS 0 closes on the target above the Earth’s limb; the target is flagged UNIDENTIFIED."),
            shot("desktop", 3.5, "The turret has slewed on: the laser dazzles the target’s optics."),
            shot("desktop", 5.5, "The EW array jams it: wavefronts roll toward the target, its beacon dies."),
            shot("desktop", 7, "ARQUS 0 is named; the pull-back is about to start."),
            shot("desktop", 9, "Mid pull-back: the craft are gone, ARQUS 0 is a point, the Earth swings into view."),
            shot("desktop", 12, "The far view: ARQUS 0’s ring is closed, the first launches climb from the ground."),
            shot("desktop", 20, "The rollout, halfway: one launch after another, each drawing its ring."),
            shot("desktop", 33, "The full fleet: 50 satellites on highly elliptical orbits."),
          ],
        },
        {
          title: "First pass · Phone · 9:16",
          ratio: "9/16",
          items: [
            shot("phone", 3.5, "Laser, seen from behind along the track."),
            shot("phone", 5.5, "EW."),
            shot("phone", 33, "The full fleet."),
          ],
        },
      ],
    },
  ],
};

export const PAGES: Page[] = [home, orbitalDefense, array, fleet, laser, ew, spac2, armory, mission, careers, news, thesis, renders];
export const pageAt = (path: string) => PAGES.find((p) => p.path === path);
