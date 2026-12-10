import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata: Metadata = { title: "Disclaimer" };

export default function Page() {
  return <InfoPage page="disclaimer" />;
}
