import type { Metadata } from "next";
import { Guide } from "@/components/features/Guide";

export const metadata: Metadata = { title: "Dr. Mira" };

export default function Page() {
  return <Guide />;
}
