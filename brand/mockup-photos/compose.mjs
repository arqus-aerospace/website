// Photo mock-ups: artwork placed onto real photographs of blank products.
// The method of the open-source mockup generators (template + quad + displacement
// map + lighting map), written out with sharp so it needs nothing new installed.
//
//   node brand/mockup-photos/compose.mjs [name ...]
//
// Templates are in src/ (free licences, see SOURCES.md); artwork comes from
// blender/brand-mockups/art/. Output: out/<name>.jpg.
import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";

const here = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, "$1");
const root = path.resolve(here, "..", "..");
const sharp = createRequire(path.join(root, "package.json"))("sharp");
const ART = path.join(root, "blender", "brand-mockups", "art");

// quad: top-left, top-right, bottom-right, bottom-left, in photo pixels.
// mode: "ink" (print on dark cloth: lit by the cloth's own folds)
//       "print" (print on a light surface: multiplied by its light and shadow)
//       "light" (back-lit panel)
const JOBS = {
  tee_front: { src: "tee_person.jpg", art: "bone_tee_front.png", ink: [236, 234, 222], mode: "ink",
    quad: [[862, 430], [1392, 430], [1392, 695], [862, 695]], disp: 6, gain: 3.2, crop: [300, 0, 1600, 1333] },
  tee_back: { src: "tee_hanger.jpg", art: "tee_back.png", ink: [236, 234, 222], mode: "ink",
    quad: [[770, 420], [1230, 420], [1230, 781], [770, 781]], disp: 5, gain: 3.0 },
  busstop: { src: "bb_busstop.jpg", art: "poster_black.png", mode: "light",
    quad: [[751, 980], [1242, 980], [1244, 1684], [750, 1684]], crop: [0, 500, 2000, 2000] },
  billboard: { src: "bb_city.jpg", art: "poster_bone.png", mode: "print",
    quad: [[668, 502], [1586, 522], [1592, 1886], [668, 1886]], disp: 1 },
  banner_wall: { src: "banner_red.jpg", art: "wide_bone.png", mode: "print",
    quad: [[287, 380], [1708, 380], [1708, 985], [287, 985]], disp: 1 },
  banner_cloth: { src: "banner_brick.jpg", art: "tradewall.png", mode: "print",
    quad: [[272, 1700], [1708, 1702], [1708, 2612], [266, 2612]], disp: 4, crop: [0, 1350, 2000, 1650] },
  jacket_back: { src: "jk_back.jpg", art: "bomber_back.png", ink: [232, 230, 216], mode: "ink",
    quad: [[770, 1730], [1330, 1730], [1330, 2017], [770, 2017]], disp: 5, gain: 3.0, crop: [200, 850, 1600, 2150] },
  jacket_chest: { src: "jk_white.jpg", art: "wm_bone.png", ink: [232, 230, 216], mode: "ink",
    quad: [[560, 1600], [790, 1592], [790, 1656], [560, 1664]], disp: 3, gain: 2.5, crop: [0, 500, 2000, 2600] },
  cap: { src: "cap_young.jpg", art: "wm_bone.png", ink: [232, 230, 216], mode: "ink",
    quad: [[700, 360], [1000, 330], [1005, 415], [705, 445]], disp: 3, gain: 2.5, crop: [150, 0, 1700, 1700] },
  tote: { src: "tote_rack.jpg", art: "tote.png", ink: [232, 230, 216], mode: "ink",
    quad: [[558, 1149], [1026, 1108], [1060, 1462], [564, 1555]], disp: 4, gain: 3.0 },
  mug: { src: "mug_two.jpg", art: "mug.png", mode: "print", cyl: { cx: 1200, r: 210 },
    quad: [[1050, 620], [1350, 620], [1350, 800], [1050, 800]] },
  badge: { src: "tag_name.jpg", art: "badge.png", mode: "print",
    quad: [[565, 1500], [1250, 1500], [1250, 2580], [565, 2580]], crop: [0, 700, 2000, 2300] },
  screen: { src: "bld_sign.jpg", art: "tradewall.png", mode: "light",
    quad: [[500, 152], [1600, 152], [1600, 778], [500, 778]] },
  bb_square: { src: "bb_mid.jpg", art: "poster_sq.png", mode: "print",
    quad: [[604, 346], [1356, 346], [1356, 1176], [604, 1176]] },
  bb_street: { src: "bb_pave.jpg", art: "poster_bone.png", mode: "print",
    quad: [[1030, 236], [1500, 236], [1500, 960], [1030, 960]] },
  bb_night: { src: "bb_field.jpg", art: "wide_bone.png", mode: "print",
    quad: [[699, 1236], [1490, 1008], [1496, 1505], [706, 1658]], crop: [0, 500, 2000, 1800] },
  reception: { src: "room_brick.jpg", art: "wall_mark.png", mode: "print",
    quad: [[420, 480], [960, 480], [960, 702], [420, 702]] },
  storefront: { src: "store_glass.jpg", art: "window.png", mode: "print",
    quad: [[244, 350], [1876, 350], [1876, 1100], [244, 1100]] },
  signband: { src: "wall_sign.jpg", art: "signband.png", mode: "print", flat: { blur: 80 },
    quad: [[250, 666], [1806, 724], [1824, 1050], [240, 1024]] },
  flags: { src: "flag_pole.jpg", layers: [
    { art: "flag_black.png", mode: "print", disp: 3, quad: [[1080, 20], [1460, 210], [1550, 980], [1100, 930]] },
    { art: "flag_bone.png", mode: "print", disp: 3, quad: [[1600, 394], [1810, 540], [1910, 1160], [1636, 1130]] }] },
  rbf_red: { src: "rbf_plane.jpg", art: "rbf_red.png", mode: "print", flat: { blur: 8, ch: 0 },
    quad: [[619, 2614], [762, 747], [965, 736], [854, 2593]] },
  rbf_black: { src: "rbf_hand.jpg", art: "rbf_blk.png", mode: "print", flat: { blur: 25 },
    quad: [[762, 650], [864, 1170], [740, 1184], [671, 645]] },
  series_busstop: { src: "bb_busstop.jpg", art: "../../../brand/posters/everyday-orbit-01.png", mode: "light",
    quad: [[751, 980], [1242, 980], [1244, 1684], [750, 1684]], crop: [0, 500, 2000, 2000] },
  series_street: { src: "bb_pave.jpg", art: "../../../brand/posters/everyday-orbit-02.png", mode: "print",
    quad: [[1030, 236], [1500, 236], [1500, 960], [1030, 960]] },
  series_city: { src: "bb_city.jpg", art: "../../../brand/posters/everyday-orbit-05.png", mode: "print",
    quad: [[668, 502], [1586, 522], [1592, 1886], [668, 1886]], disp: 1 },
  photo_busstop: { src: "bb_busstop.jpg", art: "../../../brand/posters/everyday-orbit-photo-06.png", mode: "light",
    quad: [[751, 980], [1242, 980], [1244, 1684], [750, 1684]], crop: [0, 500, 2000, 2000] },
  photo_street: { src: "bb_pave.jpg", art: "../../../brand/posters/everyday-orbit-photo-03.png", mode: "print",
    quad: [[1030, 236], [1500, 236], [1500, 960], [1030, 960]] },
  photo_city: { src: "bb_city.jpg", art: "../../../brand/posters/everyday-orbit-photo-05.png", mode: "print",
    quad: [[668, 502], [1586, 522], [1592, 1886], [668, 1886]], disp: 1 },
};

const lin = c => Math.pow(c / 255, 2.2);
const srgb = v => Math.round(255 * Math.pow(Math.min(1, Math.max(0, v)), 1 / 2.2));

function homography(from, to) { // maps from[i] → to[i]
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = from[i], [X, Y] = to[i];
    A.push([x, y, 1, 0, 0, 0, -x * X, -y * X]); b.push(X);
    A.push([0, 0, 0, x, y, 1, -x * Y, -y * Y]); b.push(Y);
  }
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = 0; r < 8; r++) if (r !== c) {
      const f = A[r][c] / A[c][c];
      for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  const h = b.map((v, i) => v / A[i][i]);
  return (x, y) => { const w = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; };
}

async function raw(file, channels) {
  const { data, info } = await sharp(file).removeAlpha().toColourspace("srgb").raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height, c: info.channels };
}

async function layer(ph, photoPath, job) {
  const { data: art, info: ai } = await sharp(path.resolve(ART, job.art)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const blur = await sharp(photoPath).greyscale().blur(job.mode === "ink" ? 6 : 3).raw().toBuffer();
  const gray = await sharp(photoPath).greyscale().raw().toBuffer();
  let flat = null;
  if (job.flat) {
    let im = sharp(photoPath);
    im = job.flat.ch != null ? im.extractChannel(job.flat.ch) : im.greyscale();
    flat = await im.blur(job.flat.blur).raw().toBuffer();
  }
  const W = ph.w, H = ph.h, aw = ai.width, ah = ai.height;
  const toArt0 = homography(job.quad, [[0, 0], [aw, 0], [aw, ah], [0, ah]]);
  const cyl = job.cyl;
  const toArt = (x, y) => {
    if (!cyl) return toArt0(x, y);
    const t = (x - cyl.cx) / cyl.r;
    if (Math.abs(t) > 0.985) return [-99, -99];
    return toArt0(cyl.cx + cyl.r * Math.asin(t), y);
  };
  const xs = job.quad.map(q => q[0]), ys = job.quad.map(q => q[1]);
  const x0 = Math.max(0, Math.floor(Math.min(...xs)) - 40), x1 = Math.min(W - 1, Math.ceil(Math.max(...xs)) + 40);
  const y0 = Math.max(0, Math.floor(Math.min(...ys)) - 20), y1 = Math.min(H - 1, Math.ceil(Math.max(...ys)) + 20);
  const vals = [], fv = [];
  for (let y = y0; y <= y1; y += 3) for (let x = x0; x <= x1; x += 3) {
    const [u, v] = toArt(x, y);
    if (u >= 0 && v >= 0 && u < aw && v < ah) { vals.push(blur[y * W + x] / 255); if (flat) fv.push(flat[y * W + x] / 255); }
  }
  vals.sort((a, b) => a - b);
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const bright = vals[Math.floor(vals.length * 0.97)];
  const fmean = flat ? fv.reduce((a, b) => a + b, 0) / fv.length : 1;
  const out = ph.data;
  const sample = (u, v) => {
    const x = Math.min(aw - 1.001, Math.max(0, u - 0.5)), y = Math.min(ah - 1.001, Math.max(0, v - 0.5));
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const r = [0, 0, 0, 0];
    for (const [dx, dy, wt] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
      const i = ((yi + dy) * aw + xi + dx) * 4, a = art[i + 3] / 255;
      r[0] += lin(art[i]) * a * wt; r[1] += lin(art[i + 1]) * a * wt; r[2] += lin(art[i + 2]) * a * wt; r[3] += a * wt;
    }
    return r;
  };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const p = y * W + x, lb = blur[p] / 255, lf = gray[p] / 255;
    const d = (lb - mean) * (job.disp ?? 0) * 10;
    const [u, v] = toArt(x + d, y + d * 0.7);
    const edge = Math.min(u, aw - u, v, ah - v);
    if (edge < -1) continue;
    const cov = Math.min(1, Math.max(0, edge * 0.6 + 0.5));
    const [pr, pg, pb, pa] = sample(u, v);
    const a = pa * cov;
    if (a <= 0.002) continue;
    let r, g, b;
    if (job.mode === "ink") {
      const s = Math.min(1.35, Math.max(0.25, 0.86 + (lf - mean) * job.gain + (lb - mean) * job.gain * 0.6));
      [r, g, b] = job.ink.map(lin).map(c => c * s * 0.92);
    } else if (job.mode === "print") {
      const s = flat ? Math.min(1.6, Math.max(0.15, flat[p] / 255 / fmean)) * (job.flat.tone ?? 1) : Math.min(1.1, lf / bright) * 1.02;
      [r, g, b] = [pr / pa * s, pg / pa * s, pb / pa * s];
    } else {
      const s = 0.9 + 0.12 * (lf / bright);
      [r, g, b] = [pr / pa * s + 0.02, pg / pa * s + 0.02, pb / pa * s + 0.025];
    }
    const k = p * ph.c, op = job.mode === "ink" ? a * 0.94 : a;
    out[k] = srgb(lin(out[k]) * (1 - op) + r * op);
    out[k + 1] = srgb(lin(out[k + 1]) * (1 - op) + g * op);
    out[k + 2] = srgb(lin(out[k + 2]) * (1 - op) + b * op);
  }
}

async function run(name, job) {
  const photoPath = path.join(here, "src", job.src);
  const ph = await raw(photoPath);
  ph.data = Buffer.from(ph.data);
  for (const l of job.layers ?? [job]) await layer(ph, photoPath, l);
  fs.mkdirSync(path.join(here, "out"), { recursive: true });
  let img = sharp(ph.data, { raw: { width: ph.w, height: ph.h, channels: ph.c } });
  if (job.crop) img = img.extract({ left: job.crop[0], top: job.crop[1], width: job.crop[2], height: job.crop[3] });
  await img.resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 90, mozjpeg: true }).toFile(path.join(here, "out", name + ".jpg"));
  console.log(name);
}

const want = process.argv.slice(2);
for (const [name, job] of Object.entries(JOBS)) if (!want.length || want.includes(name)) await run(name, job);
