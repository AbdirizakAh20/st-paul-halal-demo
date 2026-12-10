<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- All business facts live in `src/config/business.ts`; components read from it. Why: one place to keep facts accurate, and the future AI chat answers from it.
- Page sections are separate components in `src/components/sections`, layout pieces in `src/components/layout`. Why: build and review one section at a time.
- Booking submissions will go through `src/lib/leads.ts` `submitLead()`. Why: swap the mock for a Lovable Cloud save later without touching the form.
- Brand colors are tokens (`primary` deep green, `background` cream, `gold`) in `src/styles.css`. Why: consistent palette.
- Keep replaceable grocery image imports in `src/config/images.ts`. Why: real product photos can replace generic photos in one place.
- AI chat runs in a TanStack server function (`src/lib/chat.functions.ts` → `chat.server.ts`) calling Anthropic with `ANTHROPIC_API_KEY`; the system prompt is built from `src/config/business.ts`. Why: new Supabase Edge Functions are blocked on this stack, and one facts source keeps answers accurate.
- Chat session cap is counted server-side in the `chat_sessions` table via the service-role-only `increment_chat_session` RPC (`src/lib/chatLimit.server.ts`); the table intentionally has no RLS policies. Why: a browser-only count could be bypassed.
- The browser sends only the visitor's new chat message; the conversation is stored in `chat_sessions.history` and rebuilt on the server. Why: visitors must not be able to forge earlier assistant replies.
- `leads` and `chat_sessions` grant nothing to anon/authenticated (service_role only). Why: a second layer behind RLS.
- Booking leads save via `submitLead` (`src/lib/leads.functions.ts` → `leads.server.ts`) calling the service-role-only `insert_lead_limited` RPC, which enforces the per-phone Central-day cap atomically; `leads` has RLS with no policies. Why: visitors must never touch leads directly and the cap can't be raced.
- Saved leads trigger a bounded, awaited Resend notification through `leadNotify.server.ts`, using server-only configuration and the saved ID for idempotency; notification errors never change booking success. Why: send alerts only for persisted requests without losing successful bookings when email fails.
- Old `chat_sessions` rows (>24h by created_at) are deleted by the hourly SQL-only pg_cron job `delete-old-chat-sessions`. Why: keep stored chat history short-lived.
