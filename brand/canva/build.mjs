// Canva templates for Arqus. Each format is drawn at its design size in px, then printed to a
// PDF at its real size (mm for print, px for screen), one PDF per format, for upload to Canva.
//   node brand/canva/build.mjs [format ...]   → brand/canva/pdf/<format>.pdf
// Text is written in capitals where it shows in capitals (no text-transform), so it imports as typed.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const root = "C:/Users/MarnixMeersman/website";
const req = createRequire(root + "/package.json");
const here = root + "/brand/canva";
const puppeteer = (await import("file:///C:/Users/MarnixMeersman/AppData/Local/Temp/claude/s/216866837251/scratchpad/dn/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js")).default;

const A = "file:///" + root + "/public/assets";
const WM = A + "/arqus-wordmark-white-cropped.png";
const BG = (n) => "file:///" + root + "/brand/canva/bg/" + n + ".jpg";
const PH = (n) => A + "/mirror/" + n + ".jpg";
const C = { black: "#131514", bone: "#e1e0cc", sand: "#eeece4", gray: "#8e9291" };

const css = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Inter, sans-serif; background: #333; }
  .pg { position: relative; overflow: hidden; break-after: page; transform-origin: 0 0; }
  .black { background: ${C.black}; color: ${C.bone}; } .bone { background: ${C.bone}; color: ${C.black}; } .sand { background: ${C.sand}; color: ${C.black}; }
  .abs { position: absolute; }
  .cover { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .dec { font-weight: 500; letter-spacing: .14em; line-height: 1.3; }
  .disp { font-weight: 700; letter-spacing: -.035em; line-height: .92; }
  .body { font-weight: 400; letter-spacing: -.01em; line-height: 1.35; }
  .dim { opacity: .6; }
  .wm { position: absolute; display: block; }
  .wm.k { filter: brightness(0); }
  .rule { position: absolute; height: 2px; background: currentColor; opacity: .3; }
  .fade { position: absolute; left: 0; right: 0; }
`;
const wm = (x, y, w, k = false, extra = "") => `<img class="wm${k ? " k" : ""}" src="${WM}" style="left:${x}px;top:${y}px;width:${w}px;${extra}" />`;
const t = (cls, x, y, size, text, extra = "") => `<div class="abs ${cls}" style="left:${x}px;top:${y}px;font-size:${size}px;${extra}">${text}</div>`;
const tb = (cls, x, bottom, size, text, extra = "") => `<div class="abs ${cls}" style="left:${x}px;bottom:${bottom}px;font-size:${size}px;${extra}">${text}</div>`;
const fade = (from, to = "100%") => `<div class="fade" style="top:0;bottom:0;background:linear-gradient(180deg, rgba(19, 21, 20,0) ${from}, #131514 ${to})"></div>`;

// ── formats: [design w, design h, print width, print height, unit] and pages ──────────
const poster = (bg, n, fact, h1, so, code) => `
  <img class="cover" src="${BG(bg)}" />
  ${wm(72, 68, 170)} ${t("dec", 0, 72, 20, `EVERYDAY ORBIT / ${n} OF 06`, "right:72px;left:auto;text-align:right")}
  <div class="abs" style="left:72px;right:72px;bottom:160px;display:flex;flex-direction:column;gap:28px">
    <div class="dec dim" style="font-size:20px">${fact}</div>
    <div class="disp" style="font-size:124px">${h1}</div>
    <div class="body" style="font-size:50px;width:820px;line-height:1.12;color:#eeece4">${so}</div>
  </div>
  <div class="rule" style="left:72px;right:72px;bottom:124px"></div>
  ${tb("dec", 72, 70, 20, "ARQUS AEROSPACE / SPACE DEFENSE")} ${tb("dec", 0, 70, 20, code, "right:72px;left:auto")}`;

const F = {
  poster: [1000, 1414, 594, 841, "mm", [
    ["black", poster("dither-01", "01", "CARD TERMINALS KEEP TIME BY SATELLITE", "WE JAM<br>THE<br>JAMMERS.", "So your oat latte goes through on the first tap.", "[PAY]")],
    ["black", poster("orbit-02", "02", "EVERY DELIVERY APP RUNS ON GPS", "WE TRACK<br>EVERY<br>THREAT<br>IN ORBIT.", "So your pizza never gets stuck on “out for delivery”.", "[GPS]")],
    ["black", poster("mix-03", "03", "FORECASTS START WITH WEATHER SATELLITES", "WE ANSWER<br>AT THE SPEED<br>OF LIGHT.", "So the weather app is right about your Saturday barbecue.", "[WX]")],
    ["black", poster("photo-04", "04", "LIVE MATCHES TRAVEL BY SATELLITE", "WE HOLD<br>THE HIGH<br>GROUND.", "So the penalty shoot-out arrives live, not buffering.", "[TV]")],
    ["black", poster("contour-05", "05", "AIRCRAFT APPROACH ON SATELLITE SIGNALS", "WE KEEP<br>THE SIGNAL<br>CLEAN.", "So your holiday flight lands first time. The window seat is your problem.", "[NAV]")],
    ["black", poster("web-06", "06", "PHONE NETWORKS KEEP TIME BY SATELLITE", "WE STAND<br>WATCH AT<br>36,000 KM.", "So your alarm still knows it's Monday. Sorry about that.", "[TIME]")],
    ["bone", `${t("dec", 76, 80, 26, "ARQUS AEROSPACE / [ARQ]")} ${t("dec", 0, 80, 26, "01 / 03", "right:76px;left:auto")}
      ${t("disp", 76, 300, 150, "WE FIGHT<br>UP THERE.<br>SO NOTHING<br>STOPS<br>DOWN HERE.")}
      ${wm(76, 1270, 300, true)} ${tb("dec", 0, 80, 22, "BUILDING THE<br>SPACE ARSENAL", "right:76px;left:auto;text-align:right")}`],
  ]],
  flag: [800, 2000, 800, 2000, "mm", [
    ["black", `${t("dec", 90, 110, 40, "BASE MUNICH / [MUC]")}
      <img class="wm" src="${WM}" style="left:-300px;top:788px;width:1400px;transform:rotate(-90deg)" />
      ${tb("dec", 90, 110, 40, "ORBITAL DEFENSE")}`],
    ["bone", `${t("dec", 90, 110, 40, "BASE MUNICH / [MUC]")} ${t("disp", 90, 640, 120, "WE FIGHT<br>UP THERE.<br>SO NOTHING<br>STOPS DOWN<br>HERE.")} ${wm(90, 1830, 280, true)}`],
    ["black", `<img class="cover" src="${PH("europe-night")}" style="height:62%" /> ${fade("30%", "62%")}
      ${wm(90, 100, 300)} ${t("disp", 90, 1380, 130, "NOTHING<br>MOVES<br>UNSEEN.")} ${tb("dec", 90, 110, 40, "ARQUS FLEET / [SDA]")}`],
  ]],
  rollup: [850, 2000, 850, 2000, "mm", [
    ["black", `<img class="cover" src="${PH("med-night")}" style="height:58%" /> ${fade("28%", "58%")}
      ${wm(80, 90, 240)} ${t("dec", 0, 100, 26, "BASE MUNICH / [MUC]", "right:80px;left:auto")}
      ${t("disp", 80, 1060, 120, "BUILDING<br>THE SPACE<br>ARSENAL.")}
      ${t("dec", 80, 1500, 30, "ARQUS FLEET / [SDA]<br><br>SATELLITE PLATFORM / [SAT]<br><br>ELECTRONIC WARFARE / [EW]<br><br>DIRECTED ENERGY / [DEW]", "line-height:1.2")}
      <div class="rule" style="left:80px;right:80px;top:1780px"></div>
      ${t("dec", 80, 1810, 28, "ARQUSAEROSPACE.COM")}`],
  ]],
  banner: [2340, 1014, 3000, 1300, "mm", [
    ["bone", `${wm(110, 90, 300, true)} ${t("dec", 0, 100, 34, "BASE MUNICH / [MUC]", "right:110px;left:auto")} ${tb("disp", 110, 90, 250, "BUILDING THE<br>SPACE ARSENAL")}`],
    ["black", `<img class="cover" src="${PH("med-night")}" /> <div class="fade" style="inset:0;background:linear-gradient(90deg,rgba(19, 21, 20,.85),rgba(19, 21, 20,.1) 70%)"></div>
      ${wm(110, 90, 300)} ${t("dec", 0, 100, 34, "COMMAND &amp; CONTROL / [C2]", "right:110px;left:auto")}
      ${tb("dec dim", 110, 560, 34, "SPAC2")} ${tb("disp", 110, 90, 230, "ONE PICTURE.<br>ONE DECISION.")}`],
  ]],
  "social-square": [1080, 1080, 1080, 1080, "px", [
    ["black", `<img class="cover" src="${BG("dither-01")}" style="height:auto;width:100%;top:-120px" /> ${fade("35%", "62%")}
      ${wm(72, 68, 150)} ${t("dec", 0, 72, 18, "EVERYDAY ORBIT / 01", "right:72px;left:auto")}
      ${tb("disp", 72, 190, 112, "WE JAM<br>THE JAMMERS.")} ${tb("body", 72, 80, 40, "So your oat latte goes through on the first tap.", "width:900px;color:#eeece4")}`],
    ["bone", `${wm(72, 72, 150, true)} ${t("dec", 0, 76, 18, "[ARQ]", "right:72px;left:auto")}
      ${t("disp", 72, 300, 108, "WE FIGHT<br>UP THERE.<br>SO NOTHING<br>STOPS DOWN<br>HERE.")} ${tb("dec", 72, 72, 18, "ARQUSAEROSPACE.COM")}`],
    ["black", `<img class="cover" src="${PH("med-night")}" /> ${fade("10%", "80%")}
      ${wm(72, 68, 150)} ${t("dec", 0, 72, 18, "CAREERS / [JOBS]", "right:72px;left:auto")}
      ${tb("dec dim", 72, 420, 22, "WE'RE HIRING / MUNICH, ON SITE")} ${tb("disp", 72, 200, 120, "RF<br>ENGINEER")}
      ${tb("dec", 72, 80, 22, "APPLY / ARQUSAEROSPACE.COM/ROLES →")}`],
    ["black", `<img class="cover" src="${PH("array-limb")}" /> ${fade("20%", "85%")}
      ${wm(72, 68, 150)} ${t("dec", 0, 72, 18, "NEWS / 2026", "right:72px;left:auto")}
      ${tb("disp", 72, 150, 92, "HEADLINE OF<br>THE ANNOUNCEMENT<br>IN TWO LINES.")} ${tb("body", 72, 80, 30, "One line of context, plain and short.", "color:#eeece4")}`],
  ]],
  "social-story": [1080, 1920, 1080, 1920, "px", [
    ["black", `<img class="cover" src="${BG("orbit-02")}" style="height:auto;width:100%" /> ${fade("40%", "62%")}
      ${wm(80, 120, 170)} ${t("dec", 0, 126, 22, "EVERYDAY ORBIT / 02", "right:80px;left:auto")}
      ${tb("dec dim", 80, 780, 24, "EVERY DELIVERY APP RUNS ON GPS")} ${tb("disp", 80, 400, 132, "WE TRACK<br>EVERY THREAT<br>IN ORBIT.")}
      ${tb("body", 80, 220, 52, "So your pizza never gets stuck on “out for delivery”.", "width:900px;color:#eeece4;line-height:1.12")}`],
    ["black", `<img class="cover" src="${PH("europe-night")}" /> ${fade("15%", "75%")}
      ${wm(80, 120, 170)} ${t("dec", 0, 126, 22, "CAREERS / [JOBS]", "right:80px;left:auto")}
      ${tb("dec dim", 80, 640, 26, "WE'RE HIRING / MUNICH, ON SITE")} ${tb("disp", 80, 330, 150, "BUILD THE<br>SPACE<br>ARSENAL.")}
      ${tb("dec", 80, 200, 26, "OPEN ROLES / ARQUSAEROSPACE.COM/ROLES →")}`],
  ]],
  "linkedin-cover": [1584, 396, 1584, 396, "px", [
    ["black", `<img class="cover" src="${PH("med-night")}" style="object-position:center 62%" /> <div class="fade" style="inset:0;background:linear-gradient(270deg,rgba(19, 21, 20,.9),rgba(19, 21, 20,.5) 45%,rgba(19, 21, 20,.1) 80%)"></div>
      ${t("dec", 0, 64, 13, "SPAC2 / CAREERS / [JOBS]", "right:72px;left:auto")}
      ${t("disp", 0, 120, 76, "BUILD THE<br>SPACE ARSENAL.", "right:72px;left:auto;text-align:right")}
      ${tb("dec dim", 0, 60, 13, "WE'RE HIRING / ARQUSAEROSPACE.COM/ROLES", "right:200px;left:auto")} <img class="wm" src="${WM}" style="right:72px;bottom:58px;height:22px" />`],
  ]],
  "web-header": [1920, 480, 1920, 480, "px", [
    ["black", `<img class="cover" src="${PH("med-night")}" style="object-position:center 58%" /> <div class="fade" style="inset:0;background:linear-gradient(90deg,rgba(19, 21, 20,.92),rgba(19, 21, 20,.55) 42%,rgba(19, 21, 20,.05) 75%)"></div>
      ${wm(96, 72, 150)} ${t("dec", 0, 76, 15, "CAREERS / [JOBS]", "right:96px;left:auto")}
      ${tb("dec dim", 96, 220, 16, "SPAC2 / BASE MUNICH / [MUC]")} ${tb("disp", 96, 84, 104, "BUILD THE<br>SPACE ARSENAL.")}
      ${tb("dec", 0, 84, 15, "OPEN ROLES / ARQUSAEROSPACE.COM/ROLES →", "right:96px;left:auto")}`],
  ]],
  "share-image": [1200, 628, 1200, 628, "px", [
    ["black", `<img class="cover" src="${PH("med-night")}" style="object-position:40% 55%" /> ${fade("5%", "100%")}
      ${wm(64, 58, 130)} ${t("dec", 0, 62, 13, "NEWS / [ARQ]", "right:64px;left:auto")}
      ${tb("disp", 64, 110, 90, "HEADLINE IN<br>TWO LINES.")} ${tb("dec dim", 64, 58, 13, "ARQUSAEROSPACE.COM")}`],
  ]],
  presentation: [1920, 1080, 1920, 1080, "px", [
    ["black", `<img class="cover" src="${PH("europe-night")}" /> ${fade("0%", "100%")}
      ${wm(120, 100, 200)} ${t("dec", 0, 106, 20, "BASE MUNICH / [MUC]", "right:120px;left:auto")}
      ${tb("dec dim", 120, 480, 22, "PRESENTATION / DECEMBER 2026")} ${tb("disp", 120, 150, 150, "TITLE OF THE<br>PRESENTATION")}
      ${tb("body dim", 120, 100, 28, "Presenter name · Role")}`],
    ["bone", `${t("dec", 120, 110, 22, "SECTION")} ${t("disp", 120, 380, 360, "01")} ${tb("disp", 120, 140, 130, "SECTION TITLE")} ${wm(0, 110, 150, true, "right:120px;left:auto")}`],
    ["black", `${t("dec dim", 120, 110, 20, "01 / SECTION TITLE")} ${wm(0, 104, 120, false, "right:120px;left:auto")}
      ${t("disp", 120, 220, 84, "A SLIDE TITLE<br>THAT MAKES A POINT.")}
      ${t("body", 120, 470, 30, "One idea per slide. Say the point in the title,<br>then back it with two or three short lines.<br><br>— A first supporting line<br>— A second supporting line<br>— A third, if it earns its place", "color:#eeece4")}
      <img class="abs" src="${PH("smallsat-deploy")}" style="left:1080px;top:220px;width:720px;height:720px;object-fit:cover" />
      ${t("dec dim", 1080, 960, 16, "[01] CAPTION FOR THE IMAGE")}`],
    ["black", `${t("dec dim", 120, 110, 20, "02 / BY THE NUMBERS")} ${wm(0, 104, 120, false, "right:120px;left:auto")}
      ${t("disp", 120, 360, 220, "24/7")} ${t("disp", 720, 360, 220, "3")} ${t("disp", 1200, 360, 220, "450")}
      ${t("dec", 120, 620, 22, "WATCH ON ORBIT")} ${t("dec", 720, 620, 22, "PRODUCT LINES")} ${t("dec", 1200, 620, 22, "KM ALTITUDE")}
      ${t("body dim", 120, 680, 24, "Placeholder figure: replace.")} ${t("body dim", 720, 680, 24, "Placeholder figure: replace.")} ${t("body dim", 1200, 680, 24, "Placeholder figure: replace.")}`],
    ["bone", `${t("dec", 120, 110, 22, "ARQUS AEROSPACE / [ARQ]")} ${t("disp", 120, 300, 160, "WE FIGHT UP THERE.<br>SO NOTHING STOPS<br>DOWN HERE.")} ${wm(120, 920, 200, true)}`],
    ["black", `<img class="cover" src="${PH("sunrise-limb")}" /> ${fade("0%", "100%")}
      ${wm(120, 100, 200)} ${tb("disp", 120, 300, 140, "THANK YOU.")}
      ${tb("body", 120, 200, 30, "name@arqusaerospace.com · arqusaerospace.com", "color:#eeece4")} ${tb("dec dim", 120, 100, 20, "ARQUS GMBH · MUNICH")}`],
  ]],
  "business-card": [850, 550, 85, 55, "mm", [
    ["black", `${wm(70, 230, 300)} ${tb("dec dim", 70, 60, 16, "ORBITAL DEFENSE / BASE MUNICH / [MUC]")}`],
    ["bone", `${t("disp", 70, 70, 52, "NAME<br>SURNAME")} ${t("dec", 70, 200, 16, "ROLE / TEAM")}
      ${tb("body", 70, 120, 22, "name@arqusaerospace.com<br>+49 000 000 000")} ${tb("dec", 70, 60, 16, "ARQUSAEROSPACE.COM")} ${wm(0, 70, 130, true, "right:70px;left:auto")}`],
  ]],
  letterhead: [794, 1123, 210, 297, "mm", [
    ["sand", `${wm(72, 64, 120, true)} ${t("dec", 0, 68, 9, "ARQUS GMBH / [ARQ]", "right:72px;left:auto")}
      ${t("body", 72, 200, 11, "Recipient name<br>Company<br>Street and number<br>Postcode, City", "line-height:1.5")}
      ${t("body", 0, 200, 11, "Munich, 14 December 2026", "right:72px;left:auto")}
      ${t("disp", 72, 330, 22, "SUBJECT OF THE LETTER")}
      ${t("body", 72, 380, 11, "Dear …,<br><br>Body text goes here, set in Inter at 11 pt with generous leading. Keep it short and plain.<br><br>Kind regards,<br><br><br>Name Surname<br>Role", "width:650px;line-height:1.6")}
      <div class="rule" style="left:72px;right:72px;bottom:96px;height:1px"></div>
      ${tb("dec", 72, 60, 7.5, "ARQUS GMBH · MUNICH · ARQUSAEROSPACE.COM")} ${tb("dec", 0, 60, 7.5, "REGISTER AND VAT DETAILS: PLACEHOLDER", "right:72px;left:auto")}`],
  ]],
  "flight-tag": [3000, 420, 300, 42, "mm", [
    ["black", `<div class="abs" style="inset:0;background:#b3001b"></div><div class="abs" style="inset:22px;border:6px dashed rgba(255,255,255,.6)"></div>
      ${wm(300, 135, 520)} ${t("disp", 960, 105, 190, "REMOVE BEFORE FLIGHT", "color:#fff;letter-spacing:.02em;white-space:nowrap;font-size:150px;top:130px")}`],
    ["black", `<div class="abs" style="inset:30px;border:8px dashed rgba(255,255,255,.5)"></div> ${wm(420, 110, 620)} ${t("dec", 1280, 160, 100, "ORBITAL DEFENSE / [OD]", "color:#fff")}`],
  ]],
  "id-badge": [540, 860, 54, 86, "mm", [
    ["sand", `<div class="abs" style="left:0;right:0;top:0;height:200px;background:#131514"></div> ${wm(44, 76, 190)} ${t("dec", 0, 86, 16, "[MUC]", "right:44px;left:auto;color:#e1e0cc")}
      <div class="abs" style="left:44px;top:250px;width:190px;height:230px;background:#cfcdc0"></div>
      ${t("disp", 44, 520, 58, "NAME<br>SURNAME")} ${t("dec dim", 44, 650, 18, "RF ENGINEERING")}
      ${tb("dec", 44, 44, 16, "STAFF")} ${tb("dec", 0, 44, 16, "0042", "right:44px;left:auto")}`],
  ]],
  "brand-kit": [1920, 1080, 1920, 1080, "px", [
    ["black", `<img class="cover" src="${PH("europe-night")}" /> ${fade("0%", "100%")}
      ${wm(120, 100, 200)} ${t("dec", 0, 106, 20, "BRAND KIT / V1.0", "right:120px;left:auto")}
      ${tb("dec dim", 120, 330, 22, "ARQUS AEROSPACE / ORBITAL DEFENSE")} ${tb("disp", 120, 150, 170, "BRAND KIT")} ${tb("body dim", 120, 100, 26, "Logo, colour, type, voice and layout. Arqus GmbH · Munich")}`],
    ["black", `${t("dec dim", 120, 110, 20, "01 / LOGO")} ${t("disp", 120, 190, 90, "ONE WORDMARK.")}
      <div class="abs" style="left:120px;top:380px;width:820px;height:460px;background:#131514;border:1px solid rgba(225,224,204,.25)"></div> ${wm(330, 560, 400)}
      <div class="abs" style="left:980px;top:380px;width:820px;height:460px;background:#e1e0cc"></div> ${wm(1190, 560, 400, true)}
      ${t("body dim", 120, 880, 24, "Bone on black, or black on bone. Clear space on every side equals the height of the A. Never recolour, outline, stretch or add effects.")}`],
    ["black", `${t("dec dim", 120, 110, 20, "02 / COLOUR")} ${t("disp", 120, 190, 90, "BLACK AND BONE.")}
      ${[["#131514", "BLACK", "#131514 · 70%", "#e1e0cc", "1px solid rgba(225,224,204,.3)"], ["#e1e0cc", "BONE", "#E1E0CC · 20%", "#131514", "none"], ["#eeece4", "SAND", "#EEECE4 · 5%", "#131514", "none"], ["#8e9291", "GRAY", "#8E9291 · 4%", "#131514", "none"], ["#b3001b", "TAG RED", "#B3001B · FLIGHT TAGS ONLY", "#ffffff", "none"]].map(([c, n, s, fg, bd], i) =>
        `<div class="abs" style="left:${120 + i * 340}px;top:380px;width:320px;height:460px;background:${c};border:${bd};color:${fg}"><div class="dec" style="position:absolute;left:28px;bottom:64px;font-size:22px">${n}</div><div class="dec" style="position:absolute;left:28px;bottom:30px;font-size:14px;opacity:.7">${s}</div></div>`).join("")}
      ${t("body dim", 120, 880, 24, "No accent colour. The photo brings the colour; the type stays bone or black.")}`],
    ["black", `${t("dec dim", 120, 110, 20, "03 / TYPE")} ${t("disp", 120, 190, 90, "INTER, THREE WEIGHTS.")}
      ${t("disp", 120, 360, 150, "DISPLAY")} ${t("dec dim", 120, 530, 18, "INTER BOLD · CAPS · LINE HEIGHT 0.92 · TRACKING −3.5%")}
      ${t("body", 120, 620, 48, "Body copy is Inter Regular, sentence case.", "color:#eeece4")} ${t("dec dim", 120, 700, 18, "INTER REGULAR · LINE HEIGHT 1.35")}
      ${t("dec", 120, 790, 28, "DECORATIVE LABELS / [CODE]")} ${t("dec dim", 120, 840, 18, "INTER MEDIUM · CAPS · TRACKING 14% · BRACKETED CODES")}`],
    ["bone", `${t("dec", 120, 110, 20, "04 / VOICE")} ${t("disp", 120, 190, 90, "HARD LINE. DRY LINE.")}
      ${t("disp", 120, 380, 120, "WE FIGHT UP THERE.<br>SO NOTHING STOPS<br>DOWN HERE.")}
      ${t("body", 120, 800, 26, "One hard line about what we do up there, one dry line about what it keeps working down here.<br>Short sentences. No hype words. No third-party brand names. Every fact must be true.", "width:1500px")}`],
    ["black", `${t("dec dim", 120, 110, 20, "05 / LAYOUT")} ${t("disp", 120, 190, 90, "PHOTO ABOVE, TYPE BELOW.")}
      ${[["orbit-01", "EVERYDAY ORBIT"], ["dither-01", "DITHER"], ["contour-05", "CONTOUR"], ["web-06", "CONSTELLATION"]].map(([b, n], i) =>
        `<img class="abs" src="${BG(b)}" style="left:${120 + i * 430}px;top:340px;width:400px;height:566px;object-fit:cover" /><div class="dec dim abs" style="left:${120 + i * 430}px;top:926px;font-size:16px">${n}</div>`).join("")}`],
  ]],
};

const want = process.argv.slice(2);
fs.mkdirSync(here + "/pdf", { recursive: true });
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--allow-file-access-from-files"] });
for (const [name, [w, h, pw, ph, unit, pages]] of Object.entries(F)) {
  if (want.length && !want.includes(name)) continue;
  const pxW = unit === "mm" ? (pw / 25.4) * 96 : pw, pxH = unit === "mm" ? (ph / 25.4) * 96 : ph, k = pxW / w;
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=block" rel="stylesheet" />
<style>${css} @page { size: ${pxW}px ${pxH}px; margin: 0; } html, body { width: ${pxW}px; } .wrap { width: ${pxW}px; height: ${pxH}px; overflow: hidden; break-after: page; } .pg { width: ${w}px; height: ${h}px; transform: scale(${k}); }</style></head><body>
${pages.map(([cls, inner]) => `<div class="wrap"><div class="pg ${cls}">${inner}</div></div>`).join("\n")}
</body></html>`;
  fs.writeFileSync(`${here}/html/${name}.html`, html);
  const p = await b.newPage();
  await p.goto("file:///" + `${here}/html/${name}.html`, { waitUntil: "load", timeout: 180000 });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: `${here}/pdf/arqus-${name}.pdf`, width: `${pxW}px`, height: `${pxH}px`, printBackground: true, pageRanges: "" });
  await p.setViewport({ width: Math.ceil(pxW), height: Math.ceil(pxH) });
  await (await p.$(".wrap")).screenshot({ path: `${here}/preview/${name}.png` });
  await p.close();
  console.log(name, pages.length, "pages", `${pw}×${ph} ${unit}`);
}
await b.close();
