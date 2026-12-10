// Quick check of the wind-down sound step: does the now-playing bar hide controls?
import { chromium, devices } from "@playwright/test";
import { fileURLToPath } from "node:url";
import path from "node:path";

const shots = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "screenshots");
const stamp = () => new Date().toISOString().replace(/[-:]/g, "").slice(0, 15);
const browser = await chromium.launch({ headless: false, slowMo: 200 });
for (const [vp, opts] of Object.entries({
  mobile: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } },
  desktop: { viewport: { width: 1440, height: 900 } },
})) {
  const context = await browser.newContext({ ...opts, baseURL: "http://localhost:3000" });
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  page.on("console", (m) => m.type() === "error" && console.log(`${vp} console.error ${m.text().slice(0, 300)}`));
  try {
    await page.goto("/sleep", { timeout: 60_000 });
    await page.getByRole("button", { name: /Start · 5 minutes/ }).click();
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await page.getByRole("heading", { name: "Relax from head to toe" }).waitFor();
    await page.getByRole("button", { name: "Skip", exact: true }).click(); // body scan
    await page.getByRole("heading", { name: "What's on your mind?" }).waitFor();
    await page.getByRole("button", { name: "Skip", exact: true }).click(); // brain dump
    await page.getByRole("button", { name: /Rain/ }).first().click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(shots, `r6-${vp}-sound-step-${stamp()}.png`) });
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(shots, `r6-${vp}-sound-step-bottom-${stamp()}.png`) });
    // At the bottom of the page, is anything still covered by another element?
    const covered = await page.evaluate(() =>
      [...document.querySelectorAll("main button")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          if (r.bottom > innerHeight || r.top < 0) return false;
          const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return hit && !el.contains(hit) && !hit.closest("nextjs-portal");
        })
        .map((el) => el.textContent.trim() || el.getAttribute("aria-label")),
    );
    console.log(`${vp} covered at bottom: ${JSON.stringify(covered)}`);
    await page.getByRole("button", { name: "Dim the screen" }).click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(shots, `r6-${vp}-fade-${stamp()}.png`) });
    await page.keyboard.press("Escape");
    await page.getByRole("heading", { name: "Sweet dreams" }).waitFor();
    await page.screenshot({ path: path.join(shots, `r6-${vp}-done-${stamp()}.png`) });
    console.log(`${vp} fade and Escape OK`);
  } catch (e) {
    console.log(`${vp} FAILED ${e.message.split("\n").slice(0, 4).join(" / ")}`);
  }
  await context.close();
}
await browser.close();
