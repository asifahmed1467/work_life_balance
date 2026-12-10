// Unlock rules for the night skies. React's two hooks are replaced so the module's
// hooks can be called as plain functions (imported under plain names).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearSkyThemes,
  setSkyTheme,
  SKY_THEME_KEY,
  SKY_THEMES,
  SKY_UNLOCKED_KEY,
  unlockSkies,
  useSkyTheme as skyTheme,
  useUnlockedSkies as unlockedSkies,
} from "@/components/animations/skyTheme";
import { fakeStorage } from "./fake-storage";

vi.mock("react", () => ({
  useMemo: (make: () => unknown) => make(),
  useSyncExternalStore: (_subscribe: unknown, snapshot: () => unknown) => snapshot(),
}));

const unlocked = () => [...unlockedSkies()];

beforeEach(() => vi.stubGlobal("localStorage", fakeStorage()));
afterEach(() => vi.unstubAllGlobals());

describe("sky themes", () => {
  it("open after 3, 7 and 14 nights", () => {
    expect(SKY_THEMES.map((t) => [t.id, t.nights])).toEqual([
      ["default", 0],
      ["rain", 3],
      ["aurora", 7],
      ["sundarbans", 14],
    ]);
    unlockSkies(2);
    expect(unlocked()).toEqual(["default"]);
    unlockSkies(3);
    expect(unlocked()).toEqual(["default", "rain"]);
    unlockSkies(14);
    expect(unlocked()).toEqual(["default", "rain", "aurora", "sundarbans"]);
  });

  it("never takes a sky away after a broken streak", () => {
    unlockSkies(7);
    unlockSkies(0);
    expect(unlocked()).toEqual(["default", "rain", "aurora"]);
    expect(localStorage.getItem(SKY_UNLOCKED_KEY)).toBe('["rain","aurora"]');
  });

  it("uses a chosen sky only if it is unlocked and known", () => {
    setSkyTheme("aurora");
    expect(skyTheme()).toBe("default");
    unlockSkies(7);
    expect(skyTheme()).toBe("aurora");
    localStorage.setItem(SKY_THEME_KEY, "volcano");
    expect(skyTheme()).toBe("default");
  });

  it("forgets the choice when the default is picked", () => {
    unlockSkies(3);
    setSkyTheme("rain");
    setSkyTheme("default");
    expect(localStorage.getItem(SKY_THEME_KEY)).toBeNull();
  });

  it.each(["not json", "{}", '["volcano",5]'])("falls back to the default for damaged data %s", (raw) => {
    localStorage.setItem(SKY_UNLOCKED_KEY, raw);
    expect(unlocked()).toEqual(["default"]);
  });

  it("clears every sky key", () => {
    localStorage.setItem("unwind-theme", "night");
    unlockSkies(3);
    setSkyTheme("rain");
    clearSkyThemes();
    expect(unlocked()).toEqual(["default"]);
    expect(localStorage.length).toBe(1);
  });
});
