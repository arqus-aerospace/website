// Arqus PowerPoint master: theme (colours + Inter), ten layouts, one example slide per layout.
//   node brand/templates/assets.cjs     (once: wordmarks, photos)
//   NODE_PATH=<folder with pptxgenjs + jszip> node brand/templates/pptx.cjs
//   → brand/templates/Arqus-Presentation.pptx and .potx
const path = require("node:path");
const fs = require("node:fs");
const pptxgen = require("pptxgenjs");
const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
const { applyTheme } = require(process.env.APPLY_THEME);

// Forward slashes: pptxgenjs writes a broken background image from a backslashed Windows path.
const A = (n) => path.join(__dirname, "assets", n).replace(/\\/g, "/");
const OUT = path.join(__dirname, "Arqus-Presentation");

// Brand kit P. 06. Red is the merch exception, so it sits last (accent6) and nothing uses it by default.
const THEME = {
  name: "Arqus",
  headFontFace: "Inter",
  bodyFontFace: "Inter",
  colors: {
    dk1: "131514", lt1: "E1E0CC", dk2: "8E9291", lt2: "EEECE4",
    accent1: "8E9291", accent2: "E1E0CC", accent3: "5C605F", accent4: "C9C8B6", accent5: "3A3C3C", accent6: "B3001B",
    hlink: "8E9291", folHlink: "5C605F",
  },
};
const HEX = { black: "131514", bone: "E1E0CC", sand: "EEECE4", gray: "8E9291", ink2: "5C605F" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 × 7.5 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.author = "Arqus Aerospace";
pres.company = "Arqus Aerospace";
pres.title = "Arqus presentation template";
const C = pres.SchemeColor;

const X = 0.6, W = 13.333 - 2 * X; // page padding, as on the kit (64 px of 1440)
const WM_H = 0.17, WM_W = WM_H * (2003 / 696);

// Page furniture shared by every layout: wordmark top left, section label top right,
// slide number bottom left, name bottom right. Dark = bone on black; light = black on bone/sand.
function furniture(dark, { label = true, mark = true } = {}) {
  const ink = dark ? C.background1 : C.text1;
  const quiet = dark ? C.text2 : C.accent3;
  const o = [
    ...(mark ? [{ image: { x: X, y: 0.42, w: WM_W, h: WM_H, path: A(dark ? "wordmark-bone.png" : "wordmark-black.png") } }] : []),
    { text: { text: "ARQUS AEROSPACE", options: { x: 13.333 - X - 4, y: 6.88, w: 4, h: 0.3, fontSize: 9, charSpacing: 1, color: quiet, align: "right", valign: "middle", margin: 0, isTextBox: true } } },
  ];
  if (label) o.push({ placeholder: { options: { name: "label", type: "body", x: 13.333 - X - 5, y: 0.36, w: 5, h: 0.3, fontSize: 10, charSpacing: 1, color: quiet, align: "right", valign: "middle", margin: 0 }, text: "SECTION / TOPIC" } });
  return { objects: o, slideNumber: { x: X, y: 6.88, w: 1, h: 0.3, fontSize: 9, color: quiet, align: "left", valign: "middle", margin: 0 }, ink };
}

const eyebrow = (ink, y = 1.05) => ({ placeholder: { options: { name: "eyebrow", type: "body", x: X, y, w: W, h: 0.3, fontSize: 11, charSpacing: 1, color: ink, align: "left", valign: "bottom", margin: 0 }, text: "01 · EYEBROW" } });
const title = (ink, o = {}) => ({ placeholder: { options: { name: "title", type: "title", x: X, y: 1.4, w: W, h: 0.95, fontSize: 36, bold: true, charSpacing: -0.7, color: ink, align: "left", valign: "top", margin: 0, lineSpacingMultiple: 0.95, ...o }, text: "Slide title" } });
const body = (ink, o = {}) => ({ placeholder: { options: { name: "body", type: "body", x: X, y: 2.65, w: 7.4, h: 3.9, fontSize: 16, color: ink, align: "left", valign: "top", margin: 0, paraSpaceAfter: 8, lineSpacingMultiple: 1.2, ...o }, text: "Body text" } });

let layoutN = 0;
const LONLY = process.env.LONLY ? process.env.LONLY.split(",").map(Number) : null;
function layout(name, bg, dark, extra, opts) {
  if (LONLY && !LONLY.includes(++layoutN)) return;
  const f = furniture(dark, opts);
  pres.defineSlideMaster({ title: name, background: bg, objects: [...f.objects, ...extra(f.ink)], slideNumber: f.slideNumber });
}

const BLACK = { color: HEX.black }, BONE = { color: HEX.bone }, SAND = { color: HEX.sand };

// 1–2 Title
const titleParts = (ink) => [
  eyebrow(ink, 4.0),
  title(ink, { y: 4.35, h: 2.0, fontSize: 60, charSpacing: -2, lineSpacingMultiple: 0.9, valign: "top" }),
  { placeholder: { options: { name: "meta", type: "body", x: X, y: 6.45, w: 8, h: 0.3, fontSize: 11, color: C.text2, align: "left", valign: "middle", margin: 0 }, text: "Name Surname · Role · Date" } },
];
layout("Title – Photo", { path: A("photo-limb.jpg") }, true, titleParts, { label: false });
layout("Title – Black", BLACK, true, titleParts, { label: false });

// 3 Section divider
layout("Section – Black", BLACK, true, (ink) => [
  { placeholder: { options: { name: "number", type: "body", x: X, y: 1.0, w: 4, h: 1.9, fontSize: 120, bold: true, charSpacing: -4, color: C.text2, align: "left", valign: "top", margin: 0 }, text: "01" } },
  title(ink, { y: 4.6, h: 1.9, fontSize: 54, charSpacing: -1.6, lineSpacingMultiple: 0.9, valign: "bottom" }),
]);

// 4–5 Title and content
layout("Content – Black", BLACK, true, (ink) => [eyebrow(ink), title(ink), body(ink)]);
layout("Content – Bone", BONE, false, (ink) => [eyebrow(ink), title(ink), body(ink)]);

// 6 Two columns
layout("Two Columns – Sand", SAND, false, (ink) => [
  eyebrow(ink), title(ink),
  body(ink, { name: "left", x: X, w: 5.8 }),
  body(ink, { name: "right", x: X + 6.33, w: 5.8 }),
]);

// 7–8 Title only: for charts, tables, diagrams
layout("Title Only – Bone", BONE, false, (ink) => [eyebrow(ink), title(ink)]);
layout("Title Only – Black", BLACK, true, (ink) => [eyebrow(ink), title(ink)]);

// 9 Statement
layout("Statement – Black", BLACK, true, (ink) => [
  eyebrow(ink, 2.0),
  title(ink, { y: 2.4, h: 2.9, fontSize: 60, charSpacing: -2, lineSpacingMultiple: 0.9 }),
  { placeholder: { options: { name: "source", type: "body", x: X, y: 5.6, w: 8, h: 0.3, fontSize: 11, color: C.text2, align: "left", valign: "top", margin: 0 }, text: "Source or speaker" } },
]);

// 10 Picture and text: picture bleeds the right half
layout("Picture – Black", BLACK, true, (ink) => [
  eyebrow(ink), title(ink, { w: 5.6, h: 1.4 }),
  body(ink, { y: 3.1, w: 5.6, h: 3.4 }),
  { placeholder: { options: { name: "picture", type: "pic", x: 6.667, y: 0, w: 6.667, h: 7.5, color: C.background1 }, text: "Picture: night, real, from orbit" } },
], { label: false });

// 11 Closing
layout("Closing – Black", BLACK, true, (ink) => [
  { image: { x: X, y: 2.9, w: 4.6, h: 4.6 / (2003 / 696), path: A("wordmark-bone.png") } },
  { placeholder: { options: { name: "contact", type: "body", x: X, y: 4.85, w: 8, h: 0.9, fontSize: 14, color: ink, align: "left", valign: "top", margin: 0, lineSpacingMultiple: 1.3 }, text: "contact@arqusaerospace.com" } },
], { label: false, mark: false });

// ── Example slides, one per layout ───────────────────────────────────
let slideN = 0;
const ONLY = process.env.ONLY ? process.env.ONLY.split(",").map(Number) : null;
const NOOP = new Proxy({}, { get: () => () => NOOP });
const S = (master, sec) => (++slideN, ONLY && !ONLY.includes(slideN) ? NOOP : pres.addSlide({ masterName: master, sectionTitle: sec }));
const notes = "Example slide. Keep the layout, replace the words.";

pres.addSection({ title: "Opening" });
let s = S("Title – Photo", "Opening");
s.addText("Presentation · Month 2027", { placeholder: "eyebrow" });
s.addText("A guardian fleet in orbit", { placeholder: "title" });
s.addText("Name Surname · Role · Date", { placeholder: "meta" });
s.addNotes("Title on a night photograph from orbit. Swap the picture under Design › Format Background, or use “Title – Black”.");

s = S("Title – Black", "Opening");
s.addText("Presentation · Month 2027", { placeholder: "eyebrow" });
s.addText("Nothing moves unseen", { placeholder: "title" });
s.addText("Name Surname · Role · Date", { placeholder: "meta" });
s.addNotes(notes);

pres.addSection({ title: "Content" });
s = S("Section – Black", "Content");
s.addText("01", { placeholder: "number" });
s.addText("Why now", { placeholder: "title" });
s.addNotes("Section divider. Number the sections 01, 02, 03 …");

s = S("Content – Black", "Content");
s.addText("01 / Why now", { placeholder: "label" });
s.addText("01 · Why now", { placeholder: "eyebrow" });
s.addText("The high ground is moving", { placeholder: "title" });
s.addText([
  { text: "One message per slide. Say it in the title.", options: { bullet: true, breakLine: true } },
  { text: "Body text is Inter, 16 pt, bone on black.", options: { bullet: true, breakLine: true } },
  { text: "Three to five lines. If you need more, split the slide.", options: { bullet: true } },
], { placeholder: "body" });
s.addNotes(notes);

s = S("Content – Bone", "Content");
s.addText("02 / Approach", { placeholder: "label" });
s.addText("02 · Approach", { placeholder: "eyebrow" });
s.addText("Bone breaks the page", { placeholder: "title" });
s.addText([
  { text: "Use bone or sand once or twice in a deck to break a run of black.", options: { bullet: true, breakLine: true } },
  { text: "Text is always the opposite of its background.", options: { bullet: true, breakLine: true } },
  { text: "No accent colour: emphasis is contrast, weight and underline.", options: { bullet: true } },
], { placeholder: "body" });
s.addNotes(notes);

s = S("Two Columns – Sand", "Content");
s.addText("03 / Architecture", { placeholder: "label" });
s.addText("03 · Architecture", { placeholder: "eyebrow" });
s.addText("See · Decide · Act", { placeholder: "title" });
s.addText([
  { text: "Left column", options: { bold: true, breakLine: true } },
  { text: "Two columns for a comparison: before and after, threat and answer, today and next year." },
], { placeholder: "left" });
s.addText([
  { text: "Right column", options: { bold: true, breakLine: true } },
  { text: "Keep both columns the same length so the slide stays level." },
], { placeholder: "right" });
s.addNotes(notes);

s = S("Title Only – Bone", "Content");
s.addText("04 / Data", { placeholder: "label" });
s.addText("04 · Data", { placeholder: "eyebrow" });
s.addText("Charts stay monochrome", { placeholder: "title" });
if (!process.env.NO_CHART) s.addChart(pres.charts.BAR, [{ name: "Example", labels: ["Q1", "Q2", "Q3", "Q4"], values: [12, 19, 27, 34] }], {
  x: X, y: 2.6, w: 8.2, h: 3.9, barDir: "col", barGapWidthPct: 60,
  chartColors: [HEX.black], showValue: true, dataLabelPosition: "outEnd", dataLabelColor: HEX.black, dataLabelFontSize: 12, dataLabelFontFace: "+mn-lt",
  catAxisLabelColor: HEX.ink2, valAxisLabelColor: HEX.ink2, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", catAxisLabelFontSize: 12, valAxisLabelFontSize: 11,
  valGridLine: { color: "C9C8B6", size: 0.5 }, catGridLine: { style: "none" }, catAxisLineShow: false, valAxisLineShow: false, valAxisHidden: true,
  showLegend: false, showTitle: false,
});
s.addText([{ text: "EXAMPLE DATA", options: { charSpacing: 1, color: C.accent3, fontSize: 10, breakLine: true } }, { text: "Black for the series you talk about, gray for the rest. Replace with your own data.", options: { fontSize: 14, color: C.text1 } }],
  { x: 9.3, y: 2.6, w: 3.43, h: 1.6, valign: "top", margin: 0, isTextBox: true, objectName: "Chart note", paraSpaceAfter: 6 });
s.addNotes("Title-only layout for charts. Right-click the chart › Edit Data to replace the numbers.");

s = S("Title Only – Black", "Content");
s.addText("05 / Table", { placeholder: "label" });
s.addText("05 · Table", { placeholder: "eyebrow" });
s.addText("Tables use hairlines", { placeholder: "title" });
const line = { type: "solid", pt: 0.75, color: "3A3C3C" };
const none = { type: "none" };
const hd = (t) => ({ text: t.toUpperCase(), options: { fontSize: 10, charSpacing: 1, color: HEX.gray, border: [none, none, line, none] } });
const cell = (t, o = {}) => ({ text: t, options: { fontSize: 14, color: HEX.bone, border: [none, none, line, none], ...o } });
if (!process.env.NO_TABLE) s.addTable([
  [hd("Item"), hd("What it means"), hd("Code")],
  [cell("Row label", { bold: true }), cell("One line of text, left aligned."), cell("[AB]")],
  [cell("Row label", { bold: true }), cell("Rules between rows, none between columns."), cell("[CD]")],
  [cell("Row label", { bold: true }), cell("Headers in small capitals, gray."), cell("[EF]")],
], { x: X, y: 2.65, w: W, colW: [3.2, 7.33, 1.6], rowH: 0.5, margin: [0.08, 0.1, 0.08, 0], valign: "middle", objectName: "Example table" });
s.addNotes(notes);

s = S("Statement – Black", "Content");
s.addText("Our line", { placeholder: "eyebrow" });
s.addText("We fight up there so ordinary life works down here", { placeholder: "title" });
s.addText("Arqus Aerospace", { placeholder: "source" });
s.addNotes("One sentence, set big. No bullets on this layout.");

s = S("Picture – Black", "Content");
s.addText("06 · Imagery", { placeholder: "eyebrow" });
s.addText("Night, real, from orbit", { placeholder: "title" });
s.addText("Photographs are dark, real and seen from orbit, as on the website. Click the picture and use Change Picture to swap it; it stays cropped to the frame.", { placeholder: "body" });
if (!process.env.NO_PIC) s.addImage({ placeholder: "picture", path: A("photo-europe.jpg"), x: 6.667, y: 0, w: 6.667, h: 7.5, sizing: { type: "cover", w: 6.667, h: 7.5 } });
s.addNotes(notes);

pres.addSection({ title: "Close" });
s = S("Closing – Black", "Close");
s.addText([{ text: "contact@arqusaerospace.com", options: { breakLine: true } }, { text: "BASE MUNICH / [MUC]", options: { fontSize: 11, charSpacing: 1, color: C.text2 } }], { placeholder: "contact" });
s.addNotes(notes);

// ── Write, theme, then post-process what pptxgenjs cannot express ─────
(async () => {
  const file = OUT + ".pptx";
  await pres.writeFile({ fileName: file });
  if (process.env.RAW_COPY) fs.copyFileSync(file, process.env.RAW_COPY);
  await applyTheme(file, THEME);

  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  // pptxgenjs names a layout's background image after the layout title ("Title-–-Photo-image-2.jpeg").
  // PowerPoint will not open a package with a raw non-ASCII part name, so rename those and their links.
  const renames = {};
  for (const n of Object.keys(zip.files).filter((n) => n.startsWith("ppt/media/") && /[^\x20-\x7e]/.test(n))) {
    const to = n.replace(/[^\x20-\x7e]/g, "-").replace(/-+/g, "-");
    zip.file(to, await zip.file(n).async("nodebuffer")); zip.remove(n);
    renames[n.slice("ppt/media/".length)] = to.slice("ppt/media/".length);
  }
  if (Object.keys(renames).length) for (const r of Object.keys(zip.files).filter((n) => n.endsWith(".rels"))) {
    let x = await zip.file(r).async("string");
    for (const [a, b] of Object.entries(renames)) x = x.split("media/" + a).join("media/" + b);
    zip.file(r, x);
  }
  // pptxgenjs names every placeholder "Text 1" and drops their insets and vertical anchor.
  // Find each one by its prompt text and give it a name, zero insets, its anchor and,
  // for titles, eyebrows, labels and section numbers, capitals set by the layout (cap="all"),
  // so people type normally and the slide still reads as the brand.
  const PH = {
    "Slide title": { name: "Title", caps: true },
    "01 · EYEBROW": { name: "Eyebrow", caps: true, anchor: "b" },
    "SECTION / TOPIC": { name: "Section label", caps: true, anchor: "ctr" },
    "01": { name: "Section number", caps: true },
    "Body text": { name: "Body" },
    "Name Surname · Role · Date": { name: "Meta", anchor: "ctr" },
    "Source or speaker": { name: "Source" },
    "Picture: night, real, from orbit": { name: "Picture", anchor: "ctr" },
    "contact@arqusaerospace.com": { name: "Contact" },
  };
  for (const name of process.env.SKIP_POST ? [] : Object.keys(zip.files).filter((n) => /^ppt\/slideLayouts\/slideLayout\d+\.xml$/.test(n))) {
    let xml = await zip.file(name).async("string");
    const section = xml.includes('name="Section – Black"');
    let bodyN = 0;
    xml = xml.replace(/<p:sp>[\s\S]*?<\/p:sp>/g, (sp) => {
      if (!sp.includes("<p:ph") || /type="sldNum"/.test(sp)) return sp;
      const prompt = (/<a:t>([^<]*)<\/a:t>/.exec(sp) || [])[1];
      const m = PH[prompt];
      if (!m) throw new Error(name + ": unknown placeholder " + prompt);
      let label = m.name;
      if (label === "Body" && xml.includes('name="Two Columns – Sand"')) label = ++bodyN === 1 ? "Left column" : "Right column";
      const anchor = m.anchor || (label === "Title" && section ? "b" : "t");
      sp = sp.replace(/<p:cNvPr id="(\d+)" name="[^"]*">/, `<p:cNvPr id="$1" name="${label}">`)
        .replace(/<a:bodyPr[^>]*?(\/>|>)/, (b, end) => `<a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" rtlCol="0" anchor="${anchor}"${end}`);
      if (m.caps) sp = sp.replace(/<a:defRPr(?![^>]*\bcap=)/g, '<a:defRPr cap="all"').replace(/<a:rPr(?![^>]*\bcap=)/g, '<a:rPr cap="all"');
      return sp;
    });
    xml = xml.replace('<p:cSld name="DEFAULT"', '<p:cSld name="Blank"');
    zip.file(name, xml);
  }
  const buf = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
  fs.writeFileSync(file, buf);

  // .potx: same package, template content type. Opening it starts a new untitled deck.
  const tz = await JSZip.loadAsync(buf);
  const ct = await tz.file("[Content_Types].xml").async("string");
  tz.file("[Content_Types].xml", ct.replace("presentationml.presentation.main+xml", "presentationml.template.main+xml"));
  fs.writeFileSync(OUT + ".potx", await tz.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  const { embedFonts } = require("./embed-fonts.cjs");
  for (const f of [file, OUT + ".potx"]) await embedFonts(f);
  console.log("wrote", file, "and .potx");
})();
