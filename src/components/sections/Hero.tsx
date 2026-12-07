import { CalendarCheck, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BOOKING_ANCHOR, business, directionsUrl } from "@/config/business";
import heroImg from "@/assets/hero-groceries.jpg";

export function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden bg-primary">
      <img
        src={heroImg}
        alt=""
        fetchPriority="high"
        width={1792}
        height={1008}
        className="absolute inset-0 -z-10 size-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-hero-overlay" />

      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:py-36">
        <div className="max-w-2xl">
          <p className="mb-4 inline-block rounded-full bg-gold/20 px-4 py-1.5 text-sm font-semibold uppercase tracking-wider text-gold">
            {business.name}
          </p>
          <h1 className="font-display text-4xl font-semibold leading-tight text-primary-foreground sm:text-5xl lg:text-6xl">
            Fresh Halal Groceries.
            <span className="block text-gold">Sending Money Home Made Simple.</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-primary-foreground/90 sm:text-xl">
            Halal meats, rice and pantry staples, spices and international groceries — plus in-store money
            transfers with {business.moneyTransfer.provider}. Book a time and we'll be ready for you.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="gold" size="xl">
              <a href={`#${BOOKING_ANCHOR}`}>
                <CalendarCheck /> Book a Money Transfer Appointment
              </a>
            </Button>
            <Button asChild variant="outlineLight" size="xl">
              <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
                <MapPin /> Get Directions
              </a>
            </Button>
          </div>

          <p className="mt-6 text-base text-primary-foreground/85">
            {business.hours.short} · SNAP/EBT &amp; credit cards accepted
          </p>
        </div>
      </div>
    </section>
  );
}
