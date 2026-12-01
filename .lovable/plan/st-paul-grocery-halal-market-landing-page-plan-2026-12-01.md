# St Paul Grocery & Halal Market — Landing Page Plan

## Suggested improvements
- **Move Money Transfer right after the hero, and repeat the booking call to action** at the end of that section, so the main goal is never more than one scroll away.
- **Hero buttons:** "Book a Money Transfer Appointment" (primary, gold) and "Get Directions" (secondary, opens Google Maps). Under them, a small trust line: "Open daily 9 AM – 9 PM · SNAP/EBT & credit cards accepted".
- **Fee block:** show the rule big ("$3 for every $50 sent"), one worked example ("Sending $100 costs $6"), then "Ask in store for the exact fee on your amount." No calculator, so we never show a fee the store didn't confirm.
- **How it works in 3 steps:** 1) Book a time, 2) Visit the store, 3) Send with Banana Pay at the counter. Add "What to bring: ask in store" instead of guessing ID rules.
- **Booking form reassurance:** a line above the button: "We only need your name and phone. No bank, card or ID details are collected online."
- **Time slots:** only show slots after "now" when today's date is picked; block past dates.
- **Success state:** show the booked date and time plus "Call (651) 603-8622 to change your time", and an "Add to calendar"-free simple message (no fake confirmation codes).
- **Sticky mobile button** hides when the booking form is on screen, so it doesn't cover the form.
- **Phone always tappable** (tel: link) in nav (mobile), Visit Us and footer.
- Clearly label the form as a demo: "Demo: bookings are not sent to the store yet" — honest while there's no lead saving.

## Final section order
1. Nav (logo text, links, Book Appointment)
2. Hero
3. Money Transfer (how it works + fee + CTA)
4. Featured Products
5. Why Shop With Us
6. Visit Us (address, phone, hours, map)
7. Booking form
8. Footer + disclaimer
+ Sticky mobile Book button

## Build steps (review after each)
1. **Foundation + Nav + Hero:** colors, fonts, page title/description, nav with mobile menu, hero with both buttons, sticky mobile button.
2. **Money Transfer + Featured Products + Why Shop With Us:** content sections using only the given facts.
3. **Visit Us + Footer:** address, tap-to-call, hours, embedded map, footer with disclaimer.
4. **Booking form:** fields, validation, time slots, loading/error/success states, hooked to a replaceable "submit lead" function.

## Technical details
Single route `src/routes/index.tsx` composing section components.

```text
src/
  config/business.ts        all facts (name, address, phone, hours, prices, fee) — single source of truth
  components/layout/        SiteNav.tsx, SiteFooter.tsx, StickyBookButton.tsx
  components/sections/      Hero.tsx, MoneyTransfer.tsx, FeaturedProducts.tsx,
                            WhyShop.tsx, VisitUs.tsx, BookingSection.tsx
  components/booking/       BookingForm.tsx, bookingSchema.ts (zod), timeSlots.ts
  lib/leads.ts              submitLead(data) — mock delay now; later swaps to a Lovable Cloud save
  components/chat/          (reserved) ChatWidget mounts in __root later
```
- Form: react-hook-form + zod; phone validated as 10-digit US number; date today or later; time from generated slots.
- `timeSlots.ts` and the fee example get small unit tests.
- Design tokens (deep green, cream, gold) in `src/styles.css`; all text uses tokens, large base size, buttons ≥ 48px tall.
- Map: Google Maps embed iframe by address (no API key needed), lazy-loaded.
- AGENTS.md records: facts live in `config/business.ts`; leads go through `lib/leads.ts`.

## Optional ideas (later)
- Save leads to Lovable Cloud and notify the store.
- AI chat widget answering only from `config/business.ts`.
- Somali/Arabic language toggle.

## Images
- Generate generic photos only: dates, beef cubes, produce, spices, plus a generic grocery image for the hero.
- No images of the storefront, building, store interior or staff.
- Images live in one place in the code so real photos can replace them later.
