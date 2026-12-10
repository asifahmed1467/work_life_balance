import type { Metadata } from "next";
import { ArticleView } from "@/components/features/Learn";
import { ARTICLES } from "@/content/articles";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false; // unknown slugs are a 404

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: ARTICLES.find((a) => a.slug === slug)?.title[0] ?? "Article" };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <ArticleView slug={slug} />;
}
