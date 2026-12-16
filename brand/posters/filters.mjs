// Builds filters.html: the blended posters (combo.mjs pairings) run through the three
// canvas filters from the /mirror hero (Saturday 12 Dec): contour atlas, dither print with
// a scan band, and a constellation web (d3-delaunay, ISC). One set of six per filter.
//   node brand/posters/filters.mjs   then render with the poster runner.
import fs from "node:fs";
const here = "C:/Users/MarnixMeersman/website/brand/posters";
const src = fs.readFileSync(here + "/posters.html", "utf8");
const head = src.slice(0, src.indexOf("</style>"));
// same pairings as combo.mjs: space photo, everyday photo, blend, [x%, y%, width%], mask centre [x%, y%]
const P = {
  "01": ["europe-night", "cof2.jpg", "screen", [50, 30, 92], [50, 42]],
  "02": ["med-night", "piz1.jpg", "screen", [78, 4, 78], [70, 24]],
  "03": ["laser-moon", "bbq1.jpg", "screen", [50, 82, 115], [48, 48]],
  "04": ["dish-night", "std2.jpg", "screen", [50, 100, 125], [50, 95]],
  "05": ["aurora", "air3.jpg", "source-over", [62, 40, 160], [55, 45]],
  "06": ["array-limb", "clk2.jpg", "screen", [50, 40, 105], [50, 42]],
};
const SETS = ["contour", "dither", "web"];
const css = `
  .fx { position: absolute; left: 0; top: 0; width: 1000px; height: 990px; }
  .body, .top { z-index: 4; }
`;
let out = head + css + "</style></head><body>\n";
for (const set of SETS) for (const [n, [sp, ob, blend, pos, m]] of Object.entries(P)) {
  const a = src.indexOf(`<div class="p" id="p${n}">`), b = src.indexOf(`\n</div>\n`, src.indexOf(`<div class="foot">`, a)) + 8;
  let blk = src.slice(a, b).replace(`id="p${n}"`, `id="${set}${n}"`);
  blk = blk.replace(/<div class="ph"[^>]*><\/div>/, `<canvas class="fx" data-set="${set}" data-sp="../../public/assets/mirror/${sp}.jpg" data-ob="src/${ob}" data-blend="${blend}" data-pos="${pos}" data-m="${m}"></canvas>`);
  blk = blk.replace(`<div class="scrim"></div>`, `<div class="scrim" style="z-index:3"></div>`);
  out += blk + "\n";
}
out += `<script src="../../node_modules/d3-delaunay/dist/d3-delaunay.min.js"></script>
<script>
const BONE = [225, 224, 204], W = 1000, H = 990, DPR = 2;
const load = (s) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

// 1. the blend: space photo (cover), everyday photo on top, faded out by an elliptical mask
async function blendOf(el) {
  const [sp, ob] = await Promise.all([load(el.dataset.sp), load(el.dataset.ob)]);
  const [px, py, pw] = el.dataset.pos.split(",").map(Number), [mx, my] = el.dataset.m.split(",").map(Number);
  const c = cv(W, H), g = c.getContext("2d");
  const s = Math.max(W / sp.naturalWidth, H / sp.naturalHeight);
  g.drawImage(sp, (W - sp.naturalWidth * s) / 2, (H - sp.naturalHeight * s) / 2, sp.naturalWidth * s, sp.naturalHeight * s);
  const o = cv(W, H), og = o.getContext("2d");
  const iw = W * pw / 100, ih = iw * ob.naturalHeight / ob.naturalWidth;
  og.drawImage(ob, (W - iw) * px / 100, (H - ih) * py / 100, iw, ih);
  og.globalCompositeOperation = "destination-in";
  og.save(); og.translate(W * mx / 100, H * my / 100); og.scale(W * 0.62, H * 0.55);
  const gr = og.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0.45, "#000"); gr.addColorStop(1, "rgba(0,0,0,0)");
  og.fillStyle = gr; og.fillRect(-2, -2, 4, 4); og.restore();
  g.globalCompositeOperation = el.dataset.blend; g.drawImage(o, 0, 0);
  return c;
}
function field(img, gw) {
  const gh = Math.round(gw * H / W), c = cv(gw, gh), g = c.getContext("2d"); g.drawImage(img, 0, 0, gw, gh);
  const px = g.getImageData(0, 0, gw, gh).data, lum = new Float32Array(gw * gh);
  for (let i = 0; i < gw * gh; i++) lum[i] = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
  return { w: gw, h: gh, lum };
}
const rgba = (a) => "rgba(" + BONE.join(",") + "," + a.toFixed(3) + ")";

// 2a. contour atlas: marching squares on the blurred luminance, the blend faint underneath
function contour(ctx, img) {
  const f = field(img, 220), L = new Float32Array(f.w * f.h), LEVELS = 11;
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { let s = 0, n = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= f.w || yy >= f.h) continue; s += f.lum[yy * f.w + xx]; n++; }
    L[y * f.w + x] = Math.sqrt(s / n); }
  const k = W / f.w;
  ctx.fillStyle = "#131514"; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.22; ctx.drawImage(img, 0, 0); ctx.globalAlpha = 1; ctx.lineWidth = 1.1;
  for (let l = 1; l < LEVELS; l++) { const iso = l / LEVELS; ctx.strokeStyle = rgba(0.2 + 0.7 * iso); ctx.beginPath();
    for (let y = 0; y < f.h - 1; y++) for (let x = 0; x < f.w - 1; x++) {
      const a = L[y * f.w + x], b = L[y * f.w + x + 1], c = L[(y + 1) * f.w + x + 1], d = L[(y + 1) * f.w + x];
      const idx = (a > iso ? 8 : 0) | (b > iso ? 4 : 0) | (c > iso ? 2 : 0) | (d > iso ? 1 : 0); if (idx === 0 || idx === 15) continue;
      const T = () => [(x + (iso - a) / (b - a)) * k, y * k], R = () => [(x + 1) * k, (y + (iso - b) / (c - b)) * k],
            B = () => [(x + (iso - d) / (c - d)) * k, (y + 1) * k], Lf = () => [x * k, (y + (iso - a) / (d - a)) * k];
      const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
      switch (idx) { case 1: case 14: seg(Lf(), B()); break; case 2: case 13: seg(B(), R()); break; case 3: case 12: seg(Lf(), R()); break;
        case 4: case 11: seg(T(), R()); break; case 5: seg(Lf(), T()); seg(B(), R()); break; case 6: case 9: seg(T(), B()); break;
        case 7: case 8: seg(Lf(), T()); break; case 10: seg(T(), R()); seg(Lf(), B()); break; } }
    ctx.stroke(); }
}
// 2b. dither print: 8x8 Bayer screen in bone, with one band of the true photo (the scan)
const BAYER = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21].map((v) => (v + 0.5) / 64);
function dither(ctx, img) {
  const PITCH = 4, f = field(img, W / PITCH);
  ctx.fillStyle = "#131514"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "rgb(" + BONE.join(",") + ")";
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    const v = Math.pow(f.lum[y * f.w + x], 0.75);
    if (v > BAYER[(y % 8) * 8 + (x % 8)]) ctx.fillRect(x * PITCH, y * PITCH, PITCH - 1, PITCH - 1); }
  const bx = W * 0.58, bw = W * 0.12;
  ctx.save(); ctx.beginPath(); ctx.rect(bx, 0, bw, H); ctx.clip(); ctx.drawImage(img, 0, 0); ctx.restore();
  ctx.fillStyle = rgba(0.9); ctx.fillRect(bx + bw, 0, 1.5, H);
}
// 2c. constellation web: bright local maxima, Delaunay-linked, short edges only
function web(ctx, img) {
  const f = field(img, 500), k = W / f.w, cand = [];
  for (let y = 2; y < f.h - 2; y++) for (let x = 2; x < f.w - 2; x++) { const v = f.lum[y * f.w + x]; if (v < 0.22) continue; let max = true;
    for (let dy = -2; dy <= 2 && max; dy++) for (let dx = -2; dx <= 2; dx++) if ((dx || dy) && f.lum[(y + dy) * f.w + x + dx] > v) { max = false; break; }
    if (max) cand.push([x * k, y * k, v]); }
  cand.sort((a, b) => b[2] - a[2]); const keep = cand.slice(0, 900);
  const pts = new Float64Array(keep.length * 2); keep.forEach(([x, y], i) => { pts[i * 2] = x; pts[i * 2 + 1] = y; });
  const tri = new d3.Delaunay(pts).triangles, maxD = 70;
  ctx.fillStyle = "#131514"; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.32; ctx.drawImage(img, 0, 0); ctx.globalAlpha = 1; ctx.lineWidth = 0.8;
  for (let i = 0; i < tri.length; i++) { const a = tri[i], b = tri[i % 3 === 2 ? i - 2 : i + 1]; if (a > b) continue;
    const d = Math.hypot(pts[a * 2] - pts[b * 2], pts[a * 2 + 1] - pts[b * 2 + 1]); if (d > maxD) continue;
    ctx.strokeStyle = rgba(0.18 + 0.5 * (1 - d / maxD)); ctx.beginPath(); ctx.moveTo(pts[a * 2], pts[a * 2 + 1]); ctx.lineTo(pts[b * 2], pts[b * 2 + 1]); ctx.stroke(); }
  ctx.fillStyle = "rgb(" + BONE.join(",") + ")";
  keep.forEach(([x, y, v]) => { const r = 1 + v * 1.6; ctx.fillRect(x - r / 2, y - r / 2, r, r); });
}
const F = { contour, dither, web };
(async () => {
  for (const el of document.querySelectorAll("canvas.fx")) {
    const img = await blendOf(el);
    el.width = W * DPR; el.height = H * DPR; const ctx = el.getContext("2d"); ctx.scale(DPR, DPR);
    F[el.dataset.set](ctx, img);
  }
  window.done = true;
})();
</script>
`;
fs.writeFileSync(here + "/filters.html", out + "</body></html>\n");
