import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircle, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { business } from "@/config/business";
import { sendChatMessage } from "@/lib/chat.functions";
import type { ChatMessage } from "@/lib/chat.server";
import { MAX_HISTORY, MAX_MESSAGE_CHARS } from "@/lib/chatSchema";

function getSessionId(): string {
  const key = "chat-session-id";
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(key, id);
  }
  return id;
}
import { ChatMessages } from "./ChatMessages";
import { SuggestedChips } from "./SuggestedChips";
import { ChatBookingForm } from "./ChatBookingForm";

const CHIPS = ["What are your hours?", "How much is the transfer fee?", "Do you take SNAP/EBT?"];
const LIMIT = `You've reached the chat limit for this visit — please call ${business.phone.display} or book below.`;
const UNAVAILABLE = `Chat is unavailable — please call ${business.phone.display}.`;
const GREETING: ChatMessage = {
  role: "assistant",
  content: `Hi! I can answer questions about ${business.shortName}, our hours, prices and money transfers.`,
};

export function ChatWidget() {
  const send = useServerFn(sendChatMessage);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showBooking, setShowBooking] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [limitReached, setLimitReached] = useState(false);

  async function ask(text: string) {
    const content = text.trim().slice(0, MAX_MESSAGE_CHARS);
    if (!content || loading || limitReached) return;
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setInput("");
    setError(null);
    setLoading(true);
    try {
      // Server needs the history to start with a visitor message.
      let history = next.slice(-MAX_HISTORY);
      while (history[0]?.role !== "user") history = history.slice(1);
      const res = await send({ data: { sessionId: getSessionId(), messages: history } });
      if (res.ok) {
        setMessages((m) => [...m, { role: "assistant", content: res.reply }]);
        if (res.showBooking) setShowBooking(true);
      } else {
        setError(res.error === "limit" ? LIMIT : UNAVAILABLE);
        if (res.error === "limit") setLimitReached(true);
      }
    } catch {
      setError(UNAVAILABLE);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void ask(input);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open chat"
        className="fixed bottom-24 right-4 z-40 flex h-14 items-center gap-2 rounded-full bg-primary px-5 text-base font-semibold text-primary-foreground shadow-lg transition-transform hover:scale-105 md:bottom-6 md:right-6"
      >
        <MessageCircle className="size-6" /> Ask us
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Chat with us"
      className="fixed inset-0 z-50 flex flex-col bg-background md:inset-auto md:bottom-6 md:right-6 md:h-[600px] md:max-h-[calc(100vh-3rem)] md:w-[380px] md:rounded-2xl md:border md:border-border md:shadow-2xl"
    >
      <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground md:rounded-t-2xl">
        <p className="font-display text-lg font-semibold">Ask {business.shortName}</p>
        <Button variant="ghost" size="icon" aria-label="Close chat" onClick={() => setOpen(false)} className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
          <X />
        </Button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <ChatMessages messages={messages} loading={loading} error={error} />
        {messages.length === 1 && <SuggestedChips chips={CHIPS} disabled={loading} onPick={(c) => void ask(c)} />}
        {bookingOpen && <ChatBookingForm />}
      </div>

      <div className="space-y-2 border-t border-border p-3">
        <Button type="button" variant={showBooking ? "gold" : "outline"} size="lg" className="w-full" onClick={() => setBookingOpen((v) => !v)}>
          {bookingOpen ? "Hide booking form" : "Book an appointment"}
        </Button>
        <form onSubmit={onSubmit} className="flex gap-2">
          <label htmlFor="chat-input" className="sr-only">Your message</label>
          <input
            id="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={MAX_MESSAGE_CHARS}
            disabled={limitReached}
            placeholder="Type your question…"
            className="h-12 min-w-0 flex-1 rounded-xl border border-input bg-background px-4 text-base outline-hidden focus:ring-2 focus:ring-ring"
          />
          <Button type="submit" size="icon" aria-label="Send" disabled={loading || limitReached || !input.trim()} className="size-12">
            <Send />
          </Button>
        </form>
        <p className="text-sm text-muted-foreground">Please don't share bank, card or ID details here.</p>
      </div>
    </div>
  );
}
