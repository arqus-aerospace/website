// Shared assets for the Office templates: wordmark in bone and black, and two night
// photographs with the brand scrim baked in (PowerPoint cannot draw gradients over a picture).
//   node brand/templates/assets.cjs   → brand/templates/assets/
const path = require("node:path");
const fs = require("node:fs");
const root = path.resolve(__dirname, "..", "..");
const sharp = require(require.resolve("sharp", { paths: [root] }));
const out = path.join(__dirname, "assets");
fs.mkdirSync(out, { recursive: true });

const WM = path.join(root, "public/assets/arqus-wordmark-white-cropped.png");
const PH = (n) => path.join(root, "public/assets/mirror", n);

// Recolour the white wordmark: keep its alpha, fill with one flat colour.
async function wordmark(hex, name) {
  const { width, height } = await sharp(WM).metadata();
  const alpha = await sharp(WM).ensureAlpha().extractChannel("alpha").toBuffer();
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  await sharp({ create: { width, height, channels: 3, background: { r, g, b } } })
    .joinChannel(alpha).png().toFile(path.join(out, name));
}

// 16:9 photo, darkened toward the bottom-left where the title sits (the kit's scrim).
async function photo(src, name, pos = "centre") {
  const W = 1920, H = 1080;
  const scrim = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <linearGradient id="v" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#131514" stop-opacity=".55"/>
        <stop offset=".22" stop-color="#131514" stop-opacity=".05"/>
        <stop offset=".5" stop-color="#131514" stop-opacity=".25"/>
        <stop offset="1" stop-color="#131514" stop-opacity=".92"/>
      </linearGradient>
      <linearGradient id="h" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#131514" stop-opacity=".55"/>
        <stop offset=".6" stop-color="#131514" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#v)"/><rect width="100%" height="100%" fill="url(#h)"/>
  </svg>`);
  await sharp(PH(src)).resize(W, H, { fit: "cover", position: pos })
    .composite([{ input: scrim }]).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(out, name));
}

(async () => {
  await wordmark("#E1E0CC", "wordmark-bone.png");
  await wordmark("#131514", "wordmark-black.png");
  await photo("sunrise-limb.jpg", "photo-limb.jpg");
  await photo("europe-night.jpg", "photo-europe.jpg");
  console.log(fs.readdirSync(out).join("\n"));
})();
