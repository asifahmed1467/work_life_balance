import type { Metadata } from "next";
import { InfoPage } from "@/components/layout/InfoPage";

export const metadata: Metadata = { title: "Privacy" };

export default function Page() {
  return <InfoPage page="privacy" />;
}
