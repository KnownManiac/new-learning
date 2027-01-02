// Map movement + encounters test. node tools/journey.mjs <outdir> [phone|desk]
import { chromium, devices } from "playwright";
const out = process.argv[2], mode = process.argv[3] ?? "desk", base = process.env.BASE ?? "http://localhost:3000";
const b = await chromium.launch();
const ctx = await b.newContext(mode === "phone" ? { ...devices["iPhone 14"] } : { viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("pageerror:", e.message.slice(0, 200)));
page.on("console", (m) => { if (m.type() === "error") console.log("console:", m.text().slice(0, 160)); });
const shot = (n) => page.screenshot({ path: `${out}/j-${mode}-${n}.png` });
await page.goto(base + "/signin");
await page.evaluate(() => fetch("/api/auth/dev", { method: "POST" }));
await page.evaluate(() => fetch("/api/dev/seed?cleared=2", { method: "POST" }));
await page.goto(base + "/ml", { waitUntil: "networkidle" }); await page.waitForTimeout(2500);
await shot("1-before");
await page.evaluate(() => fetch("/api/dev/seed?cleared=3", { method: "POST" }));
await page.goto(base + "/ml", { waitUntil: "networkidle" });
await page.waitForTimeout(1600); await shot("2-walking");
await page.waitForTimeout(3500); await shot("3-arrived");
await page.goto(base + "/encounter?mode=ambush&region=attention&next=%2Flearn%2Fattention-citadel", { waitUntil: "networkidle" }); await page.waitForTimeout(1200);
await shot("4-ambush");
await page.click("text=Raise the lantern"); await page.waitForTimeout(1500); await shot("5-creature");
await page.waitForTimeout(2200); await page.click("button:has-text('Reveal')"); await page.waitForTimeout(800); await shot("6-revealed");
for (let k = 0; k < 6; k++) {
  const r = await page.locator("button:has-text('Got it')").count();
  if (!r) { await page.waitForTimeout(3200); const rv = await page.locator("button:has-text('Reveal')").count(); if (!rv) break; await page.click("button:has-text('Reveal')"); await page.waitForTimeout(500); }
  await page.click(k === 0 ? "button:has-text('Lost it')" : "button:has-text('Got it')"); await page.waitForTimeout(900);
  if (await page.locator("text=The path is clear, text=wait deeper").count()) break;
}
await page.waitForTimeout(1500); await shot("7-end");
await b.close();
