import { Clock, MapPin } from "lucide-react";
import { BookingForm } from "@/components/booking/BookingForm";
import { business } from "@/config/business";

export function BookingSection() {
  return (
    <section id="book" aria-labelledby="booking-heading" className="border-t border-border bg-secondary py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-start gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="mb-3 text-base font-semibold uppercase text-primary">In-store money transfer</p>
            <h2 id="booking-heading" className="font-display text-3xl font-semibold leading-tight text-primary sm:text-4xl">
              Book your appointment
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              Choose a time to visit us for an international money transfer through {business.moneyTransfer.provider}.
            </p>
            <div className="mt-8 space-y-5 border-t border-border pt-7">
              <div className="flex gap-3">
                <Clock className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
                <p className="text-lg text-foreground">{business.hours.summary}</p>
              </div>
              <div className="flex gap-3">
                <MapPin className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
                <p className="text-lg text-foreground">{business.address.full}</p>
              </div>
            </div>
            <p className="mt-7 text-base text-muted-foreground">What to bring: ask in store.</p>
          </div>
          <BookingForm />
        </div>
      </div>
    </section>
  );
}
