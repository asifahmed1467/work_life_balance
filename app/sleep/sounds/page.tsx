import type { Metadata } from "next";
import { Sounds } from "@/components/features/Sounds";

export const metadata: Metadata = { title: "Sleep sounds" };

export default function Page() {
  return <Sounds />;
}
