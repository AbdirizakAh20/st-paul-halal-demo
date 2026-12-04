import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { business, directionsUrl } from "@/config/business";

export function VisitUs() {
  const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(business.address.full)}&output=embed`;

  return (
    <section id="visit" aria-labelledby="visit-heading" className="bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="mb-3 text-base font-semibold uppercase text-muted-foreground">Here in St Paul</p>
        <h2 id="visit-heading" className="font-display text-3xl font-semibold text-primary sm:text-4xl">Visit us</h2>
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <dl className="space-y-7">
              <div className="flex gap-4">
                <MapPin className="mt-1 size-6 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <dt className="text-xl font-semibold">Find the market</dt>
                  <dd className="mt-2 text-lg leading-relaxed text-muted-foreground">
                    <address className="not-italic">{business.address.street}<br />{business.address.city}, {business.address.state} {business.address.zip}</address>
                  </dd>
                </div>
              </div>
              <div className="flex gap-4">
                <Phone className="mt-1 size-6 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <dt className="text-xl font-semibold">Call us</dt>
                  <dd><a href={`tel:${business.phone.tel}`} className="inline-flex min-h-12 items-center text-lg text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary">{business.phone.display}</a></dd>
                </div>
              </div>
              <div className="flex gap-4">
                <Clock className="mt-1 size-6 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <dt className="text-xl font-semibold">Store hours</dt>
                  <dd className="mt-2 text-lg leading-relaxed text-muted-foreground">{business.hours.summary}</dd>
                </div>
              </div>
            </dl>
            <Button asChild variant="gold" size="xl" className="mt-9 w-full sm:w-auto">
              <a href={directionsUrl} target="_blank" rel="noopener noreferrer"><Navigation /> Get Directions</a>
            </Button>
          </div>
          <iframe
            title={`Google Map — ${business.name}`}
            src={mapUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="h-80 w-full rounded-md border border-border bg-muted sm:h-96"
          />
        </div>
      </div>
    </section>
  );
}