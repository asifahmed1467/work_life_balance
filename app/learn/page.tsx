import type { Metadata } from "next";
import { Placeholder } from "@/components/features/Placeholder";

export const metadata: Metadata = { title: "Learn" };

export default function Page() {
  return <Placeholder title="Learn" titleBn="শিখুন" />;
}
