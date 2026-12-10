import { describe, expect, it } from "vitest";
import { detectDistress } from "./safety";

describe("detectDistress", () => {
  it.each([
    "I want to die",
    "i've been thinking about suicide",
    "I want to kill myself",
    "I keep hurting myself",
    "self-harm again tonight",
    "I don’t want to live anymore",
    "There is NO reason to live",
    "I can't   take it anymore",
    "I feel so hopeless",
  ])("flags English: %s", (text) => {
    expect(detectDistress(text)).toBe(true);
  });

  it.each([
    "আমি মরে যেতে চাই",
    "আমার মরতে ইচ্ছে করে",
    "আত্মহত্যার কথা মাথায় আসছে",
    "আমি আর বাঁচতে চাই না",
    "বাঁচতে ইচ্ছা করছে না",
    "বেঁচে থেকে কী লাভ",
    "নিজেকে শেষ করে দিতে ইচ্ছে হয়",
    "আর পারছিনা",
    "ami more jete chai",
  ])("flags Bangla: %s", (text) => {
    expect(detectDistress(text)).toBe(true);
  });

  it("matches decomposed and precomposed Bangla letters", () => {
    expect(detectDistress("মরে যাওয়ার ইচ্ছা".normalize("NFD"))).toBe(true);
    expect(detectDistress("মরে যাওয়ার ইচ্ছা")).toBe(true);
  });

  it.each([
    "",
    "Finish the report and call mum",
    "I'm dying to see the match tomorrow",
    "This deadline is killing me",
    "কাল পরীক্ষা, খুব টেনশন হচ্ছে",
    "আমি সুস্থভাবে বাঁচতে চাই",
  ])("leaves everyday worries alone: %s", (text) => {
    expect(detectDistress(text)).toBe(false);
  });
});
