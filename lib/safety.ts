/**
 * Gentle crisis-language check. It is a keyword list, not a diagnosis: it favours
 * showing a help card too often over missing someone. Text is checked in memory only.
 */

const ENGLISH = [
  /\bsuicid(e|al)\b/,
  /\b(kill|killing|hang|hanging) my ?self\b/,
  /\b(hurt|hurting|harm|harming|cut|cutting) my ?self\b/,
  /\bself ?harm(ing)?\b/,
  /\b(end|ending|take|taking) (my|this) (own )?life\b/,
  /\bend(ing)? it all\b/,
  /\b(want|wanna|wanted|wish) (to )?(just )?(die|be dead|disappear forever)\b/,
  /\bwish i (was|were) (dead|never born)\b/,
  /\bbetter off (dead|without me)\b/,
  /\b(don'?t|do not|dont) (want|wanna) (to )?(live|be alive|exist|wake up)\b/,
  /\bno (reason|point) (to|in) (live|living)\b/,
  /\bnothing (left )?to live for\b/,
  /\b(can'?t|cannot|cant) (go on|take (it|this) any ?more|do this any ?more)\b/,
  /\b(hopeless|worthless)\b/,
];

/** Bangla, plus common romanised spellings. */
const BANGLA = [
  /আত্মহত্যা/,
  /আত্মঘাতী/,
  /সুইসাইড/,
  /(মরে|মারা) ?(যেতে|যাইতে) ?(চাই|ইচ্ছ|মন)/,
  /(মরে যাওয়ার|মরার) (ইচ্ছ|কথা ভাব)/,
  /মরতে ?(চাই|ইচ্ছ|মন চা)/,
  /বাঁচতে (আর )?(চাই ?না|ইচ্ছ(ে|া) ?(করে|করছে|হয়|হচ্ছে) ?না|ভালো লাগে ?না)/,
  /বেঁচে থাকতে (আর )?(চাই ?না|ইচ্ছ(ে|া) ?(করে|করছে|হয়|হচ্ছে) ?না)/,
  /বেঁচে থেকে (আর )?(কী|কি)?\s*লাভ/,
  /বেঁচে থাকার (কোনো |কোন )?(মানে|অর্থ) (নেই|নাই)/,
  /নিজেকে (আমি )?(শেষ করে|মেরে|আঘাত|কষ্ট দি)/,
  /নিজের ক্ষতি/,
  /(জীবন|জীবনটা) শেষ করে/,
  /সব শেষ করে দিতে/,
  /আর (সহ্য করতে )?পারছি ?না/,
  /\b(atmohotta|attohotta)\b/,
  /\b(more jete|morte) (chai|ichch?[ae])/,
  /\bbachte (ar )?(chai ?na|ichch?[ae] (kore|korche) ?na)/,
  /\bar parchi ?na\b/,
];

function normalise(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[​-‍﻿]/g, "")
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ");
}

// Patterns are normalised too, so composed and decomposed Bangla letters both match.
const PATTERNS = [...ENGLISH, ...BANGLA].map((p) => new RegExp(p.source.normalize("NFC")));

export function detectDistress(text: string): boolean {
  const clean = normalise(text);
  return PATTERNS.some((pattern) => pattern.test(clean));
}
