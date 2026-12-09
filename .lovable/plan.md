# Save Booking Requests to Supabase

## Goal

Save valid requests from both the main booking form and the in-chat booking form into one private `leads` table. Keep the current layout, fields, Central-time slots, chat behavior, and footer disclaimer unchanged.

The repeat-submission limit is confirmed: **3 requests per phone number per Central-time day**.

The optional-note check is also confirmed: reject a Social Security number pattern such as `123-45-6789` or any run of 13 or more digits, while allowing normal 10-digit phone numbers.

## Saving flow

```text
Main form ───────┐
                 ├─> submitLead server function ─> strict server validation
Chat form ───────┘            │
                              ├─> service-role-only save to private leads table
                              ├─> 3-per-phone Central-time daily limit
                              └─> success, limit, or save-failure result
```

The browser never receives the service-role key and never reads or writes the table directly.

## Small implementation steps

### 1. Create the private leads table

Create `public.leads` with:

- `id`: generated UUID primary key.
- `full_name`: required text.
- `phone`: required, normalized to 10 digits before storage.
- `appointment_date`: required date.
- `appointment_time`: required time.
- `note`: optional text, maximum 500 characters.
- `source`: exactly `"main form"` or `"chat"`.
- `status`: text defaulting to `"new"`.
- `created_at`: UTC timestamp defaulting to the save time.
- `updated_at`: standard audit timestamp maintained by an update trigger.

Database protections:

- Enable Row Level Security and create **no public policies**.
- Grant table access only to `service_role`; do not grant direct access to `anon` or `authenticated`.
- Add a service-role-only save function that checks the daily cap and inserts atomically so simultaneous requests cannot bypass it.
- Revoke execution of that function from `public`, `anon`, and `authenticated`.

The repeat limit counts saved requests by normalized phone number and `created_at` in `America/Chicago`, independently of the appointment date. It is basic abuse reduction, not complete spam protection: different phone numbers can bypass it, and people sharing a number share the allowance.

### 2. Replace the mock with a validated server save

Replace the mock `submitLead` in `src/lib/leads.ts` with a TanStack server function that:

- Accepts only the existing booking fields plus the form source.
- Revalidates the trimmed name, exactly 10 US phone digits, valid date, non-past Central-time date, currently available Central-time slot, note length, and source allowlist.
- Rejects unexpected fields rather than silently accepting additional data.
- Uses the existing generated server-side Supabase admin client only inside the server handler.
- Stores only validated fields; no bank, card, ID, or transfer-amount columns are added.
- Rejects optional notes containing a Social Security number pattern (`123-45-6789` style) or 13+ consecutive digits, without saving them; normal 10-digit phone numbers remain allowed.
- Returns safe success/limit/failure results without exposing database or provider errors to visitors.

No new environment variables or secrets are needed.

### 3. Connect both forms and update only the requested messages

- Call the server function through `useServerFn` from the shared `BookingForm`.
- Label the main form as `"main form"` and `ChatBookingForm` as `"chat"`.
- Keep the selected appointment date and formatted time in the success state.
- Replace the old demo-only sentence with exactly:

  **“Request received. This is a demo site — to make sure your appointment is set, please call (651) 603-8622.”**

- On save failure, show a clear retry-or-call message containing **(651) 603-8622**.
- When the note check matches, show exactly: **“Please remove financial or ID details from your note.”**
- When the daily cap is reached, explain that the phone number has reached its daily request limit and show the same phone number.
- Preserve loading, retry, validation, mobile, and in-chat behavior.
- Leave the footer disclaimer and all unrelated page content unchanged.

### 4. Test and prove both save paths

Add focused tests for:

- Server rejection of invalid names, non-10-digit phones, past dates, unavailable times, unexpected fields, and invalid sources.
- Phone normalization and exact `"main form"` / `"chat"` source values.
- Rejection of SSN patterns and 13+ digit runs, acceptance of normal 10-digit phone numbers in notes, and the exact note-error message.
- Three same-phone requests in one Central day are allowed and the fourth is rejected.
- Exact success and failure messages, including the store phone number.

Then verify with real preview submissions:

1. Submit one clearly marked test request through the main form and one through the chat form.
2. Read the `leads` rows back through Supabase and confirm their fields and sources.
3. Confirm direct public table access is denied and database security checks introduce no new warnings.
4. Delete only those identified test rows by their UUIDs after verification.

Submissions will be visible to you in the Supabase `leads` table. This plan adds no admin page or email notifications.

## Expected file scope

- One new Supabase migration and regenerated Supabase types.
- `src/lib/leads.ts` and, if useful for separation, a small server-only lead helper and validation module.
- `src/components/booking/BookingForm.tsx` and `src/components/chat/ChatBookingForm.tsx` only for source wiring, server-function invocation, and requested messages.
- Focused booking/lead tests.

No changes to products, hero, navigation, chat AI prompts, visual styling, or footer content.
