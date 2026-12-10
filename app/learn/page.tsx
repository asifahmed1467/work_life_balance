import type { Metadata } from "next";
import { Learn } from "@/components/features/Learn";

export const metadata: Metadata = { title: "Learn" };

export default function Page() {
  return <Learn />;
}
