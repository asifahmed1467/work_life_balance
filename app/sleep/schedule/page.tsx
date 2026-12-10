import type { Metadata } from "next";
import { Schedule } from "@/components/features/Schedule";

export const metadata: Metadata = { title: "Sleep schedule" };

export default function Page() {
  return <Schedule />;
}
