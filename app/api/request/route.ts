import { NextResponse } from "next/server";

import { sendGiftRequest, type GiftRequest } from "@/lib/email";
import {
  isCoffeeShop,
  normalizeDrink,
  normalizeTip,
  type DrinkSelection,
} from "@/lib/menu";
import {
  collectionNames,
  inDeliveryArea,
  occasions,
  pricing,
  siteConfig,
  timeWindows,
} from "@/lib/site";
import { createCheckout, stripe } from "@/lib/stripe";

type Body = Partial<Record<keyof GiftRequest | "website", unknown>>;

const str = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

function bad(error: string, status = 400) {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return bad("Invalid request body.");
  }

  // Honeypot: real users never fill this hidden field.
  if (str(body.website, 10)) {
    return NextResponse.json({ ok: true });
  }

  // The shop decides which menu the drinks are checked and priced against.
  const coffeeShop = str(body.coffeeShop, 40);
  if (!isCoffeeShop(coffeeShop)) {
    return bad("Please choose a coffee shop.");
  }

  // Drinks: every one must match the shop's menu so the server-side price is trusted.
  const rawDrinks = Array.isArray(body.drinks) ? body.drinks : [];
  if (rawDrinks.length < 1) {
    return bad("Please add at least one drink.");
  }
  if (rawDrinks.length > pricing.maxDrinks) {
    return bad(
      `Online orders are limited to ${pricing.maxDrinks} drinks. For larger orders, call or text us.`
    );
  }
  const drinks: DrinkSelection[] = [];
  for (const raw of rawDrinks) {
    const drink = normalizeDrink(raw, coffeeShop);
    if (!drink) {
      return bad(`One of the drinks isn't on the ${coffeeShop} menu. Please re-check it.`);
    }
    drinks.push(drink);
  }

  const data: GiftRequest = {
    occasion: str(body.occasion, 60),
    occasionDetails: str(body.occasionDetails, 200),
    bouquet: str(body.bouquet, 60),
    coffeeShop,
    coffeeShopDetails: str(body.coffeeShopDetails, 150),
    drinks,
    tip: normalizeTip(body.tip),
    giftNote: str(body.giftNote, 500),
    recipient: str(body.recipient, 100),
    address: str(body.address, 250),
    zip: str(body.zip, 10),
    deliveryDate: str(body.deliveryDate, 10),
    timeWindow: str(body.timeWindow, 20),
    instructions: str(body.instructions, 500),
    email: str(body.email, 254),
    senderName: str(body.senderName, 100),
    senderPhone: str(body.senderPhone, 30),
  };

  const required: (keyof GiftRequest)[] = [
    "bouquet",
    "coffeeShop",
    "recipient",
    "address",
    "zip",
    "deliveryDate",
    "timeWindow",
    "email",
    "senderName",
    "senderPhone",
  ];
  for (const key of required) {
    if (!data[key]) return bad("Please fill in all required fields.");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return bad("Please enter a valid email address.");
  }
  if (!/^\d{5}$/.test(data.zip)) {
    return bad("Please enter a 5-digit delivery ZIP code.");
  }
  if (!(collectionNames as string[]).includes(data.bouquet)) {
    return bad("Please choose a bouquet collection.");
  }
  if (!(timeWindows as readonly string[]).includes(data.timeWindow)) {
    return bad("Please choose a delivery time window.");
  }
  if (
    data.occasion &&
    !(occasions as readonly string[]).includes(data.occasion)
  ) {
    return bad("Please choose a valid occasion.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.deliveryDate)) {
    return bad("Please choose a delivery date.");
  }
  const today = new Date();
  const todayIso = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
  if (data.deliveryDate < todayIso) {
    return bad("Delivery date can't be in the past.");
  }

  // With Stripe configured, send the customer to a hosted checkout that holds
  // their card. The order emails go out from the webhook once that succeeds.
  // Addresses outside the delivery area skip checkout and arrive as a request,
  // so delivery can be quoted before any payment.
  if (stripe && inDeliveryArea(data.zip)) {
    const origin =
      process.env.NODE_ENV === "production"
        ? siteConfig.url
        : new URL(request.url).origin;
    try {
      const url = await createCheckout(stripe, data, origin);
      return NextResponse.json({ ok: true, url });
    } catch (err) {
      console.error("[stripe] Could not create checkout:", err);
      return bad("Something went wrong starting checkout. Please try again.", 502);
    }
  }

  const result = await sendGiftRequest(data);
  if (!result.ok) {
    return bad("Something went wrong sending your request.", 502);
  }

  return NextResponse.json({ ok: true });
}
