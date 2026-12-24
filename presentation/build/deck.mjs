// Lays out ../Arqus-Aerospace.pptx from the recorded clips (../media):
// every slide is one clip of the /full film, edge to edge, over its own first
// frame, with clickable areas over the links the frame shows and the page's
// copy in the speaker notes. finish.ps1 then has PowerPoint itself set each
// clip to play on its own as the slide opens.
//
//   node deck.mjs   (after capture.mjs)

import fs from "node:fs";
import path from "node:path";
import pptxgen from "pptxgenjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const MEDIA = path.resolve(import.meta.dirname, "../media");
const OUT = path.resolve(import.meta.dirname, "../Arqus-Aerospace.pptx");
const SW = 13.333, SH = 7.5;
// the film was shot on a local copy of the site; links go to the live one
const live = (href) => href.replace(/^http:\/\/localhost:\d+/, "https://arqusaerospace.com");

const clips = JSON.parse(fs.readFileSync(path.join(MEDIA, "clips.json"), "utf8"));

// The threat copy, read straight from the site's data so the notes never drift.
const scenesSrc = fs.readFileSync(path.join(ROOT, "lib/orbits/scenes.ts"), "utf8").replace(/\r\n/g, "\n");
const field = (block, key) => block.match(new RegExp(`${key}: "([^"]*)"`))?.[1] ?? "";
const scenes = scenesSrc
  .slice(scenesSrc.indexOf("export const SCENES"))
  .split(/\n  \{\n/)
  .slice(1)
  .map((b) => ({ name: field(b, "name"), note: field(b, "note"), trend: field(b, "trend"), story: field(b, "story") }))
  .filter((s) => s.name);

const NOTES = {
  opening:
    "Arqus — Europe's guardian in orbit.\n\nSpace is no longer a safe haven. Satellites now shadow, stalk and grapple one another in orbit. Arqus gives Europe the eyes to see it first, so it can be met calmly and early, before anything escalates.\n\nThe red track is Vulcan OS: to be announced soon.",
  sentinel:
    "Up close.\n\nEvery light you saw circling the target is one of ours: a sentinel that holds station beside what it watches, sees what it does, and tells you before it matters.\n\n(Stand-in model; our spacecraft is not shown.)",
  shield:
    "A shield, not a satellite.\n\nOne sentinel watches one target. A constellation of them, in every orbit from low Earth to geostationary, watches all of it, all of the time.\n\nThe clock runs the illustrative rollout, 2029–2035.",
  roles: "Open roles.\n\nRF Engineer (apply via Atlantic), GNC Engineer, Flight Dynamics / Astrodynamics Engineer and Structural Engineer (call directly: +31 612310062).\n\nThe Apply and Call links on the slide are clickable in the slideshow.",
  news: "In the news: recent coverage of Arqus.",
  footer: "Arqus Aerospace · Munich\ncontact@arqusaerospace.com",
};

const SECTIONS = { opening: "Opening", "threat-01": "The threats", sentinel: "Arqus", roles: "Join us", footer: "Close" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.author = "Arqus Aerospace";
pres.company = "Arqus Aerospace";
pres.title = "Arqus Aerospace";
pres.theme = { headFontFace: "Georgia", bodyFontFace: "Arial" };

let section = null;
for (const clip of clips) {
  if (SECTIONS[clip.name]) {
    section = SECTIONS[clip.name];
    pres.addSection({ title: section });
  }
  const slide = pres.addSlide({ sectionTitle: section });
  const poster = path.join(MEDIA, clip.file.replace(/\.mp4$/, ".jpg"));
  // the first frame underneath, so the slide is never blank before the clip starts
  slide.background = { path: poster };
  const cover = "data:image/jpeg;base64," + fs.readFileSync(poster).toString("base64");
  slide.addMedia({ type: "video", path: path.join(MEDIA, clip.file), cover, x: 0, y: 0, w: SW, h: SH });

  for (const l of clip.links) {
    const pad = 0.06;
    slide.addShape(pres.shapes.RECTANGLE, {
      x: l.x * SW - pad, y: l.y * SH - pad, w: l.w * SW + 2 * pad, h: l.h * SH + 2 * pad,
      fill: { color: "000000", transparency: 100 }, line: { type: "none" },
      hyperlink: { url: live(l.href), tooltip: l.text },
      objectName: `Link: ${l.text}`,
    });
  }

  const m = clip.name.match(/^threat-(\d+)$/);
  if (m) {
    const s = scenes[Number(m[1]) - 1];
    slide.addNotes(`The threat · ${m[1]} / ${String(scenes.length).padStart(2, "0")}\n\n${s.trend}: ${s.name} (${s.note})\n\n${s.story}`);
  } else if (NOTES[clip.name]) {
    slide.addNotes(NOTES[clip.name]);
  }
}

await pres.writeFile({ fileName: OUT });
console.log("wrote", OUT, clips.length, "slides");
