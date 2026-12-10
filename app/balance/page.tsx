import type { Metadata } from "next";
import { Balance } from "@/components/features/Balance";

export const metadata: Metadata = { title: "Balance" };

export default function Page() {
  return <Balance />;
}
