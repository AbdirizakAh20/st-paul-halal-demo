import { ShoppingBasket, CreditCard, Clock, Globe } from "lucide-react";
import { business } from "@/config/business";

export function WhyShop() {
  const reasons = [
    { icon: ShoppingBasket, title: "Everyday groceries", text: business.sells.join(", ") + "." },
    { icon: CreditCard, title: "Payment options", text: `${business.payments.join(" and ")} accepted.` },
    { icon: Clock, title: "Open every day", text: business.hours.summary + "." },
    { icon: Globe, title: "Send money home", text: `In-store international transfers through ${business.moneyTransfer.provider}.` },
  ];

  return (
    <section id="why-us" aria-labelledby="why-heading" className="bg-primary py-16 text-primary-foreground sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="mb-3 text-base font-semibold uppercase text-gold">Your neighborhood market</p>
        <h2 id="why-heading" className="font-display text-3xl font-semibold sm:text-4xl">Why shop with us</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason) => (
            <div key={reason.title} className="border-t border-primary-foreground/25 pt-6">
              <reason.icon className="mb-5 size-7 text-gold" aria-hidden="true" />
              <h3 className="text-xl font-semibold">{reason.title}</h3>
              <p className="mt-3 text-lg leading-relaxed text-primary-foreground/85">{reason.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}