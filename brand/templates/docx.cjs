// Arqus Word template: A4, Inter, brand styles, wordmark header, page-numbered footer,
// and a first page that shows every style in use.
//   node brand/templates/assets.cjs   (once: wordmarks)
//   NODE_PATH=<folder with docx + jszip> node brand/templates/docx.cjs
//   → brand/templates/Arqus-Document.docx and .dotx
const path = require("node:path");
const fs = require("node:fs");
const JSZip = require("jszip");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Header, Footer, Table, TableRow, TableCell,
  WidthType, BorderStyle, ShadingType, AlignmentType, LevelFormat, PageNumber, HeadingLevel,
  TabStopType, VerticalAlign, TableLayoutType,
} = require("docx");

const A = (n) => fs.readFileSync(path.join(__dirname, "assets", n));
const OUT = path.join(__dirname, "Arqus-Document");

// Off-black ink on plain white paper: carbon is the grey ramp's green-grey tint. The paper stays white
// (not sand) so documents print and read like ordinary documents.
const INK = "131514", QUIET = "5C605F", RULE = "C9C8B6", BONE = "E1E0CC";
const FONT = "Inter";
const mm = (v) => Math.round(v * 56.693); // twips
const PAGE_W = 11906, MARGIN = mm(22), TEXT_W = PAGE_W - 2 * MARGIN;

// Wordmark: 2003 × 696 px. Sizes in px at 96 dpi.
const wm = (hPx) => new ImageRun({ type: "png", data: A("wordmark-black.png"), transformation: { width: Math.round(hPx * 2003 / 696), height: hPx }, altText: { title: "Arqus", description: "Arqus wordmark", name: "Arqus wordmark" } });

const run = (text, o = {}) => new TextRun({ text, ...o });
const p = (text, o = {}) => new Paragraph({ children: [run(text)], ...o });

// ── Styles ───────────────────────────────────────────────────────────
const styles = {
  default: {
    document: { run: { font: FONT, size: 20, color: INK }, paragraph: { spacing: { after: 120, line: 300 } } },
    title: { run: { font: FONT, size: 60, bold: true, allCaps: true, color: INK, characterSpacing: -12 }, paragraph: { spacing: { before: 0, after: 160, line: 240 }, keepNext: true } },
    heading1: { run: { font: FONT, size: 30, bold: true, allCaps: true, color: INK, characterSpacing: -4 }, paragraph: { spacing: { before: 440, after: 140, line: 240 }, keepNext: true, keepLines: true } },
    heading2: { run: { font: FONT, size: 24, bold: true, color: INK }, paragraph: { spacing: { before: 300, after: 100 }, keepNext: true, keepLines: true } },
    heading3: { run: { font: FONT, size: 20, bold: true, color: INK }, paragraph: { spacing: { before: 220, after: 60 }, keepNext: true, keepLines: true } },
  },
  paragraphStyles: [
    { id: "Subtitle", name: "Subtitle", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { size: 26, color: QUIET }, paragraph: { spacing: { before: 0, after: 360, line: 320 } } },
    { id: "Eyebrow", name: "Eyebrow", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { size: 16, allCaps: true, characterSpacing: 16, color: QUIET }, paragraph: { spacing: { before: 0, after: 100 }, keepNext: true } },
    { id: "Quote", name: "Quote", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { size: 30, bold: true, allCaps: true, characterSpacing: -4, color: INK },
      paragraph: { spacing: { before: 360, after: 360, line: 264 }, indent: { left: mm(6) }, border: { left: { style: BorderStyle.SINGLE, size: 18, color: INK, space: 14 } } } },
    { id: "Caption", name: "Caption", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { size: 15, allCaps: true, characterSpacing: 12, color: QUIET }, paragraph: { spacing: { before: 100, after: 240 } } },
    { id: "Small", name: "Small", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { size: 16, color: QUIET }, paragraph: { spacing: { after: 60, line: 264 } } },
    { id: "TableText", name: "Table Text", basedOn: "Normal", quickFormat: true,
      run: { size: 18 }, paragraph: { spacing: { before: 0, after: 0, line: 264 } } },
    { id: "TableHeader", name: "Table Header", basedOn: "Normal", quickFormat: true,
      run: { size: 15, allCaps: true, characterSpacing: 12, color: QUIET }, paragraph: { spacing: { before: 0, after: 0 } } },
  ],
};

const numbering = {
  config: [
    { reference: "dash", levels: [
      { level: 0, format: LevelFormat.BULLET, text: "–", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: mm(6), hanging: mm(6) } } } },
      { level: 1, format: LevelFormat.BULLET, text: "–", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: mm(12), hanging: mm(6) } } } },
    ] },
    { reference: "steps", levels: [
      { level: 0, format: LevelFormat.DECIMAL_ZERO, text: "%1", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: mm(8), hanging: mm(8) } }, run: { bold: true } } },
    ] },
  ],
};
const bullet = (t) => new Paragraph({ numbering: { reference: "dash", level: 0 }, children: [run(t)], spacing: { after: 60 } });
const step = (t) => new Paragraph({ numbering: { reference: "steps", level: 0 }, children: [run(t)], spacing: { after: 60 } });

// ── Tables: hairlines under rows, none between columns ───────────────
const hair = { style: BorderStyle.SINGLE, size: 4, color: RULE };
const strong = { style: BorderStyle.SINGLE, size: 8, color: INK };
const nil = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
function table(cols, rows, { header = true } = {}) {
  const total = cols.reduce((a, b) => a + b, 0);
  const cell = (text, i, kind) => new TableCell({
    width: { size: cols[i], type: WidthType.DXA },
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 90, bottom: 90, left: i === 0 ? 0 : 120, right: 120 },
    borders: { top: nil, left: nil, right: nil, bottom: kind === "head" ? strong : hair },
    children: [new Paragraph({ style: kind === "head" ? "TableHeader" : "TableText", children: [run(text, kind === "label" ? { bold: true } : {})] })],
  });
  return new Table({
    width: { size: total, type: WidthType.DXA }, columnWidths: cols, layout: TableLayoutType.FIXED,
    borders: { top: nil, bottom: nil, left: nil, right: nil, insideHorizontal: nil, insideVertical: nil },
    rows: rows.map((r, ri) => new TableRow({ tableHeader: header && ri === 0, cantSplit: true,
      children: r.map((t, ci) => cell(t, ci, header && ri === 0 ? "head" : ci === 0 ? "label" : "body")) })),
  });
}

// ── Header and footer ────────────────────────────────────────────────
const RIGHT = { type: TabStopType.RIGHT, position: TEXT_W };
const headerText = { size: 15, allCaps: true, characterSpacing: 12, color: QUIET };
const header = new Header({ children: [
  new Paragraph({ tabStops: [RIGHT], spacing: { after: 0 }, children: [wm(13), run("\tDocument title / [Code]", headerText)] }),
] });
const firstHeader = new Header({ children: [
  new Paragraph({ tabStops: [RIGHT], spacing: { after: 0 }, children: [wm(22), run("\tInternal", headerText)] }),
] });
const footer = new Footer({ children: [
  new Paragraph({ tabStops: [RIGHT], spacing: { after: 0 }, children: [
    run("Arqus GmbH · Munich", headerText),
    new TextRun({ ...headerText, children: ["\t", PageNumber.CURRENT, " / ", PageNumber.TOTAL_PAGES] }),
  ] }),
] });

// ── Content: a first page that uses every style ──────────────────────
const children = [
  new Paragraph({ style: "Eyebrow", spacing: { before: mm(28), after: 120 }, children: [run("Document type · Month 2027")] }),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [run("Document title")] }),
  new Paragraph({ style: "Subtitle", children: [run("One line on what this document is for and who should read it.")] }),
  table([mm(38), TEXT_W - mm(38)], [
    ["Author", "Name Surname, Role"],
    ["Date", "DD Month 2027"],
    ["Version", "0.1 · Draft"],
    ["Distribution", "Internal"],
  ], { header: false }),

  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [run("Summary")] }),
  p("Start with the conclusion. One paragraph that a reader can act on without reading the rest. Body text is Inter at 10 pt, off-black on white, with generous line spacing."),
  p("Every style in this document is in Home › Styles: Title, Subtitle, Eyebrow, Heading 1 to 3, Quote, Caption, Small, and the two table styles. Use them rather than formatting by hand, so the navigation pane and the table of contents work."),

  new Paragraph({ heading: HeadingLevel.HEADING_2, children: [run("Heading 2 for a section")] }),
  p("Headings stay short. Heading 1 is set in capitals by its style, so type it normally."),
  bullet("Dashes for lists, not dots."),
  bullet("One idea per item, no full stop needed on fragments"),
  bullet("Three to six items; more than that is a table."),

  new Paragraph({ heading: HeadingLevel.HEADING_3, children: [run("Heading 3 for a step")] }),
  step("Numbered steps when order matters."),
  step("Numbers are set in bold, two digits."),
  step("Keep steps to one line where you can."),

  new Paragraph({ style: "Quote", children: [run("Nothing moves unseen.")] }),

  new Paragraph({ heading: HeadingLevel.HEADING_2, children: [run("Tables")] }),
  p("Hairlines under each row, a heavier rule under the header, no vertical lines. Copy this table to start a new one.", { keepNext: true }),
  table([mm(40), TEXT_W - mm(40) - mm(24), mm(24)], [
    ["Item", "What it means", "Code"],
    ["Row label", "One line of text, left aligned.", "[AB]"],
    ["Row label", "Numbers right aligned when they are compared.", "[CD]"],
    ["Row label", "Header in small capitals, gray.", "[EF]"],
  ]),
  new Paragraph({ style: "Caption", children: [run("Table 1 · Caption style, under the table")] }),

  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [run("Next section")] }),
  p("Replace this page with your own text. The header on the following pages carries a short title and a code; double-click it to edit. The first page uses a larger wordmark and the distribution label."),
  new Paragraph({ style: "Small", children: [run("Small text for notes, sources and footnotes. Arqus GmbH, Munich.")] }),
];

const doc = new Document({
  creator: "Arqus GmbH",
  title: "Arqus document template",
  description: "Arqus GmbH document template",
  styles, numbering,
  sections: [{
    properties: {
      titlePage: true,
      page: { size: { width: PAGE_W, height: 16838 }, margin: { top: mm(30), bottom: mm(24), left: MARGIN, right: MARGIN, header: mm(14), footer: mm(12) } },
    },
    headers: { default: header, first: firstHeader },
    footers: { default: footer, first: footer },
    children,
  }],
});

(async () => {
  const buf = await Packer.toBuffer(doc);
  // Drop the ZIP's folder entries (Word refuses some when co-editing), then write .docx and .dotx.
  const write = async (contentType, file) => {
    const z = await JSZip.loadAsync(buf);
    for (const n of Object.keys(z.files)) if (z.files[n].dir) z.remove(n);
    // Tell Word that Inter is a sans-serif and to fall back to Arial where it is not installed;
    // without this entry Word falls back to a serif.
    const ft = await z.file("word/fontTable.xml").async("string");
    const inter = '<w:font w:name="Inter"><w:altName w:val="Arial"/><w:panose1 w:val="020B0502030000000004"/><w:charset w:val="00"/><w:family w:val="swiss"/><w:pitch w:val="variable"/></w:font>';
    z.file("word/fontTable.xml", ft.includes('w:name="Inter"') ? ft : ft.replace(/<w:fonts([^>]*)\/>/, `<w:fonts$1>${inter}</w:fonts>`).replace("</w:fonts>", ft.endsWith("/>") ? "</w:fonts>" : inter + "</w:fonts>"));
    if (contentType) {
      const ct = await z.file("[Content_Types].xml").async("string");
      z.file("[Content_Types].xml", ct.replace("wordprocessingml.document.main+xml", "wordprocessingml.template.main+xml"));
    }
    fs.writeFileSync(file, await z.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  };
  await write(false, OUT + ".docx");
  await write(true, OUT + ".dotx");
  const { embedFonts } = require("./embed-fonts.cjs");
  for (const f of [OUT + ".docx", OUT + ".dotx"]) await embedFonts(f);
  console.log("wrote", OUT + ".docx and .dotx");
})();
