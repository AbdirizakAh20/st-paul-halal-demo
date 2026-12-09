import { BookingForm } from "@/components/booking/BookingForm";

// Same schema, Central-time slots and submitLead as the page form; unique ids so both can render at once.
export function ChatBookingForm() {
  return <BookingForm idPrefix="chat-booking" compact source="chat" />;
}
