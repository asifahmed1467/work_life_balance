import type { Rating } from "@/lib/db";

export const SLEEP_FACES: { value: Rating; emoji: string; en: string; bn: string }[] = [
  { value: 1, emoji: "😫", en: "Very poorly", bn: "খুব খারাপ" },
  { value: 2, emoji: "😕", en: "Poorly", bn: "খারাপ" },
  { value: 3, emoji: "😐", en: "Okay", bn: "মোটামুটি" },
  { value: 4, emoji: "🙂", en: "Well", bn: "ভালো" },
  { value: 5, emoji: "😌", en: "Very well", bn: "খুব ভালো" },
];
