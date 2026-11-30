import { NextResponse } from "next/server";

import { sendGiftRequest } from "@/lib/email";
import { stripe, unpackOrder, webhookSecret } from "@/lib/stripe";

/**
 * Stripe calls this once a customer finishes checkout and their card is held.
 * That is the moment the order becomes real, so the emails are sent from here.
 */
export async function POST(request: Request) {
  if (!stripe || !webhookSecret) {
    return NextResponse.json({ error: "Stripe is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature") ?? "";
  const payload = await request.text();

  let event;
  try {
    event = await stripe.webhooks.constructEventAsync(payload, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true });
  }

  const session = event.data.object;
  const order = unpackOrder(session.metadata);
  if (!order) {
    console.error(`[stripe] Session ${session.id} has no readable order.`);
    return NextResponse.json({ received: true });
  }

  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : (session.payment_intent?.id ?? "");

  const result = await sendGiftRequest(order, {
    amountHeld: (session.amount_total ?? 0) / 100,
    paymentUrl: paymentIntentId
      ? `https://dashboard.stripe.com/${event.livemode ? "" : "test/"}payments/${paymentIntentId}`
      : "",
    test: !event.livemode,
  });

  // A non-2xx makes Stripe retry, so a failed email is not a lost order.
  if (!result.ok) {
    return NextResponse.json({ error: "Could not send order email." }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
