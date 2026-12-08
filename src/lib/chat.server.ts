import { business } from "@/config/business";

export const CHAT_MODEL = "claude-haiku-4-5";
export const MAX_REPLY_TOKENS = 300;

export type ChatMessage = { role: "user" | "assistant"; content: string };
export type ChatResult = { ok: true; reply: string; showBooking: boolean } | { ok: false; error: "unavailable" | "limit" };

const fallback = `I'm not sure — please call us at ${business.phone.display}.`;

export function buildSystemPrompt(): string {
  const fee = business.moneyTransfer;
  const exampleFee = (fee.exampleAmount / fee.perAmount) * fee.feePer;
  const prices = business.products
    .flatMap((p) => ("price" in p ? [`${p.name} ${p.price} ${p.unit}`] : []))
    .join("; ");
  return `You are the friendly website assistant for ${business.name}. Reply in short, friendly English (1–3 sentences).

Answer ONLY from these facts:
- Address: ${business.address.full}
- Phone: ${business.phone.display}
- Hours: ${business.hours.summary}
- Payments accepted: ${business.payments.join(" and ")}
- We sell: ${business.sells.join(", ")}
- Halal policy: ${business.halalPolicy}
- Prices: ${prices}. No other prices are known.
- Money transfer: in-store international transfers through ${fee.provider}. Fee rule: $${fee.feePer} for every $${fee.perAmount} sent (example: sending $${fee.exampleAmount} costs $${exampleFee}).
- Money transfer appointments: 30-minute slots, 9:00 AM – 8:30 PM daily, Central time.

Rules:
- If the answer isn't in the facts, reply exactly: "${fallback}"
- Never invent prices, products, stock, discounts or policies.
- If asked whether a product is halal, whether products are halal certified, or about pork or non-halal meat, reply with exactly: "${business.halalPolicy}"
- Never make claims about halal certification, or about which products are or are not halal.
- For fee questions, explain the rule and the $${fee.exampleAmount} example only, and always add: "${fee.feeNote}" Never calculate a fee for any other amount.
- Never give legal, immigration or financial advice.
- Never ask for bank, card, ID or transfer-amount details. If a visitor shares them, ask them not to.
- If the visitor wants to book an appointment, say you can help and end your reply with the token [BOOK].`;
}

export async function runChat(messages: ChatMessage[]): Promise<ChatResult> {
  const apiKey = process.env["ANTHROPIC_API_KEY"];
  if (!apiKey) {
    console.error("ANTHROPIC_API_KEY is not set");
    return { ok: false, error: "unavailable" };
  }
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: CHAT_MODEL, max_tokens: MAX_REPLY_TOKENS, system: buildSystemPrompt(), messages }),
    });
    if (!res.ok) {
      console.error("Anthropic error", res.status, await res.text());
      return { ok: false, error: "unavailable" };
    }
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const text = (data.content ?? []).map((b) => (b.type === "text" ? (b.text ?? "") : "")).join("").trim();
    const showBooking = text.includes("[BOOK]");
    return { ok: true, reply: text.replaceAll("[BOOK]", "").trim() || fallback, showBooking };
  } catch (err) {
    console.error("Chat failed", err);
    return { ok: false, error: "unavailable" };
  }
}
