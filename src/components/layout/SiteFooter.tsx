import { business, directionsUrl } from "@/config/business";

export function SiteFooter() {
  return (
    <footer className="bg-primary py-12 text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <a href="#top" className="font-display text-2xl font-semibold leading-snug">{business.name}</a>
            <p className="mt-4 text-lg text-primary-foreground/85">{business.payments.join(" and ")} accepted.</p>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gold">Contact</h2>
            <address className="mt-3 text-lg not-italic leading-relaxed text-primary-foreground/85">
              <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-primary-foreground/40 underline-offset-4 hover:decoration-primary-foreground">{business.address.street}<br />{business.address.city}, {business.address.state} {business.address.zip}</a>
              <br />
              <a href={`tel:${business.phone.tel}`} className="mt-2 inline-flex min-h-12 items-center underline decoration-primary-foreground/40 underline-offset-4 hover:decoration-primary-foreground">{business.phone.display}</a>
            </address>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gold">Hours</h2>
            <p className="mt-3 text-lg leading-relaxed text-primary-foreground/85">{business.hours.summary}</p>
          </div>
        </div>
        <p className="mt-10 border-t border-primary-foreground/25 pt-6 text-base leading-relaxed text-primary-foreground/85">{business.demoDisclaimer}</p>
      </div>
    </footer>
  );
}