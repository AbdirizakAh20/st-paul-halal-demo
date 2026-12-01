import { useEffect, useState } from "react";
import { CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BOOKING_ANCHOR } from "@/config/business";

// Mobile-only bar; hides while the booking form is on screen so it never covers it.
export function StickyBookButton() {
  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById(BOOKING_ANCHOR);
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setFormVisible(entry?.isIntersecting ?? false), {
      threshold: 0.1,
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  if (formVisible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 p-3 backdrop-blur md:hidden">
      <Button asChild variant="gold" size="xl" className="w-full">
        <a href={`#${BOOKING_ANCHOR}`}>
          <CalendarCheck /> Book Appointment
        </a>
      </Button>
    </div>
  );
}
