// Central site configuration. Update contact details and pricing here.
export const siteConfig = {
  name: "Latte Blooms",
  tagline: "A little joy, delivered",
  description:
    "Send a little joy with Latte Blooms. Choose flowers, add their favorite coffee, and personalize a thoughtful delivery.",
  url: "https://latteblooms.com",
  phone: "(330) 317-6068",
  phoneHref: "tel:+13303176068",
  // TODO: replace with the owner's real inbox address
  email: "hello@latteblooms.com",
} as const;

// Pricing. Flowers are a flat price; each drink is priced from the menu in
// lib/menu.ts (shop price plus coffeeMarkup, rounded up to the quarter);
// delivery is flat inside the delivery radius and quoted beyond it.
// The radius is measured from ZIP 44281; see deliveryZips below.
export const pricing = {
  flowers: 25,
  /** Added on top of the shop's drink price for the coffee run (0.15 = 15%). */
  coffeeMarkup: 0.15,
  delivery: 8,
  deliveryRadiusMiles: 15,
  deliveryBase: "Wadsworth, Ohio",
  maxDrinks: 4,
  /** Tip presets shown on the form, as percentages of flowers + coffee. */
  tipPercents: [10, 15, 20],
  maxTip: 500,
} as const;

export const collections = [
  {
    id: "blush-sweet",
    name: "Blush & Sweet",
    description: "Soft pinks and a sweet, gentle feel.",
    petal: "#dca8a0",
    bg: "#f0e2dc",
  },
  {
    id: "simply-classic",
    name: "Simply Classic",
    description: "Simple neutrals with timeless charm.",
    petal: "#faf5e6",
    bg: "#eeeade",
  },
  {
    id: "sunshine-bunch",
    name: "Sunshine Bunch",
    description: "A cheerful little burst of brightness.",
    petal: "#dfb34e",
    bg: "#f4e6c4",
  },
  {
    id: "seasonal-surprise",
    name: "Seasonal Surprise",
    description: "A fresh mix inspired by the season.",
    petal: "#c89982",
    bg: "#e4e7dc",
  },
] as const;

export type CollectionName = (typeof collections)[number]["name"];
export const collectionNames = collections.map((c) => c.name) as CollectionName[];

export const occasions = [
  "Birthday",
  "Anniversary",
  "Just Because",
  "Thinking of You",
  "Thank You",
  "A Little Pick-Me-Up",
  "Congratulations",
  "New Job or Promotion",
  "Graduation",
  "Housewarming",
  "New Baby",
  "Engagement",
  "Get Well Soon",
  "Sympathy & Comfort",
  "Teacher Appreciation",
  "Nurse Appreciation",
  "Employee Appreciation",
  "Mother’s Day",
  "Valentine’s Day",
  "Galentine’s Day",
  "Other",
] as const;

export const timeWindows = ["Morning", "Afternoon", "Flexible"] as const;

export const navLinks = [
  { href: "/#flowers", label: "The collections" },
  { href: "/#how", label: "How it works" },
] as const;

// ZIP codes whose centers are within pricing.deliveryRadiusMiles of 44281
// (Wadsworth). Orders to these ZIPs can pay online; anything else is sent as a
// request so delivery can be quoted first. Regenerate if the radius changes.
export const deliveryZips: readonly string[] = [
  "44203", "44210", "44212", "44214", "44215", "44216", "44217", "44221",
  "44222", "44223", "44230", "44233", "44237", "44251", "44254", "44256",
  "44258", "44270", "44273", "44274", "44276", "44281", "44282", "44286",
  "44301", "44302", "44303", "44304", "44305", "44306", "44307", "44308",
  "44309", "44310", "44311", "44313", "44314", "44315", "44316", "44317",
  "44319", "44320", "44321", "44322", "44325", "44326", "44328", "44333",
  "44334", "44372", "44393", "44396", "44398", "44399", "44614", "44645",
  "44666", "44667", "44677",
];

export function inDeliveryArea(zip: string): boolean {
  return deliveryZips.includes(zip.trim().slice(0, 5));
}

/** sessionStorage key holding the form entries while the customer is at checkout. */
export const draftStorageKey = "latte-blooms-draft";
