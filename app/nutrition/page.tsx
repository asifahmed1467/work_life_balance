import type { Metadata } from "next";
import { Nutrition } from "@/components/features/Nutrition";

export const metadata: Metadata = { title: "Eat for sleep" };

export default function Page() {
  return <Nutrition />;
}
