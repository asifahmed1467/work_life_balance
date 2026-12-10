// Visible-browser audit of every page: screenshots, console errors, failed requests,
// overflow, tap targets, axe (contrast and friends), internal links.
// Usage: node tests/walkthrough/audit.mjs [round-name] [route ...]
import { chromium, devices } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const BASE = "http://localhost:3000";
const here = path.dirname(fileURLToPath(import.meta.url));
const shots = path.join(here, "..", "screenshots");
mkdirSync(shots, { recursive: true });

const round = process.argv[2] ?? "r1";
const routes = process.argv.length > 3 ? process.argv.slice(3) : [
  "/", "/sleep", "/sleep/sounds", "/sleep/schedule", "/journal", "/guide", "/onboarding",
  "/more", "/balance", "/profile", "/nutrition", "/challenges", "/learn", "/about", "/privacy", "/disclaimer",
];
const stamp = () => new Date().toISOString().replace(/[-:]/g, "").slice(0, 15);
const viewports = {
  mobile: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } },
  desktop: { viewport: { width: 1440, height: 900 } },
};
// night = 1 AM, day = 10 AM (local)
const themes = { night: new Date(2026, 11, 11, 1, 0, 0), day: new Date(2026, 11, 11, 10, 0, 0) };

const report = [];
const links = new Set();
const browser = await chromium.launch({ headless: false, slowMo: 250 });

for (const [vp, ctxOpts] of Object.entries(viewports)) {
  for (const [theme, when] of Object.entries(themes)) {
    const context = await browser.newContext({ ...ctxOpts, baseURL: BASE });
    const page = await context.newPage();
    await page.clock.setFixedTime(when);
    let log = [];
    page.on("console", (m) => {
      if (["error", "warning"].includes(m.type())) log.push(`console.${m.type()}: ${m.text().slice(0, 400)}`);
    });
    page.on("pageerror", (e) => log.push(`pageerror: ${e.message.slice(0, 400)}`));
    page.on("response", (r) => { if (r.status() >= 400) log.push(`http ${r.status()} ${r.url()}`); });
    page.on("requestfailed", (r) => {
      const why = r.failure()?.errorText ?? "";
      if (!why.includes("ERR_ABORTED")) log.push(`requestfailed ${why} ${r.url()}`);
    });

    for (const route of routes) {
      log = [];
      const entry = { vp, theme, route };
      try {
        const res = await page.goto(route, { waitUntil: "load", timeout: 90_000 });
        entry.status = res?.status();
        await page.waitForTimeout(1800);
        const slug = `${round}-${vp}-${theme}-${route.replace(/\//g, "_").replace(/^_$/, "_home")}`;
        const file = `${slug}-${stamp()}.png`;
        await page.screenshot({ path: path.join(shots, file) });
        entry.shot = file;

        Object.assign(entry, await page.evaluate(() => {
          const de = document.documentElement;
          const visible = (el) => {
            const r = el.getBoundingClientRect();
            const s = getComputedStyle(el);
            return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0;
          };
          const small = [...document.querySelectorAll(
            "a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=radio],[role=switch],[role=slider],[role=checkbox],[role=tab]",
          )].filter((el) => {
            if (!visible(el) || el.closest("nextjs-portal")) return false;
            const target = el.closest("label") || (el.id && document.querySelector(`label[for="${el.id}"]`)) || el;
            const a = el.getBoundingClientRect(), b = target.getBoundingClientRect();
            return Math.max(a.width, b.width) < 47.5 || Math.max(a.height, b.height) < 47.5;
          }).map((el) => {
            const r = el.getBoundingClientRect();
            return `${el.tagName.toLowerCase()}${el.getAttribute("role") ? `[${el.getAttribute("role")}]` : ""} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40)}" ${Math.round(r.width)}x${Math.round(r.height)}`;
          });
          return {
            dark: de.classList.contains("dark"),
            overflowX: de.scrollWidth > de.clientWidth ? `${de.scrollWidth} > ${de.clientWidth}` : null,
            scrollH: de.scrollHeight, clientH: de.clientHeight,
            h1: [...document.querySelectorAll("h1")].map((h) => h.textContent.trim()),
            smallTargets: small,
            hrefs: [...document.querySelectorAll("a[href^='/']")].map((a) => a.getAttribute("href")),
            brokenImg: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
          };
        }));
        entry.hrefs.forEach((h) => links.add(h));
        delete entry.hrefs;

        if (entry.scrollH > entry.clientH + 4) {
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
          await page.waitForTimeout(500);
          const bottom = `${slug}-bottom-${stamp()}.png`;
          await page.screenshot({ path: path.join(shots, bottom) });
          entry.shotBottom = bottom;
          await page.evaluate(() => window.scrollTo(0, 0));
        }

        const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
        entry.axe = axe.violations.map((v) => ({
          id: v.id, impact: v.impact, n: v.nodes.length,
          nodes: v.nodes.slice(0, 4).map((n) => `${n.target.join(" ")} :: ${n.failureSummary?.split("\n")[1]?.trim()}`),
        }));
      } catch (e) {
        entry.error = e.message.slice(0, 500);
      }
      entry.log = [...new Set(log)];
      report.push(entry);
      console.log(`${vp} ${theme} ${route}: status=${entry.status} dark=${entry.dark} overflow=${entry.overflowX} small=${entry.smallTargets?.length} axe=${entry.axe?.map((a) => `${a.id}x${a.n}`).join(",")} log=${entry.log.length}${entry.error ? " ERROR " + entry.error : ""}`);
    }
    await context.close();
  }
}

const api = await browser.newContext({ baseURL: BASE });
const broken = [];
for (const href of links) {
  const r = await api.request.get(href, { timeout: 90_000 });
  if (r.status() >= 400) broken.push(`${r.status()} ${href}`);
}
console.log(`links checked: ${[...links].join(" ")}\nbroken: ${broken.join(", ") || "none"}`);
await browser.close();
writeFileSync(path.join(here, `${round}-report.json`), JSON.stringify({ report, broken }, null, 1));

const seen = new Map();
for (const e of report) {
  for (const l of e.log) seen.set(`LOG ${l}`, [...(seen.get(`LOG ${l}`) ?? []), `${e.vp}/${e.theme}${e.route}`]);
  for (const l of e.smallTargets ?? []) seen.set(`TAP ${l}`, [...(seen.get(`TAP ${l}`) ?? []), `${e.vp}/${e.theme}${e.route}`]);
  for (const a of e.axe ?? []) for (const n of a.nodes) seen.set(`AXE ${a.id} ${n}`, [...(seen.get(`AXE ${a.id} ${n}`) ?? []), `${e.vp}/${e.theme}${e.route}`]);
  if (e.overflowX) seen.set(`OVERFLOW ${e.overflowX} ${e.vp}${e.route}`, [e.theme]);
}
for (const [k, v] of seen) console.log(`${k}\n    at (${v.length}) ${v.slice(0, 4).join(" ")}`);
