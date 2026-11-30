import Stripe from "stripe";

import type { GiftRequest } from "@/lib/email";
import { describeDrink, priceDrink, priceOrder } from "@/lib/menu";
import { pricing, siteConfig } from "@/lib/site";

/**
 * Stripe is optional. Without STRIPE_SECRET_KEY the site keeps its original
 * behavior: the request is emailed and the owner arranges payment by hand.
 */
const secretKey = process.env.STRIPE_SECRET_KEY;
export const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || "";
// Both are required: without the webhook secret a paid order could never be
// emailed, so checkout stays off until the pair is in place.
export const stripe = secretKey && webhookSecret ? new Stripe(secretKey) : null;

const cents = (dollars: number) => Math.round(dollars * 100);

// There is no database, so the order rides along on the Checkout Session and
// comes back in the webhook. Metadata values max out at 500 characters each.
const CHUNK = 450;
const MAX_CHUNKS = 30;

function packOrder(data: GiftRequest): Record<string, string> {
  const json = JSON.stringify(data);
  const chunks = Math.ceil(json.length / CHUNK);
  if (chunks > MAX_CHUNKS) throw new Error("Order is too large to check out.");
  const metadata: Record<string, string> = { order_chunks: String(chunks) };
  for (let i = 0; i < chunks; i++) {
    metadata[`order_${i}`] = json.slice(i * CHUNK, (i + 1) * CHUNK);
  }
  return metadata;
}

export function unpackOrder(
  metadata: Record<string, string> | null | undefined
): GiftRequest | null {
  const chunks = Number(metadata?.order_chunks);
  if (!metadata || !Number.isInteger(chunks) || chunks < 1 || chunks > MAX_CHUNKS) {
    return null;
  }
  let json = "";
  for (let i = 0; i < chunks; i++) json += metadata[`order_${i}`] ?? "";
  try {
    return JSON.parse(json) as GiftRequest;
  } catch {
    return null;
  }
}

/**
 * Creates a hosted Checkout page that places a hold on the card for the
 * estimated total. Nothing is charged until the owner captures the payment in
 * Stripe (or it is released when she cancels it or the hold expires).
 */
export async function createCheckout(
  client: Stripe,
  data: GiftRequest,
  origin: string
): Promise<string> {
  const totals = priceOrder(data.drinks, data.tip);
  const item = (name: string, dollars: number, description?: string) => ({
    quantity: 1,
    price_data: {
      currency: "usd",
      unit_amount: cents(dollars),
      product_data: description ? { name, description } : { name },
    },
  });

  const lineItems = [
    item(`Signature bouquet: ${data.bouquet}`, totals.flowers),
    ...data.drinks.map((d) =>
      item(`${data.coffeeShop} drink`, priceDrink(d), describeDrink(d).slice(0, 300))
    ),
    item(
      "Delivery",
      totals.delivery,
      `Within ${pricing.deliveryRadiusMiles} miles of ${pricing.deliveryBase}`
    ),
    ...(totals.tip > 0 ? [item("Tip", totals.tip)] : []),
  ];

  const session = await client.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    customer_email: data.email,
    success_url: `${origin}/thanks`,
    cancel_url: `${origin}/?checkout=cancelled#book`,
    metadata: packOrder(data),
    payment_intent_data: {
      capture_method: "manual",
      description: `${siteConfig.name} gift for ${data.recipient} on ${data.deliveryDate}`,
      // A short summary so the order is readable on the payment in Stripe.
      metadata: {
        recipient: data.recipient,
        address: `${data.address} ${data.zip}`.slice(0, 500),
        delivery: `${data.deliveryDate}, ${data.timeWindow}`,
        sender: `${data.senderName}, ${data.senderPhone}`,
      },
    },
    custom_text: {
      submit: {
        message:
          "Your card is only held for now. We charge it once we confirm we can deliver your gift.",
      },
    },
  });

  if (!session.url) throw new Error("Stripe did not return a checkout URL.");
  return session.url;
}
