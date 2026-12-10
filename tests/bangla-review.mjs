// Writes tests/BANGLA_REVIEW.md from the source files. Run from the project root:
//   node tests/bangla-review.mjs
import { readFileSync, writeFileSync } from "node:fs";
import ts from "typescript";

const BENGALI = /[ঀ-৿]/;

const PAGES = [
  ["/more", ["components/features/More.tsx"]],
  ["/sleep: wind-down (including body scan)", ["components/features/WindDown.tsx", "lib/body-scan.ts", "components/animations/ScreenFade.tsx"]],
  ["Sounds and sleep timer", ["components/audio/store.ts", "components/audio/SoundMixer.tsx", "components/audio/SleepTimer.tsx"]],
  ["/sleep/schedule: bedtime reminder", ["components/features/BedtimeReminder.tsx"]],
  ["Notifications (reminder and focus timer)", ["components/features/BackgroundTasks.tsx"]],
  ["/journal: wind-down moon and sky themes", ["components/features/Streak.tsx", "components/animations/ThemePicker.tsx"]],
  ["/balance", ["components/features/Balance.tsx", "components/features/balance/FocusTimer.tsx", "components/features/balance/Shutdown.tsx", "components/features/balance/Wheel.tsx", "lib/balance.ts"]],
  ["/nutrition", ["components/features/Nutrition.tsx"]],
  ["/challenges", ["components/features/Challenges.tsx", "content/challenges.ts", "components/animations/MoonPhase.tsx"]],
  ["/learn and /learn/[slug]", ["components/features/Learn.tsx", "content/articles.ts"]],
  ["Shared: support card (/learn/night-anxiety and wind-down)", ["components/features/HelpCard.tsx"]],
  ["Shared: bottom bar and settings button", ["components/layout/AppShell.tsx"]],
];

// Layout notes, keyed by "file name|English". All estimated from the code for a 360px screen, not seen.
const OVERFLOW = {
  "Nutrition.tsx|Add a glass": "Overflow risk (estimated): one line only, shares the row with Undo, about 125px for the text.",
  "Nutrition.tsx|Undo": "Shares one row with \"Add a glass\": check the pair (estimated).",
  "Balance.tsx|Detox challenges": "Tight (estimated): a third-width tile, about 75px for the text. The English word \"challenges\" barely fits.",
  "Balance.tsx|Eat for sleep": "Third-width tile on /balance: wraps to two lines (estimated).",
  "AppShell.tsx|Balance": "Bottom bar, one of five columns, about 70px (estimated to fit).",
  "balance.ts|Family and friends": "About 115px beside the - and + buttons: wraps to two lines (estimated).",
};

// Wording a reader may want to look at. These are questions, not corrections.
const ASK = {
  "Most adults do best with 7 hours or more. Teenagers usually need 8 to 10. Some people need a bit more than others.":
    "Check grammar: \"প্রাপ্তবয়স্কের ... ভালো থাকে\".",
  "Write tomorrow's worries down before dinner ends.": "Bangla says \"during dinner\". Same meaning?",
  "Bangladesh · open 3 PM to 3 AM, every day": "Spelling \"বিকাল\" here and in times; articles use \"বিকেল\". Pick one?",
};

function text(node, sf) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) return node.getText(sf).slice(1, -1);
  return null;
}

function extract(file) {
  const sf = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const rows = [];
  const add = (node, en, bn) => {
    if (en === null || bn === null) return;
    const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
    rows.push({ en, bn, where: `${file}:${line}` });
  };
  const visit = (node) => {
    if (ts.isCallExpression(node) && ["t", "say"].includes(node.expression.getText(sf)) && node.arguments.length === 2) {
      const [a, b] = node.arguments;
      add(node, text(a, sf), text(b, sf));
    } else if (ts.isArrayLiteralExpression(node) && node.elements.length === 2) {
      const [a, b] = node.elements.map((e) => text(e, sf));
      if (b && BENGALI.test(b)) add(node, a, b);
    } else if (ts.isObjectLiteralExpression(node)) {
      const get = (key) => {
        const p = node.properties.find((q) => ts.isPropertyAssignment(q) && q.name.getText(sf) === key);
        return p ? text(p.initializer, sf) : null;
      };
      add(node, get("en"), get("bn"));
      add(node, get("cueEn"), get("cueBn"));
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return rows;
}

function flags({ en, bn, where }) {
  const out = [];
  const layout = OVERFLOW[`${where.split(":")[0].split("/").pop()}|${en}`];
  const plain = bn.replace(/\$\{[^}]*\}/g, "");
  if (!BENGALI.test(plain)) out.push("No Bangla.");
  const latin = plain.replace(/\bUnwind\b/g, "").match(/[A-Za-z][A-Za-z&.\- ]*[A-Za-z]/g);
  if (latin) out.push(`English left in: ${latin.map((s) => `"${s}"`).join(", ")}.`);
  if (/[0-9]/.test(plain)) out.push("Western digits.");
  if (layout) out.push(layout);
  if (ASK[en]) out.push(ASK[en]);
  return out.join(" ");
}

const cell = (s) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

let body = "";
const flagged = [];
let n = 0;
for (const [page, files] of PAGES) {
  body += `\n## ${page}\n`;
  for (const file of files) {
    const rows = extract(file);
    if (!rows.length) continue;
    body += `\n### ${file}\n\n| # | English | Bangla | Flag | Line |\n|---|---------|--------|------|------|\n`;
    for (const row of rows) {
      n += 1;
      const flag = flags(row);
      if (flag) flagged.push(`- #${n} (${page}): ${flag}`);
      body += `| ${n} | ${cell(row.en)} | ${cell(row.bn)} | ${cell(flag)} | ${row.where.split(":")[1]} |\n`;
    }
  }
}

const header = `# Bangla review

For a human Bangla reader. Each row is one string: English, then the Bangla shown in Bangla mode.
Nothing here has been seen on screen. Generated by \`node tests/bangla-review.mjs\`; run it again after text changes
(hand edits to this file are overwritten).

\`\${...}\` is a value filled in by the app (a time or a number).

## Not translated or not localised (found by reading the code)

- The downloaded calendar file and notifications follow the app language chosen at that moment.
- Browser tab titles stay English: "More", "Balance", "Eat for sleep", "Challenges", "Learn" and every article title (\`app/*/page.tsx\`).
- Article "Sources" lists are English on purpose (marked \`lang="en"\`).
- Phone numbers (09612-119911, 999) use Western digits. Probably right for dialling; reader to decide.
- The time picker on /nutrition follows the browser's own language, not the app's.

## Flagged rows (${"FLAGGED_COUNT"})

`;

writeFileSync(
  "tests/BANGLA_REVIEW.md",
  header.replace("FLAGGED_COUNT", String(flagged.length)) + flagged.join("\n") + "\n" + body,
);
console.log(`${n} strings, ${flagged.length} flagged`);
