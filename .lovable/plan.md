# AI Chat Assistant — Plan

## Suggested improvements
- **Same honesty as the main form:** chat bookings go through `submitLead`, which is still demo-only, so the chat's success message says "Demo only: this booking was not sent to the store" and shows the booked date/time plus the phone number.
- **Answer from facts, not memory:** the assistant gets the facts from `config/business.ts` on every request, so a price or hours change in one place updates the chat automatically.
- **Fixed fee answer:** when asked about the fee, the assistant explains the rule and the $100 → $6 example only, then adds "Ask in store for the exact fee on your amount." Any other amount gets the rule, not a number.
- **Booking hand-off:** when the visitor wants to book, the assistant replies with a short line and the in-chat form appears; a "Book an appointment" chip is always available too, so booking never depends on the AI understanding the request.
- **Privacy line in the chat:** "Please don't share bank, card or ID details here." under the message box.
- **Cost protection on the server, not just the browser:** limits checked in the Edge Function so they can't be bypassed.
- **Placement:** on mobile the chat button sits above the sticky "Book Appointment" bar; on desktop bottom-right. The chat panel opens full-screen on mobile.

## Steps (review after each)
1. **Edge Function + secret:** create `chat` function on the connected Supabase project, request `ANTHROPIC_API_KEY` through the secrets form, system prompt built from business facts, limits and allowed origins. Test with a direct request.
2. **Chat widget UI:** floating button, panel, suggested chips, messages, loading state, error message "Chat is unavailable — please call (651) 603-8622."
3. **Booking inside chat:** compact form reusing booking schema, Central-time slots and `submitLead`, with the same success/error states.
4. **Limits and polish:** per-session message count, input character limit, mobile overlap check, tests for the limit and fee rules.

## Technical details
```text
supabase/functions/chat/index.ts   Anthropic Messages API, Claude Haiku model, max_tokens ~300
src/components/chat/
  ChatWidget.tsx          button + panel, mounted on the home page
  ChatMessages.tsx        message list, loading, error
  SuggestedChips.tsx
  ChatBookingForm.tsx     reuses bookingSchema, timeSlots, submitLead
src/lib/chat.ts           calls the function via supabase.functions.invoke
src/config/business.ts    unchanged; facts serialized into the request context server-side copy
```
- Business facts: a shared facts module the function imports (copy of `config/business.ts` values in `supabase/functions/_shared/facts.ts`, with a test that both match), because Edge Functions can't import app code.
- Limits: message ≤ 500 characters, last 10 messages sent as history, 20 messages per session (session id in sessionStorage, counted server-side), reply max ~300 tokens.
- History: none; the conversation starts fresh on reload (only the session id for the limit is kept for the tab).
- CORS: allow https://st-paul-halal-demo.vercel.app, https://st-paul-halal-demo.lovable.app and the Lovable preview domain only.
- No Lovable Cloud, no Lovable AI gateway; the key lives only as a Supabase secret.
- Existing page sections are not modified; only the widget is added to the page.

## Optional ideas
- Store chat bookings in a Supabase table once lead saving is built.
