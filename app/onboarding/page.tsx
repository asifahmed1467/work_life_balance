import type { Metadata } from "next";
import { Onboarding } from "@/components/features/Onboarding";

export const metadata: Metadata = { title: "Getting to know you" };

export default function Page() {
  return <Onboarding />;
}
