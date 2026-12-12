// usage: node tools/shoot.mjs <path> <out.png> [phone|desk] [waitMs]
import { chromium, devices } from "playwright";
const [, , path = "/", out = "shot.png", mode = "desk", wait = "1500"] = process.argv;
const base = process.env.BASE ?? "http://localhost:3100";
const browser = await chromium.launch();
const ctx = await browser.newContext(mode === "phone" ? { ...devices["iPhone 14"] } : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.on("console", (m) => { if (m.type() === "error") console.log("console:", m.text().slice(0, 300)); });
page.on("pageerror", (e) => console.log("pageerror:", e.message.slice(0, 300)));
await page.goto(base + "/signin");
await page.evaluate(() => fetch("/api/auth/dev", { method: "POST" }));
await page.goto(base + path, { waitUntil: "networkidle" });
await page.waitForTimeout(Number(wait));
if (process.env.ACTION) await eval(`(async () => { ${process.env.ACTION} })()`);
await page.screenshot({ path: out });
await browser.close();
console.log("saved", out);
