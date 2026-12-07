import { useEffect, useRef } from "react";
import type { ChatMessage } from "@/lib/chat.server";

type Props = { messages: ChatMessage[]; loading: boolean; error: string | null };

export function ChatMessages({ messages, loading, error }: Props) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, loading, error]);

  return (
    <div className="flex flex-col gap-3" aria-live="polite">
      {messages.map((m, i) => (
        <div
          key={i}
          className={
            m.role === "user"
              ? "ml-8 self-end rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-base text-primary-foreground"
              : "mr-8 self-start rounded-2xl rounded-bl-sm bg-muted px-4 py-3 text-base text-foreground"
          }
        >
          {m.content}
        </div>
      ))}
      {loading && (
        <div className="mr-8 self-start rounded-2xl rounded-bl-sm bg-muted px-4 py-3 text-base text-muted-foreground">
          Typing…
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-base text-destructive">
          {error}
        </div>
      )}
      <div ref={endRef} />
    </div>
  );
}
