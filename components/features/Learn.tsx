"use client";

import Link from "next/link";
import { ARTICLES } from "@/content/articles";
import { useT } from "@/lib/i18n";
import { HelpCard } from "./HelpCard";

const DRAFT = [
  "Draft article, not yet reviewed by a health professional.",
  "খসড়া লেখা, এখনো কোনো স্বাস্থ্য বিশেষজ্ঞ যাচাই করেননি।",
] as const;

export function Learn() {
  const t = useT();
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-center text-3xl">{t("Short reads", "ছোট লেখা")}</h1>
      <p className="text-center text-muted-foreground">{t("About two minutes each.", "প্রতিটা প্রায় দুই মিনিটের।")}</p>
      <ul className="flex flex-col gap-3">
        {ARTICLES.map((a) => (
          <li key={a.slug}>
            <Link
              href={`/learn/${a.slug}`}
              className="flex min-h-16 items-center rounded-3xl bg-card p-5 text-lg font-semibold ring-1 ring-border hover:ring-ring"
            >
              {t(...a.title)}
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-center text-sm text-muted-foreground">{t(...DRAFT)}</p>
    </div>
  );
}

export function ArticleView({ slug }: { slug: string }) {
  const t = useT();
  const article = ARTICLES.find((a) => a.slug === slug);
  if (!article) return null;

  return (
    <article className="flex flex-col gap-5">
      <Link href="/learn" className="flex min-h-12 items-center self-start underline underline-offset-4">
        {t("← All reads", "← সব লেখা")}
      </Link>
      <h1 className="text-3xl">{t(...article.title)}</h1>
      {article.paragraphs.map((p) => (
        <p key={p[0]} className="leading-relaxed">{t(...p)}</p>
      ))}
      <section aria-labelledby="step-title" className="rounded-3xl bg-card p-5 ring-2 ring-ring">
        <h2 id="step-title" className="text-lg">{t("One small step", "একটা ছোট পদক্ষেপ")}</h2>
        <p className="font-semibold">{t(...article.step)}</p>
      </section>
      {article.showHelp && <HelpCard />}
      <section aria-labelledby="sources-title" className="text-sm text-muted-foreground">
        <h2 id="sources-title" className="text-base">{t("Sources", "সূত্র")}</h2>
        <ul lang="en" className="flex list-disc flex-col gap-1 pl-5">
          {article.sources.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
      <p className="text-sm text-muted-foreground">{t(...DRAFT)}</p>
    </article>
  );
}
