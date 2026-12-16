// Builds combo.html from posters.html: each poster's orbit photo with its everyday photo blended in,
// as two sets: "mix" (natural colour) and "red" (the /mirror3 red duotone grade with glow). Grain on both.
import fs from "node:fs";
const here = "C:/Users/MarnixMeersman/website/brand/posters";
const src = fs.readFileSync(here + "/posters.html", "utf8");
const head = src.slice(0, src.indexOf("</style>"));
// space photo, everyday photo, blend, object position/size, mask centre
const P = {
  "01": ["europe-night", "cof2.jpg", "screen", "50% 30% / 92%", "50% 42%"],
  "02": ["med-night", "piz1.jpg", "screen", "78% 4% / 78%", "70% 24%"],
  "03": ["laser-moon", "bbq1.jpg", "screen", "50% 82% / 115%", "48% 48%"],
  "04": ["dish-night", "std2.jpg", "screen", "50% 100% / 125%", "50% 95%"],
  "05": ["aurora", "air3.jpg", "normal", "62% 40% / 160%", "55% 45%"],
  "06": ["array-limb", "clk2.jpg", "screen", "50% 40% / 105%", "50% 42%"],
};
const css = `
  .mx { position: absolute; left: 0; right: 0; top: 0; height: 70%; overflow: hidden; }
  .mx .sp, .mx .ob { position: absolute; inset: 0; background-repeat: no-repeat; }
  .mx .sp { background-size: cover; background-position: center; }
  .mx .ob { -webkit-mask-image: radial-gradient(ellipse 62% 55% at var(--m), #000 45%, transparent 100%); }
  .mx .in { position: absolute; inset: 0; isolation: isolate; }
  .red .mx .in { filter: grayscale(1) contrast(1.55) brightness(1.18); }
  .red .mx::before { content: ""; position: absolute; inset: 0; background: #f90000; mix-blend-mode: multiply; z-index: 2; }
  .red .mx::after { content: ""; position: absolute; inset: 0; z-index: 3; background: radial-gradient(circle at var(--m), rgba(255,70,40,.5), transparent 55%); mix-blend-mode: screen; }
  .red .so, .red .fact { color: #eeece4; }
  .gr { position: absolute; inset: 0; z-index: 5; pointer-events: none; opacity: .13; mix-blend-mode: overlay;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
  .body, .top { z-index: 4; }
`;
let out = head + css + "</style></head><body>\n";
for (const set of ["mix", "red"]) for (const [n, [sp, ob, blend, pos, m]] of Object.entries(P)) {
  const a = src.indexOf(`<div class="p" id="p${n}">`), b = src.indexOf(`\n</div>\n`, src.indexOf(`<div class="foot">`, a)) + 8;
  let blk = src.slice(a, b).replace(`id="p${n}"`, `id="${set}${n}" class="p ${set}"`).replace(`class="p" `, "");
  blk = blk.replace(/<div class="ph"[^>]*><\/div>/, `<div class="mx" style="--m:${m}"><div class="in"><div class="sp" style="background-image:url(../../public/assets/mirror/${sp}.jpg)"></div><div class="ob" style="background:url(src/${ob}) ${pos} no-repeat;mix-blend-mode:${blend}"></div></div></div>`);
  blk = blk.replace(`<div class="scrim"></div>`, `<div class="scrim" style="z-index:3"></div><div class="gr"></div>`);
  out += blk + "\n";
}
fs.writeFileSync(here + "/combo.html", out + "</body></html>\n");
