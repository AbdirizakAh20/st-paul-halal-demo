import { CalendarCheck, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BOOKING_ANCHOR, business } from "@/config/business";

export function MoneyTransfer() {
  const transfer = business.moneyTransfer;
  const exampleFee = (transfer.exampleAmount / transfer.perAmount) * transfer.feePer;

  return (
    <section id="money-transfer" aria-labelledby="transfer-heading" className="border-b border-border bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="mb-3 text-base font-semibold uppercase text-primary">Money Transfer</p>
            <h2 id="transfer-heading" className="font-display text-3xl font-semibold leading-tight text-primary sm:text-4xl">Send money home with {transfer.provider}.</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">International money transfers, right here in store. Book a time, then visit our counter to send with {transfer.provider}.</p>
            <ol className="mt-8 space-y-5">
              {[
                { title: "Book a time", text: "Choose an in-store appointment.", icon: CalendarCheck },
                { title: "Visit the store", text: business.address.full, icon: MapPin },
                { title: `Send with ${transfer.provider}`, text: "Complete your transfer at the counter.", icon: ArrowRight },
              ].map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-accent-foreground">{index + 1}</span>
                  <div className="min-w-0">
                    <h3 className="text-xl font-semibold text-foreground">{step.title}</h3>
                    <p className="mt-1 text-lg text-muted-foreground">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-base text-muted-foreground">What to bring: ask in store.</p>
          </div>
          <div className="border-t border-border pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
            <p className="text-lg font-semibold text-primary">Transfer fee</p>
            <p className="mt-4 font-display text-4xl font-semibold leading-tight text-primary sm:text-5xl">${transfer.feePer} <span className="text-2xl sm:text-3xl">for every ${transfer.perAmount} sent</span></p>
            <p className="mt-6 border-l-4 border-gold pl-4 text-xl text-foreground">Sending ${transfer.exampleAmount} costs ${exampleFee}.</p>
            <p className="mt-5 text-lg font-semibold text-foreground">{transfer.feeNote}</p>
            <Button asChild variant="gold" size="xl" className="mt-8 h-auto min-h-14 w-full whitespace-normal py-4 text-center sm:w-auto">
              <a href={`#${BOOKING_ANCHOR}`}><CalendarCheck />Book a Money Transfer Appointment</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}