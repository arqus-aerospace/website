// node art.mjs — renders every #id in art.html to art/<id>.png (transparent where the artwork is).
import puppeteer from "puppeteer-core";
import path from "node:path";
const here = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, "$1");
const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--allow-file-access-from-files"] });
const p = await b.newPage();
await p.setViewport({ width: 3200, height: 2200 });
await p.goto("file:///" + path.join(here, "art.html").replace(/\\/g, "/"), { waitUntil: "networkidle0" });
await p.evaluate(() => document.fonts.ready);
for (const id of await p.$$eval(".a", els => els.map(e => e.id))) {
  await (await p.$("#" + id)).screenshot({ path: path.join(here, "art", id + ".png"), omitBackground: true });
  console.log(id);
}
await b.close();
