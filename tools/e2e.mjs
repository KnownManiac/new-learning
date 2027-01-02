// End-to-end: dev login → watch L1 (simulated via ticks) → quiz → boss → map. Screens at phone/desktop.
import { chromium, devices } from "playwright";
const base = process.env.BASE ?? "http://localhost:3000"; const out = process.argv[2]; const mode = process.argv[3] ?? "phone";
const b = await chromium.launch();
const ctx = await b.newContext(mode === "phone" ? { ...devices["iPhone 14"] } : { viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("pageerror:", e.message.slice(0, 200)));
await page.goto(base + "/signin");
await page.evaluate(() => fetch("/api/auth/dev", { method: "POST" }));
const shot = async (n) => { await page.waitForTimeout(900); await page.screenshot({ path: `${out}/e2e-${mode}-${n}.png` }); console.log("shot", n); };
// simulate watching lesson 1
const dur = await page.evaluate(async () => (await (await fetch("/api/lesson/vector-plains")).json()).lesson.duration);
await page.evaluate(async (dur) => {
  let w = 0; for (let p = 0; p <= dur; p += 35) { w += 35; await fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lessonId: "vector-plains", type: "tick", pos: p, watched: w }) }); }
  const r = await fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lessonId: "vector-plains", type: "complete" }) });
  console.log(await r.text());
}, dur);
// quiz: answer correctly except Q2 (to see the Revise path)
async function run(kind, scope, path, wrongAt = -1) {
  await page.goto(base + path, { waitUntil: "networkidle" });
  if (kind === "boss") { await shot("boss-intro"); await page.click("text=Face the guardian"); }
  for (let k = 0; ; k++) {
    await page.waitForSelector("[role=radio]");
    const qid = await page.evaluate(async ([kind, scope, k]) => {
      const d = kind === "boss" ? (await (await fetch("/api/course")).json()).regions.find((r) => r.id === scope).boss.questions : (await (await fetch(`/api/lesson/${scope}`)).json()).lesson.quiz;
      return d[k].id;
    }, [kind, scope, k]);
    const ans = await page.evaluate(async ([kind, scope, qid]) => (await (await fetch("/api/quiz/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, scope, qid, choice: 0 }) })).json()).answer, [kind, scope, qid]);
    const pick = k === wrongAt ? (ans + 1) % 4 : ans;
    await page.locator("[role=radio]").nth(pick).click();
    await page.click("button:has-text('Check')");
    if (k === wrongAt) await shot(`${kind}-wrong`);
    await page.waitForSelector("button:has-text('Finish'), button:has-text('Continue')");
    const fin = await page.locator("button:has-text('Finish')").count();
    if (fin) { await page.click("button:has-text('Finish')"); break; }
    await page.click("button:has-text('Continue')");
  }
  await page.waitForTimeout(2500); await shot(`${kind}-result`);
}
await run("quiz", "vector-plains", "/quiz/vector-plains", 1);
await run("boss", "vector", "/boss/vector");
await page.goto(base + "/ml", { waitUntil: "networkidle" }); await page.waitForTimeout(1500); await shot("map-after");
await page.goto(base + "/review", { waitUntil: "networkidle" }); await page.waitForTimeout(800);
const due = await page.locator("text=Tap to reveal").count();
if (due) { await page.click("text=Tap to reveal"); await shot("review-flip"); }
await b.close();
