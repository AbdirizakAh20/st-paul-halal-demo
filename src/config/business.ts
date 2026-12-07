// Single source of truth for every business fact shown on the site.
// Only facts confirmed by the owner belong here — never invent prices, reviews or stats.
export const business = {
  name: "St Paul Grocery & Halal Market",
  shortName: "St Paul Grocery",
  address: {
    street: "470 Lexington Pkwy N",
    city: "St Paul",
    state: "MN",
    zip: "55104",
    full: "470 Lexington Pkwy N, St Paul, MN 55104",
  },
  phone: { display: "(651) 603-8622", tel: "+16516038622" },
  hours: { summary: "Open daily, 9:00 AM – 9:00 PM", short: "Open daily 9 AM – 9 PM", timeZone: "America/Chicago" },
  payments: ["SNAP/EBT", "credit cards"],
  sells: ["Halal meats", "Rice and pantry staples", "Spices", "International groceries"],
  halalPolicy:
    "We specialize in halal meats and don't sell pork. For questions about a specific product, please call us at (651) 603-8622.",
  products: [
    { id: "dates", name: "Dates", price: "$8.99", unit: "per box" },
    { id: "beef-cubes", name: "Beef Cubes", price: "$10.00", unit: "per pound" },
    { id: "rice", name: "Rice" },
    { id: "spices", name: "Spices" },
  ],
  moneyTransfer: {
    provider: "Banana Pay",
    feePer: 3,
    perAmount: 50,
    exampleAmount: 100,
    feeNote: "Ask in store for the exact fee on your amount.",
  },
  demoDisclaimer:
    "Demo site built as a student project — not the official website of St Paul Grocery & Halal Market.",
} as const;

export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  business.address.full,
)}`;

export const BOOKING_ANCHOR = "book";
