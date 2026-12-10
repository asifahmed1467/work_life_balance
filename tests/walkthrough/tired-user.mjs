// A tired user at 1 AM, in a visible browser. Clicks through every flow, takes
// screenshots, and prints what it observed. Usage: node tests/walkthrough/tired-user.mjs [round] [mobile|desktop]
import { chromium, devices } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const shots = path.join(here, "..", "screenshots");
mkdirSync(shots, { recursive: true });
const round = process.argv[2] ?? "r2";
const which = process.argv[3] ? [process.argv[3]] : ["mobile", "desktop"];
const stamp = () => new Date().toISOString().replace(/[-:]/g, "").slice(0, 15);
const browser = await chromium.launch({ headless: false, slowMo: 250 });

// Count looping audio sources that are actually running.
const audioSpy = () => {
  window.__loops = new Set();
  const { start, stop } = AudioBufferSourceNode.prototype;
  AudioBufferSourceNode.prototype.start = function (...a) { if (this.loop) window.__loops.add(this); return start.apply(this, a); };
  AudioBufferSourceNode.prototype.stop = function (...a) { window.__loops.delete(this); return stop.apply(this, a); };
};

for (const vp of which) {
  const mobile = vp === "mobile";
  const context = await browser.newContext({
    ...(mobile ? { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } : { viewport: { width: 1440, height: 900 } }),
    baseURL: "http://localhost:3000",
  });
  await context.addInitScript(audioSpy);
  // The Next.js dev-tools bubble sits on top of the "Home" tab on phones; it does not exist in production.
  await context.addInitScript(() => document.addEventListener("DOMContentLoaded", () => {
    const style = document.createElement("style");
    style.textContent = "nextjs-portal{display:none!important}";
    document.head.appendChild(style);
  }));
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  await page.clock.install({ time: new Date(2026, 11, 11, 1, 0, 0) });
  page.on("console", (m) => { if (["error", "warning"].includes(m.type())) console.log(`  [console.${m.type()}] ${page.url()} ${m.text().includes("hydrat") ? m.args().length + " " + m.text() : m.text().slice(0, 600)}`); });
  page.on("pageerror", (e) => console.log(`  [pageerror] ${page.url()} ${e.message.slice(0, 600)}`));
  page.on("response", (r) => { if (r.status() >= 400) console.log(`  [http ${r.status()}] ${r.url()}`); });

  const press = (locator) => (mobile ? locator.tap() : locator.click());
  const button = (name, opts = {}) => page.getByRole("button", { name, exact: typeof name === "string", ...opts });
  const link = (name) => page.getByRole("link", { name });
  const loops = () => page.evaluate(() => window.__loops.size);
  const say = (msg) => console.log(`${vp}: ${msg}`);

  async function shot(name, { axe = true } = {}) {
    await page.waitForTimeout(900);
    const file = `${round}-${vp}-flow-${name}-${stamp()}.png`;
    await page.screenshot({ path: path.join(shots, file) });
    const info = await page.evaluate(() => {
      const de = document.documentElement;
      const small = [...document.querySelectorAll("a[href],button,input:not([type=hidden]),textarea,summary,[role=button]")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 1 && r.height > 1 && !el.closest("nextjs-portal") && (r.width < 47.5 || r.height < 47.5);
        })
        .map((el) => { const r = el.getBoundingClientRect(); return `${(el.getAttribute("aria-label") || el.textContent).trim().slice(0, 30)} ${Math.round(r.width)}x${Math.round(r.height)}`; });
      return { over: de.scrollWidth > de.clientWidth ? de.scrollWidth : 0, small, h: de.scrollHeight, vh: de.clientHeight };
    });
    let bad = [];
    if (axe) {
      const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      bad = result.violations.map((v) => `${v.id}x${v.nodes.length} ${v.nodes.slice(0, 2).map((n) => `${n.target.join(" ")} :: ${n.failureSummary?.split("\n")[1]?.trim()}`).join(" | ")}`);
    }
    say(`shot ${file} scroll=${info.h}/${info.vh}${info.over ? ` OVERFLOW-X ${info.over}` : ""}${info.small.length ? ` SMALL[${info.small.join("; ")}]` : ""}${bad.length ? ` AXE ${bad.join(" || ")}` : ""}`);
  }

  page.on("crash", () => say("PAGE CRASHED"));
  async function step(name, fn) {
    if (process.env.STEPS && !new RegExp(process.env.STEPS).test(name)) return;
    say(`--- ${name}`);
    try { await fn(); } catch (e) {
      say(`FAILED ${name}: ${e.message.split("\n").slice(0, 8).join(" / ")}`);
      await shot(`FAILED-${name.replace(/\W+/g, "-")}`, { axe: false }).catch(() => {});
    }
  }

  await step("help me sleep", async () => {
    await page.goto("/", { timeout: 90_000 });
    await shot("home");
    await press(link("Help me sleep"));
    await page.waitForURL("**/sleep");
    await button(/Start · 5 minutes/).waitFor();
    await shot("sleep-start");
  });

  await step("wind-down", async () => {
    await press(button(/Start · 5 minutes/));
    await page.getByText("Step 1 of 5").waitFor();
    await shot("wd-breathe");
    const seen = [];
    for (let i = 0; i < 20; i++) {
      await page.clock.runFor(1000);
      const l = await page.locator("p[aria-live=polite]").first().textContent();
      if (seen.at(-1)?.[0] !== l) seen.push([l, i]);
    }
    say(`breathing phases (label, second): ${JSON.stringify(seen)}`);
    await page.clock.runFor(105_000);
    await page.getByRole("heading", { name: "Relax from head to toe" }).waitFor();
    say("breathing auto-advanced to the body scan after 2 min");
    await shot("wd-scan");
    await page.clock.runFor(90_000);
    await page.getByRole("heading", { name: "What's on your mind?" }).waitFor();
    say("body scan auto-advanced to brain dump after 90 s");
    await shot("wd-dump");
    await page.getByRole("textbox", { name: "Your worries" }).fill("The report is due on Sunday and I have not started it. Also rent.");
    await shot("wd-dump-filled", { axe: false });
    await press(button("Put it away"));
    await page.waitForTimeout(1200);
    await shot("wd-boat", { axe: false });
    await page.clock.runFor(12_000);
    await page.getByRole("heading", { name: "Choose a sound" }).waitFor();
    say("boat finished, on sound step");
    await shot("wd-sound");
    await press(button(/Rain/).first());
    await press(button(/Ocean/).first());
    await page.waitForTimeout(2500);
    say(`audio loops running: ${await loops()}`);
    await shot("wd-sound-playing");
    await press(button("Dim the screen"));
    await page.clock.runFor(30_000);
    await shot("wd-fade-mid", { axe: false });
    await page.clock.runFor(35_000);
    // CSS animations ignore the fake clock, so jump the fade to its end.
    await page.evaluate(() => document.getAnimations().forEach((a) => a.effect?.target?.closest?.("[role=dialog]") && a.finish()));
    await shot("wd-fade-black", { axe: false });
    say(`loops after fade: ${await loops()}`);
    await page.clock.fastForward("15:00");
    await page.waitForTimeout(2000);
    say(`loops after 15 min timer: ${await loops()}`);
    await press(button("Wake screen"));
    await page.getByRole("heading", { name: "Sweet dreams" }).waitFor();
    await shot("wd-done");
  });

  await step("sounds page and leaving while playing", async () => {
    await page.goto("/sleep/sounds");
    await page.getByRole("heading", { name: "Sleep sounds" }).waitFor();
    await shot("sounds");
    await press(button(/Brown noise/).first());
    await press(button(/Soft piano/).first());
    await press(button(/Forest/).first());
    await press(button("15 min"));
    await page.waitForTimeout(2000);
    say(`loops: ${await loops()}`);
    await shot("sounds-playing");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await shot("sounds-playing-bottom", { axe: false });
    for (const [name, url] of [["Home", "/"], ["Journal", "/journal"], ["Guide", "/guide"], ["More", "/more"]]) {
      await press(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name }));
      await page.waitForURL((u) => u.pathname === url);
      await page.waitForTimeout(800);
      say(`on ${url}: loops=${await loops()} stopControl=${await button("Stop sound").count()}`);
      await shot(`playing-on-${name}`, { axe: false });
    }
    await press(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Sleep" }));
    await press(button("Stop sound"));
    await page.waitForTimeout(2000);
    say(`loops after Stop sound: ${await loops()}`);
  });

  await step("journal evening", async () => {
    await page.goto("/journal");
    await page.getByRole("heading", { name: "How is your mood?" }).waitFor();
    say("1 AM defaults to evening tab");
    await shot("journal-evening");
    await press(button(/Low/).first());
    await press(button("Low"));
    await press(button("Quite a lot"));
    await shot("journal-evening-q4", { axe: false });
    await press(button("3 to 4 hours"));
    await page.getByText("Noted. Thank you for checking in").waitFor();
    await shot("journal-evening-saved");
  });

  await step("journal morning", async () => {
    if (!page.url().includes("journal")) await page.goto("/journal");
    await press(button(/Morning/));
    await page.getByRole("heading", { name: "How did you sleep?" }).waitFor();
    await shot("journal-morning");
    await press(button("Poorly"));
    await press(button("Half an hour less"));
    await press(button("Half an hour less"));
    await shot("journal-hours", { axe: false });
    await press(button("Save"));
    await page.getByText("Saved. Good morning").waitFor();
    await shot("journal-morning-saved");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await shot("journal-heatmap");
    await page.reload();
    await press(button(/Morning/));
    await page.getByText("Saved. Good morning").waitFor();
    say("morning check-in persisted after reload");
  });

  await step("onboarding", async () => {
    await page.goto("/onboarding");
    await page.getByRole("heading", { name: /wake up/ }).waitFor();
    await shot("ob-1");
    await page.getByLabel("Wake-up time").fill("06:30");
    await press(button("Next"));
    await shot("ob-2", { axe: false });
    await press(button("7.5 hours"));
    await shot("ob-3");
    await press(button(/Late-night scrolling/));
    await press(button("Back"));
    say(`back keeps choice: pressed=${await button(/Late-night scrolling/).getAttribute("aria-pressed")}`);
    await press(button(/Late-night scrolling/));
    await shot("ob-4", { axe: false });
    await press(button("Student"));
    await shot("ob-5");
    await press(button("English"));
    await page.getByText("All set").waitFor();
    await shot("ob-done");
  });

  await step("schedule", async () => {
    await press(link("Choose my bedtime"));
    await page.waitForURL("**/sleep/schedule");
    await page.getByRole("heading", { name: "Your sleep schedule" }).waitFor();
    say(`wake prefilled: ${await page.getByLabel("I want to wake up at").inputValue()}`);
    await shot("schedule");
    await press(page.getByRole("listitem").getByRole("button").filter({ hasText: "closest to your goal" }));
    await page.getByText(/Bedtime saved/).waitFor();
    say(await page.getByText(/Bedtime saved/).textContent());
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await shot("schedule-saved");
  });

  await step("guide", async () => {
    await press(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Guide" }));
    await page.waitForURL("**/guide");
    await button("Another gentle tip").waitFor();
    await shot("guide");
    for (let i = 0; i < 3; i++) await press(button("Another gentle tip"));
    await press(page.getByText("Need to talk to someone?"));
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await shot("guide-help");
  });

  await step("crisis words in brain dump", async () => {
    await page.goto("/sleep");
    await press(button(/Start · 10 minutes/));
    await press(button("Next"));
    await page.getByRole("heading", { name: "Relax from head to toe" }).waitFor();
    await press(button("Skip"));
    await page.getByRole("textbox", { name: "Your worries" }).fill("I just want to die");
    await press(button("Put it away"));
    await page.getByRole("heading", { name: "That sounds really hard" }).waitFor();
    await shot("crisis");
  });

  await step("double tap and back button", async () => {
    await page.goto("/");
    await press(link("Help me sleep"));
    await press(button(/Start · 5 minutes/));
    await press(button("Next"));
    await press(button("Skip"));
    await page.getByRole("heading", { name: "What's on your mind?" }).waitFor();
    await page.goBack();
    await page.waitForTimeout(1000);
    say(`browser Back from brain dump goes to ${new URL(page.url()).pathname}`);
  });

  await step("bangla", async () => {
    await page.goto("/onboarding");
    for (let i = 0; i < 4; i++) await press(button("Skip"));
    await press(button("বাংলা"));
    await page.getByText("সব ঠিক আছে").waitFor();
    await shot("bn-ob-done", { axe: false });
    for (const route of ["/", "/sleep", "/sleep/sounds", "/sleep/schedule", "/journal", "/guide"]) {
      await page.goto(route);
      await page.waitForTimeout(1200);
      await shot(`bn${route.replace(/\//g, "_")}`, { axe: false });
    }
    say(`html lang=${await page.locator("html").getAttribute("lang")}`);
  });

  await context.close();
}
await browser.close();
