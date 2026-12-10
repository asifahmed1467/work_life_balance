// The three journeys from plan.md 7.3, MVP scope (no accounts, no push notifications).
// SLOWMO=200 npx playwright test --headed   to watch them.
// UNVERIFIED: not run since the latest source edits. Selectors were checked by reading
// the components only (browser automation is off for this round).
import { expect, test, type Page } from "@playwright/test";

/** Counts looping audio sources that are actually running. */
const audioSpy = () => {
  const w = window as unknown as { __loops: Set<AudioBufferSourceNode> };
  w.__loops = new Set();
  const { start, stop } = AudioBufferSourceNode.prototype;
  AudioBufferSourceNode.prototype.start = function (this: AudioBufferSourceNode, ...a) {
    if (this.loop) w.__loops.add(this);
    return start.apply(this, a);
  };
  AudioBufferSourceNode.prototype.stop = function (this: AudioBufferSourceNode, ...a) {
    w.__loops.delete(this);
    return stop.apply(this, a);
  };
};

const loops = (page: Page) =>
  page.evaluate(() => (window as unknown as { __loops: Set<unknown> }).__loops.size);

const button = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, exact: typeof name === "string" });

let errors: string[];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.addInitScript(audioSpy);
});

test.afterEach(() => {
  expect(errors, "console errors").toEqual([]);
});

test("A: 1 AM, two taps to wind down, then the timer stops the sound", async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 11, 1, 0, 0) });
  await page.goto("/");

  await page.getByRole("link", { name: "Help me sleep" }).click(); // tap 1
  await button(page, /Start · 5 minutes/).click(); // tap 2
  await expect(page.getByText("Step 1 of 5")).toBeVisible();

  await page.clock.runFor("02:05"); // breathing advances by itself
  await expect(page.getByRole("heading", { name: "Relax from head to toe" })).toBeVisible();
  await expect(page.getByText("Step 2 of 5")).toBeVisible();
  await page.clock.runFor("01:30"); // so does the body scan (90 seconds in the 5-minute plan)
  await page.getByRole("textbox", { name: "Your worries" }).fill("The report is due on Sunday.");
  await button(page, "Put it away").click();
  await page.clock.runFor("00:15"); // paper boat floats away

  await expect(page.getByRole("heading", { name: "Choose a sound" })).toBeVisible();
  await button(page, /Rain/).first().click();
  await expect.poll(() => loops(page)).toBeGreaterThan(0);

  await button(page, "Dim the screen").click();
  await expect(button(page, "Wake screen")).toBeVisible();

  await page.clock.fastForward("15:10"); // the 5-minute plan sets a 15-minute timer
  await expect.poll(() => loops(page)).toBe(0);

  await button(page, "Wake screen").click();
  await expect(page.getByRole("heading", { name: "Sweet dreams" })).toBeVisible();
});

test("B: first visit by day, quiz, then a saved bedtime", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 11, 10, 0, 0));
  await page.goto("/");

  await page.getByRole("link", { name: "Plan a better day" }).click();
  await page.getByLabel("Wake-up time").fill("06:30");
  await button(page, "Next").click();
  await button(page, "7.5 hours").click();
  await button(page, /Late-night scrolling/).click();
  await button(page, "Student").click();
  await button(page, "English").click();
  await expect(page.getByRole("heading", { name: /All set/ })).toBeVisible();

  await page.getByRole("link", { name: "Choose my bedtime" }).click();
  await expect(page.getByLabel("I want to wake up at")).toHaveValue("06:30");
  await page.getByRole("button", { name: /closest to your goal/ }).click();
  await expect(page.getByText(/Bedtime saved/)).toBeVisible();

  await page.reload();
  await expect(page.getByText(/Bedtime saved/)).toBeVisible();
});

test("C: morning check-in with a face and hours, then a tip", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 11, 8, 0, 0));
  await page.goto("/journal");

  await expect(page.getByRole("heading", { name: "How did you sleep?" })).toBeVisible();
  await button(page, "Poorly").click();
  await button(page, "Half an hour less").click();
  await button(page, "Save").click();

  await expect(page.getByText(/Saved\. Good morning/)).toBeVisible();
  await expect(page.getByText("Virtual wellness guide, not a licensed doctor")).toBeVisible();

  await page.reload();
  await expect(page.getByText(/Saved\. Good morning/)).toBeVisible();
});
