// Embeds Inter (regular, bold, italic, bold italic) in the Office templates, so they look
// right on machines without Inter: Word otherwise falls back to Arial, PowerPoint to whatever
// it picks. Inter is under the SIL Open Font License (fonts/Inter-OFL.txt), which allows this.
// The fonts are the static TTFs from Inter 4.1; Office cannot embed variable fonts.
//   NODE_PATH=<folder with jszip> node brand/templates/embed-fonts.cjs
// docx.cjs and pptx.cjs call this after writing, so a rebuild keeps the fonts.
// Word and PowerPoint (Windows; Mac 2019+) use embedded fonts. Google Docs/Slides,
// Keynote and Pages ignore them.
const path = require("node:path");
const fs = require("node:fs");
const crypto = require("node:crypto");
const JSZip = require("jszip");

const FACES = [
  { file: "Inter-Regular.ttf", word: "embedRegular", ppt: "regular" },
  { file: "Inter-Bold.ttf", word: "embedBold", ppt: "bold" },
  { file: "Inter-Italic.ttf", word: "embedItalic", ppt: "italic" },
  { file: "Inter-BoldItalic.ttf", word: "embedBoldItalic", ppt: "boldItalic" },
];
const ttf = (f) => fs.readFileSync(path.join(__dirname, "fonts", f));
const FONT_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/font";

const addDefault = (ct, ext, type) =>
  ct.includes(`Extension="${ext}"`) ? ct : ct.replace("<Default ", `<Default Extension="${ext}" ContentType="${type}"/><Default `);
const addRels = (rels, items) => {
  const base = rels.endsWith("/>") ? rels.replace(/\/>$/, "></Relationships>") : rels;
  return base.replace("</Relationships>", items.map(([id, target]) => `<Relationship Id="${id}" Type="${FONT_REL}" Target="${target}"/>`).join("") + "</Relationships>");
};

// ── Word: obfuscated TTF (ECMA-376 Part 1, 17.8.1): the first 32 bytes XOR the font key,
// a GUID whose hex digits are read as bytes from the end.
function obfuscate(buf, guid) {
  const hex = guid.replace(/[{}-]/g, "");
  const key = Array.from({ length: 16 }, (_, i) => parseInt(hex.substr(30 - 2 * i, 2), 16));
  const out = Buffer.from(buf);
  for (let i = 0; i < 32; i++) out[i] ^= key[i % 16];
  return out;
}

async function embedWord(file) {
  const z = await JSZip.loadAsync(fs.readFileSync(file));
  let ft = await z.file("word/fontTable.xml").async("string");
  if (ft.includes("w:embedRegular")) return console.log("  already embedded:", path.basename(file));
  const rels = [], tags = [];
  FACES.forEach((f, i) => {
    const guid = `{${crypto.randomUUID().toUpperCase()}}`;
    z.file(`word/fonts/font${i + 1}.odttf`, obfuscate(ttf(f.file), guid));
    rels.push([`rIdInter${i + 1}`, `fonts/font${i + 1}.odttf`]);
    tags.push(`<w:${f.word} r:id="rIdInter${i + 1}" w:fontKey="${guid}"/>`);
  });
  // Inside the Inter entry, after <w:pitch> (schema order: … pitch, sig, embedRegular …).
  ft = ft.replace(/(<w:font w:name="Inter">[\s\S]*?<w:pitch[^>]*\/>(?:<w:sig[^>]*\/>)?)/, `$1${tags.join("")}`);
  if (!ft.includes("w:embedRegular")) throw new Error(file + ": no Inter entry in fontTable.xml");
  z.file("word/fontTable.xml", ft);
  const relsPath = "word/_rels/fontTable.xml.rels";
  const r = z.file(relsPath) ? await z.file(relsPath).async("string")
    : '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>';
  z.file(relsPath, addRels(r, rels));
  z.file("[Content_Types].xml", addDefault(await z.file("[Content_Types].xml").async("string"), "odttf", "application/vnd.openxmlformats-officedocument.obfuscatedFont"));
  // Word only loads embedded fonts when settings ask it to. Schema order puts this before defaultTabStop.
  let st = await z.file("word/settings.xml").async("string");
  if (!st.includes("w:embedTrueTypeFonts")) st = st.replace("<w:defaultTabStop", "<w:embedTrueTypeFonts/><w:defaultTabStop");
  z.file("word/settings.xml", st);
  // Theme fonts were still Calibri; anything that follows the theme (new tables, built-in styles) now gets Inter.
  let th = await z.file("word/theme/theme1.xml").async("string");
  th = th.replace(/(<a:(?:major|minor)Font><a:latin typeface=")[^"]*"/g, '$1Inter"');
  z.file("word/theme/theme1.xml", th);
  fs.writeFileSync(file, await z.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  console.log("  embedded Inter in", path.basename(file));
}

// ── PowerPoint: each face as Embedded OpenType (.fntdata), uncompressed, version 0x00020001.
function table(buf, tag) {
  const n = buf.readUInt16BE(4);
  for (let i = 0; i < n; i++) {
    const o = 12 + 16 * i;
    if (buf.toString("latin1", o, o + 4) === tag) return buf.readUInt32BE(o + 8);
  }
  throw new Error("no " + tag + " table");
}
function nameOf(buf, id) {
  const t = table(buf, "name"), count = buf.readUInt16BE(t + 2), strings = t + buf.readUInt16BE(t + 4);
  for (let i = 0; i < count; i++) {
    const r = t + 6 + 12 * i;
    if (buf.readUInt16BE(r) === 3 && buf.readUInt16BE(r + 2) === 1 && buf.readUInt16BE(r + 6) === id) {
      const s = buf.subarray(strings + buf.readUInt16BE(r + 10), strings + buf.readUInt16BE(r + 10) + buf.readUInt16BE(r + 8));
      const le = Buffer.from(s); le.swap16(); return le; // UTF-16BE → UTF-16LE
    }
  }
  return Buffer.alloc(0);
}
function eot(font) {
  const os2 = table(font, "OS/2"), head = table(font, "head");
  const fixed = Buffer.alloc(82);
  // EOTSize and FontDataSize at 0 and 4 are filled in below.
  fixed.writeUInt32LE(0x00020002, 8);              // Version
  fixed.writeUInt32LE(0, 12);                      // Flags: no compression, no XOR
  font.copy(fixed, 16, os2 + 32, os2 + 42);        // PANOSE
  fixed[26] = 1;                                   // Charset: DEFAULT_CHARSET
  fixed[27] = font.readUInt16BE(os2 + 62) & 1;     // Italic, from fsSelection
  fixed.writeUInt32LE(font.readUInt16BE(os2 + 4), 28); // Weight
  fixed.writeUInt16LE(font.readUInt16BE(os2 + 8), 32); // fsType
  fixed.writeUInt16LE(0x504c, 34);                 // Magic
  for (let i = 0; i < 4; i++) fixed.writeUInt32LE(font.readUInt32BE(os2 + 42 + 4 * i), 36 + 4 * i); // UnicodeRange
  for (let i = 0; i < 2; i++) fixed.writeUInt32LE(font.readUInt32BE(os2 + 78 + 4 * i), 52 + 4 * i); // CodePageRange
  fixed.writeUInt32LE(font.readUInt32BE(head + 8), 60); // CheckSumAdjustment
  // 64–79 reserved, 80 Padding1
  const str = (b) => { const s = Buffer.alloc(2); s.writeUInt16LE(b.length); return Buffer.concat([s, b]); };
  const pad = Buffer.alloc(2);
  // Version 0x00020002 tail, as PowerPoint writes it: RootStringCheckSum (of an empty root
  // string), EUDCCodePage, Padding6, SignatureSize, EUDCFlags, EUDCFontSize, all otherwise zero.
  const tail = Buffer.alloc(20); tail.writeUInt32LE(0x50475342, 0);
  const parts = [fixed, str(nameOf(font, 1)), pad, str(nameOf(font, 2)), pad, str(nameOf(font, 5)), pad, str(nameOf(font, 4)), pad, str(Buffer.alloc(0)), tail, font];
  const out = Buffer.concat(parts);
  out.writeUInt32LE(out.length, 0);
  out.writeUInt32LE(font.length, 4);
  return out;
}

async function embedPowerPoint(file) {
  const z = await JSZip.loadAsync(fs.readFileSync(file));
  let pr = await z.file("ppt/presentation.xml").async("string");
  if (pr.includes("<p:embeddedFontLst>")) return console.log("  already embedded:", path.basename(file));
  const rels = [], tags = [];
  FACES.forEach((f, i) => {
    z.file(`ppt/fonts/font${i + 1}.fntdata`, eot(ttf(f.file)));
    rels.push([`rIdInter${i + 1}`, `fonts/font${i + 1}.fntdata`]);
    tags.push(`<p:${f.ppt} r:id="rIdInter${i + 1}"/>`);
  });
  // After notesSz, before defaultTabStyle (schema order).
  pr = pr.replace(/(<p:notesSz[^>]*\/>)/, `$1<p:embeddedFontLst><p:embeddedFont><p:font typeface="Inter" panose="020B0502030000000004" pitchFamily="34" charset="1"/>${tags.join("")}</p:embeddedFont></p:embeddedFontLst>`);
  // Full fonts, not subsets: people edit these, so every character must be there.
  pr = pr.replace(' saveSubsetFonts="1"', "").replace("<p:presentation ", '<p:presentation embedTrueTypeFonts="1" ');
  if (!pr.includes("<p:embeddedFontLst>")) throw new Error(file + ": no notesSz in presentation.xml");
  z.file("ppt/presentation.xml", pr);
  const relsPath = "ppt/_rels/presentation.xml.rels";
  z.file(relsPath, addRels(await z.file(relsPath).async("string"), rels));
  z.file("[Content_Types].xml", addDefault(await z.file("[Content_Types].xml").async("string"), "fntdata", "application/x-fontdata"));
  fs.writeFileSync(file, await z.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  console.log("  embedded Inter in", path.basename(file));
}

async function embedFonts(file) {
  return /\.(docx|dotx)$/i.test(file) ? embedWord(file) : embedPowerPoint(file);
}
module.exports = { embedFonts, eot };

if (require.main === module) (async () => {
  const files = process.argv.slice(2).length ? process.argv.slice(2)
    : ["Arqus-Document.docx", "Arqus-Document.dotx", "Arqus-Presentation.pptx", "Arqus-Presentation.potx"].map((f) => path.join(__dirname, f));
  for (const f of files) await embedFonts(f);
})();
