import type { Metadata } from "next";
import { WindDown } from "@/components/features/WindDown";

export const metadata: Metadata = { title: "Sleep wind-down" };

export default function Page() {
  return <WindDown />;
}
