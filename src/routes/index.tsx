import { createFileRoute } from "@tanstack/react-router";
import { SiteNav } from "@/components/layout/SiteNav";
import { StickyBookButton } from "@/components/layout/StickyBookButton";
import { Hero } from "@/components/sections/Hero";
import { MoneyTransfer } from "@/components/sections/MoneyTransfer";
import { FeaturedProducts } from "@/components/sections/FeaturedProducts";
import { WhyShop } from "@/components/sections/WhyShop";
import { VisitUs } from "@/components/sections/VisitUs";
import { BookingSection } from "@/components/sections/BookingSection";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ChatWidget } from "@/components/chat/ChatWidget";

const title = "St Paul Grocery & Halal Market — Halal Groceries & Money Transfers";
const description =
  "Fresh halal meats, rice and pantry staples, spices and international groceries in St Paul, MN. Book an in-store Banana Pay money transfer appointment.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background pb-24 md:pb-0">
      <SiteNav />
      <main>
        <Hero />
        <MoneyTransfer />
        <FeaturedProducts />
        <WhyShop />
        <VisitUs />
        <BookingSection />
      </main>
      <SiteFooter />
      <StickyBookButton />
      <ChatWidget />
    </div>
  );
}
