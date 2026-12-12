import { chromium } from "playwright";
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: Number(process.env.DSF || 1) });
for (const d of (process.argv[2] || "ABCD").split("")) {
  await page.goto(`file://${process.cwd()}/mock.html?d=${d}`);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `shots/${d}.png` });
  console.log("shot", d);
}
await browser.close();
