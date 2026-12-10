# Email alerts for saved appointment requests

## Goal and scope
Send the store owner one Resend email after a new lead is successfully saved through either booking form. Keep the visitor’s booking success unchanged if email delivery fails.

No changes to the forms, page content, footer, validation, daily request limit, or database schema. No implementation code will be written until this plan is approved.

## Setup and one clarification
- `RESEND_API_KEY` and `LEAD_NOTIFY_EMAIL` have been saved through the secure secrets form. Their values are not exposed in chat or code.
- Use the requested plain server secret rather than linking a Resend connector; call Resend directly from server-only code.
- Sender: `onboarding@resend.dev`.
- **Resend restriction:** this sender only delivers to the Resend account owner’s verified email address. Confirm that this is the store owner’s notification address. If not, delivery needs a verified sending domain and a different sender; hold live delivery until that choice is resolved.
- If this change is also deployed to Vercel, configure both variables there securely and redeploy. Lovable’s saved secrets do not configure Vercel.

## Step 1 — Add the server-only email helper
Create a small helper in `src/lib/leadNotify.server.ts`.

- Read `RESEND_API_KEY` and `LEAD_NOTIFY_EMAIL` at request time, never from browser configuration or module-scope environment reads.
- Send to the single configured recipient; never accept a recipient from a visitor.
- Use exactly this subject: **New appointment request — St Paul Grocery**.
- Use a plain-text body with the validated name, normalized phone, appointment date, appointment time labeled Central (`America/Chicago`), and source (`main form` or `chat`). Include the note only when nonempty.
- Treat the appointment’s date and time as Central wall-clock values; do not accidentally reinterpret them as UTC.
- Include a bounded request timeout. Catch missing configuration, network errors, timeouts, and non-success responses.
- Log failures only on the server using a safe status/error classification, without credentials, recipient addresses, or booking details. Do not return email errors to the browser.

## Step 2 — Send only after saving
Connect the helper to the existing `submitLead` server-side saving path.

```text
Both booking forms
  → existing server validation
  → existing atomic lead save
     → failed save or daily limit: no email
     → saved lead ID: attempt email
        → email succeeds or fails: return existing booking success
```

- Invoke the helper only when `insert_lead_limited` returns a saved lead ID with no database error.
- Use that ID as Resend’s idempotency key so repeated email attempts for the same saved record do not create duplicate alerts.
- Await the bounded email attempt before returning; do not launch an untracked background request that could be dropped after the server response.
- Preserve the public result shape, current success sentence, and existing booking errors.
- This is best-effort notification, not guaranteed delivery: failed emails are logged, with no new queue, automatic retry system, or notification-status table.

## Step 3 — Add and run focused tests
Test concrete behavior with mocked saving and Resend calls:

- A successful save triggers one email attempt after the save completes.
- Invalid input sends no email.
- A database save failure sends no email.
- The fourth request blocked by the existing daily cap sends no email.
- Email content contains the exact subject, required fields, Central-time label, and each allowed source.
- A nonempty note is included; an empty note is omitted.
- The saved lead ID supplies the idempotency key.
- Resend rejection, network failure, timeout, or missing configuration still returns booking success.

Run these tests and the existing lead-validation and booking-form tests.

## Step 4 — Verify both forms and stop
Once the recipient restriction is resolved:

1. Submit one clearly marked test appointment through the main form and one through the chat form.
2. Confirm both private lead rows were saved with their correct sources and both forms show their existing success state.
3. Check Resend’s delivery records for the two email attempts. Ask the owner to confirm receipt; provider acceptance alone is not inbox verification.
4. Verify the failure case with a mocked email failure, without replacing real credentials: the lead still saves and booking succeeds.
5. Delete only the identified test lead rows by UUID after verification. Test emails cannot be recalled.
6. Review the change and stop, with all unrelated content and behavior untouched.

## Technical scope
- New server-only notification helper and focused tests.
- Minimal change in the existing lead-save helper/server-function path.
- Update the architecture rule and task checklist during implementation only.
- No new dependencies needed: use the runtime’s native `fetch` to call Resend’s `POST /emails` endpoint.
- Keep both variables server-only, with no `VITE_` prefix, committed environment values, or client-side Resend calls.
