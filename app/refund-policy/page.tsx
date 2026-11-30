import type { Metadata } from "next";
import Link from "next/link";

import { pricing, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Refund & cancellation policy",
  description: `How payment, cancellations and refunds work at ${siteConfig.name}.`,
};

// Policy wording. Edit the text here; the owner should review any change.
const sections: { heading: string; body: string[] }[] = [
  {
    heading: "How payment works",
    body: [
      "When you order online, your card is authorized (held) for your order total. It is not charged yet.",
      "We charge your card once we confirm we can deliver your gift on the day you chose. You are never charged more than the total shown at checkout.",
      "If we can't fulfill your order, we release the hold and you pay nothing.",
    ],
  },
  {
    heading: "Cancelling an order",
    body: [
      "Before your card is charged: cancel any time and the hold is released.",
      "After your card is charged, up to 24 hours before your delivery day: we refund you in full.",
      "Within 24 hours of delivery: flowers and coffee are bought fresh for your order, so we can't offer a refund. Call or text us and we'll do our best to reschedule instead.",
    ],
  },
  {
    heading: "If something isn't right",
    body: [
      "If your gift arrives damaged, wrong or not as ordered, call or text us within 24 hours of delivery, with a photo if you can. We'll replace it or refund you.",
      "Flowers are seasonal, so a bouquet may differ slightly from the photos. If a drink isn't available, we'll choose the closest match or contact you first.",
    ],
  },
  {
    heading: "Delivery",
    body: [
      `Online orders are delivered within ${pricing.deliveryRadiusMiles} miles of ${pricing.deliveryBase}. For addresses farther out, we send a delivery quote before any payment.`,
      "If no one is available to receive the gift, we'll contact you and either leave it in a safe place or arrange another time. A second delivery trip may carry another delivery fee.",
      "We can't refund orders that could not be delivered because the address we were given was wrong or incomplete.",
    ],
  },
  {
    heading: "Refunds",
    body: [
      "Refunds go back to the card you paid with. Banks usually take 5 to 10 business days to show them.",
    ],
  },
];

export default function RefundPolicyPage() {
  return (
    <main className="mx-auto max-w-2xl px-[5%] py-12 md:py-16">
      <h1 className="text-[34px]">Refund &amp; cancellation policy</h1>
      {sections.map((s) => (
        <section key={s.heading} className="mt-8">
          <h2 className="text-[24px]">{s.heading}</h2>
          {s.body.map((p) => (
            <p key={p} className="mt-3 text-sm text-muted-foreground">
              {p}
            </p>
          ))}
        </section>
      ))}
      <p className="mt-8 text-sm text-muted-foreground">
        Questions? Call or text{" "}
        <a href={siteConfig.phoneHref} className="underline">
          {siteConfig.phone}
        </a>
        .
      </p>
      <p className="mt-8 text-sm">
        <Link href="/" className="underline">
          Back to {siteConfig.name}
        </Link>
      </p>
    </main>
  );
}
