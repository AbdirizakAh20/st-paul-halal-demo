import { useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BOOKING_ANCHOR, business } from "@/config/business";

const links = [
  { href: "#money-transfer", label: "Money Transfer" },
  { href: "#products", label: "Products" },
  { href: "#why-us", label: "Why Shop Here" },
  { href: "#visit", label: "Visit Us" },
];

export function SiteNav() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <nav className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" className="min-w-0 font-display text-lg font-semibold leading-tight text-primary sm:text-xl">
          {business.name}
        </a>

        <div className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-base font-medium text-foreground/80 transition-colors hover:text-primary">
              {l.label}
            </a>
          ))}
          <Button asChild variant="gold" size="lg">
            <a href={`#${BOOKING_ANCHOR}`}>Book Appointment</a>
          </Button>
        </div>

        <div className="flex shrink-0 items-center gap-1 lg:hidden">
          <Button asChild variant="ghost" size="icon" aria-label={`Call ${business.phone.display}`}>
            <a href={`tel:${business.phone.tel}`}>
              <Phone />
            </a>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-border bg-background px-4 pb-5 lg:hidden">
          <ul className="flex flex-col py-2">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={() => setOpen(false)} className="block py-3 text-lg font-medium text-foreground">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <Button asChild variant="gold" size="xl" className="w-full">
            <a href={`#${BOOKING_ANCHOR}`} onClick={() => setOpen(false)}>
              Book Appointment
            </a>
          </Button>
        </div>
      )}
    </header>
  );
}
