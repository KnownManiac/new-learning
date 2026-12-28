// node tools/tutortest.mjs <lesson> <t> "<question>" <outprefix>
import { chromium } from "playwright";
const [, , lesson, t, q, out] = process.argv;
const B = process.env.BASE ?? "http://localhost:3000";
const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
page.on("pageerror", (e) => console.log("pageerror:", e.message.slice(0, 200)));
await page.goto(`${B}/signin`);
await page.evaluate(() => fetch("/api/auth/dev", { method: "POST" }));
await page.goto(`${B}/learn/${lesson}`, { waitUntil: "networkidle" });
await page.evaluate((t) => { const v = document.querySelector("video"); v.currentTime = Number(t); }, t);
await page.waitForTimeout(1500);
const t0 = Date.now();
await page.fill("aside textarea", q);
await page.click("aside button:has-text('Ask')");
let first = 0;
for (let k = 0; k < 90; k++) {
  await page.waitForTimeout(1000);
  const n = await page.locator("video ~ svg path, video ~ svg text").count();
  if (n && !first) { first = (Date.now() - t0) / 1000; console.log("first mark at", first, "s"); await page.screenshot({ path: `${out}-a.png` }); }
  if (first && k === Math.round(first) + 6) await page.screenshot({ path: `${out}-b.png` });
  const busy = await page.locator("aside button[aria-label=Stop]").count();
  if (!busy && k > 5) break;
}
await page.waitForTimeout(8000);
await page.screenshot({ path: `${out}-c.png` });
console.log("total", (Date.now() - t0) / 1000, "s");
console.log((await page.locator("aside").innerText()).slice(0, 1500));
await b.close();
