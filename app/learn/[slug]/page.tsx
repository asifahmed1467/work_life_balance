import type { Metadata } from "next";
import { Placeholder } from "@/components/features/Placeholder";

export const metadata: Metadata = { title: "Article" };

export default function Page() {
  return <Placeholder title="Article" titleBn="প্রবন্ধ" />;
}
