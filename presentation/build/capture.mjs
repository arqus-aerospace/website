// Records the /full page as a film, frame by frame, then cuts it into one
// clip per slide (../media/NN-name.mp4, with a poster still beside each).
//
// The page runs on a clock we hold: performance.now, Date.now, timers,
// requestAnimationFrame and every CSS animation are stepped 1/30 s at a time,
// and a frame is grabbed after each step. However slow the grab, the film
// plays at an even 30 fps. Scrolling between steps goes through the site's
// own wheel handling, so the glides are the ones a visitor sees.
//
//   node capture.mjs            (after `npx next build` at the repo root)

import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { serve } from "./serve.mjs";

const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const FPS = 30;
const W = 1920, H = 1080;
const MEDIA = path.resolve(import.meta.dirname, "../media");
const ONLY = process.argv[2]; // record up to and including this clip, for tests

/* --- the clock, installed before any page script runs --------------------- */
function installClock() {
  const realNow = performance.now.bind(performance);
  const realRaf = window.requestAnimationFrame.bind(window);
  const realSetTimeout = window.setTimeout.bind(window);
  const realClearTimeout = window.clearTimeout.bind(window);
  const realSetInterval = window.setInterval.bind(window);
  const realClearInterval = window.clearInterval.bind(window);
  const dateBase = Date.now() - realNow();
  let held = false;
  let now = 0;
  let rafs = [];
  let timers = new Map();
  let nextId = 1e6;

  performance.now = () => (held ? now : realNow());
  Date.now = () => Math.round(dateBase + performance.now());
  window.requestAnimationFrame = (cb) => {
    if (!held) return realRaf(cb);
    const id = ++nextId;
    rafs.push({ id, cb });
    return id;
  };
  const realCancelRaf = window.cancelAnimationFrame.bind(window);
  window.cancelAnimationFrame = (id) => {
    rafs = rafs.filter((r) => r.id !== id);
    realCancelRaf(id);
  };
  window.setTimeout = (cb, ms = 0, ...args) => {
    if (!held || typeof cb !== "function") return realSetTimeout(cb, ms, ...args);
    const id = ++nextId;
    timers.set(id, { at: now + Math.max(0, ms), cb: () => cb(...args) });
    return id;
  };
  window.clearTimeout = (id) => {
    if (!timers.delete(id)) realClearTimeout(id);
  };
  window.setInterval = (cb, ms = 0, ...args) => {
    if (!held || typeof cb !== "function") return realSetInterval(cb, ms, ...args);
    const id = ++nextId;
    const every = Math.max(1, ms);
    timers.set(id, { at: now + every, every, cb: () => cb(...args) });
    return id;
  };
  window.clearInterval = (id) => {
    if (!timers.delete(id)) realClearInterval(id);
  };

  const syncAnimations = () => {
    for (const a of document.getAnimations()) {
      if (a.__t0 === undefined) {
        a.__t0 = now - (a.currentTime ?? 0);
        a.pause();
      }
      a.currentTime = now - a.__t0;
    }
  };

  window.__clock = {
    hold() {
      held = true;
      now = realNow();
      syncAnimations();
    },
    /** Moves time on by `ms`, running whatever falls due, then one frame. */
    step(ms) {
      const until = now + ms;
      // timers that fall inside the step, in order
      for (;;) {
        let due = null;
        for (const [id, t] of timers) if (t.at <= until && (!due || t.at < due[1].at)) due = [id, t];
        if (!due) break;
        const [id, t] = due;
        now = Math.max(now, t.at);
        if (t.every) t.at += t.every;
        else timers.delete(id);
        try { t.cb(); } catch (e) { console.error(e); }
      }
      now = until;
      const run = rafs;
      rafs = [];
      for (const r of run) {
        try { r.cb(now); } catch (e) { console.error(e); }
      }
      syncAnimations();
    },
    /** Resolves once the browser has put a frame on screen. */
    painted: () => new Promise((ok) => realRaf(() => realRaf(ok))),
  };
}

/* --- the shoot ------------------------------------------------------------ */
const STEP_MS = 1000 / FPS;

/** A clip: what to do as it starts, how long it runs, links to keep clickable. */
const wheel = (page) => page.evaluate(() => window.dispatchEvent(new WheelEvent("wheel", { deltaY: 120, bubbles: true, cancelable: true })));
const key = (page, k) => page.keyboard.press(k);

const CLIPS = [
  {
    name: "opening", secs: 14,
    async start(page) {
      // rest the pointer mid-screen, which brings in the Vulcan OS launch
      await page.mouse.move(W / 2, H / 2);
    },
  },
  ...Array.from({ length: 9 }, (_, i) => ({
    name: `threat-${String(i + 1).padStart(2, "0")}`, secs: 8.5,
    start: i === 0 ? wheel : (page) => key(page, "ArrowRight"),
  })),
  { name: "sentinel", secs: 7, start: wheel },
  { name: "shield", secs: 14, start: wheel },
  { name: "roles", secs: 6, start: wheel, links: "#opportunities .arq-tile__link" },
  { name: "news", secs: 10, start: (page) => page.evaluate(() => document.querySelector("#news").getBoundingClientRect().top + scrollY - 40), glide: 1.2 },
  { name: "footer", secs: 12, start: (page) => page.evaluate(() => document.documentElement.scrollHeight - innerHeight), glide: 1.6, links: "#contact a[href]" },
];

function encoder(file) {
  const ff = spawn("ffmpeg", [
    "-y", "-loglevel", "error",
    "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "28", "-pix_fmt", "yuv420p",
    "-movflags", "+faststart", "-r", String(FPS), file,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, fail) => ff.on("close", (c) => (c === 0 ? ok() : fail(new Error("ffmpeg " + c)))));
  return { write: (buf) => new Promise((ok) => (ff.stdin.write(buf) ? ok() : ff.stdin.once("drain", ok))), end: () => (ff.stdin.end(), done) };
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

fs.mkdirSync(MEDIA, { recursive: true });
const server = await serve(4173);
const browser = await puppeteer.launch({
  executablePath: EDGE, headless: true,
  args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--hide-scrollbars", `--window-size=${W},${H}`],
  defaultViewport: { width: W, height: H, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
await page.evaluateOnNewDocument(installClock);
// The Advercase demo licence is personal-use only: render as the live site does, without it.
await page.setRequestInterception(true);
page.on("request", (r) => (r.url().includes("/fonts/advercase/") ? r.abort() : r.continue()));
page.on("pageerror", (e) => console.error("page:", e.message));

await page.goto("http://localhost:4173/full", { waitUntil: "networkidle0" });
// The deck is its own navigation: no section menu or scroll cue in the film.
await page.addStyleTag({ content: ".arq-nav, .arq-hero__cue { display: none !important; } html { scroll-behavior: auto !important; }" });
await page.evaluate(() => document.fonts.ready);
await new Promise((r) => setTimeout(r, 2500)); // textures in, first frames drawn
// The opening copy animates in on load; play it again from the top on our clock.
await page.evaluate(() => {
  for (const a of document.getAnimations()) a.currentTime = 0;
  window.__clock.hold();
});

const cdp = await page.createCDPSession();
const grab = async () => {
  await page.evaluate(() => window.__clock.painted());
  const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 92, optimizeForSpeed: true });
  return Buffer.from(data, "base64");
};

const manifest = [];
for (const [i, clip] of CLIPS.entries()) {
  const file = path.join(MEDIA, `${String(i + 1).padStart(2, "0")}-${clip.name}.mp4`);
  const enc = encoder(file);
  const t0 = Date.now();
  let target = null;
  const begin = clip.start ? await clip.start(page) : null;
  if (clip.glide && typeof begin === "number") target = { from: await page.evaluate(() => scrollY), to: begin, secs: clip.glide };
  const frames = Math.round(clip.secs * FPS);
  let poster = null;
  for (let f = 0; f < frames; f++) {
    if (target) {
      const t = Math.min(1, f / (target.secs * FPS));
      await page.evaluate((y) => window.scrollTo(0, y), target.from + (target.to - target.from) * ease(t));
    }
    await page.evaluate((ms) => window.__clock.step(ms), STEP_MS);
    const jpg = await grab();
    if (f === 0) poster = jpg;
    await enc.write(jpg);
  }
  await enc.end();
  const last = await grab();
  fs.writeFileSync(file.replace(/\.mp4$/, ".jpg"), poster);
  fs.writeFileSync(file.replace(/\.mp4$/, "-end.jpg"), last);
  // where the links sit on the final frame, as fractions of the screen
  const links = clip.links
    ? await page.evaluate((sel) => [...document.querySelectorAll(sel)].map((a) => {
        const r = a.getBoundingClientRect();
        return { href: a.href, text: a.textContent.trim(), x: r.left / innerWidth, y: r.top / innerHeight, w: r.width / innerWidth, h: r.height / innerHeight };
      }).filter((l) => l.y >= 0 && l.y + l.h <= 1 && l.w > 0), clip.links)
    : [];
  manifest.push({ name: clip.name, file: path.basename(file), secs: clip.secs, links });
  console.log(`${path.basename(file)}  ${frames} frames  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  if (ONLY && clip.name === ONLY) break;
}
fs.writeFileSync(path.join(MEDIA, "clips.json"), JSON.stringify(manifest, null, 2));
await browser.close();
server.close();
