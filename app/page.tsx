import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <h1 className="text-3xl">You&apos;ve done enough today. Let&apos;s slow down together.</h1>
      <Button asChild><Link href="/sleep">Help me sleep</Link></Button>
      <Button asChild variant="secondary"><Link href="/onboarding">Plan a better day</Link></Button>
    </section>
  );
}
