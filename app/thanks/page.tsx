import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

import { ClearDraft } from "@/components/clear-draft";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false },
};

export default function ThanksPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-4 px-[5%] py-16 text-center">
      <ClearDraft />
      <CheckCircle2 className="size-12 text-olive" />
      <h1 className="text-[34px]">Your little surprise is on its way!</h1>
      <p className="text-sm text-muted-foreground">
        We received your gift order and emailed you a copy. Your card is on
        hold and has not been charged yet. We&apos;ll charge it once we confirm
        we can deliver; if we can&apos;t, the hold is released and you pay
        nothing.
      </p>
      <p className="text-sm text-muted-foreground">
        Questions? Call or text{" "}
        <a href={siteConfig.phoneHref} className="underline">
          {siteConfig.phone}
        </a>
        .
      </p>
      <Button asChild variant="outline">
        <Link href="/">Back to {siteConfig.name}</Link>
      </Button>
    </main>
  );
}
