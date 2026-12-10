import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { MAX_HISTORY, MAX_SESSION_MESSAGES } from "./chatSchema";
import type { ChatMessage } from "./chat.server";

// Counts one visitor message; returns false once the session has used its limit.
export async function consumeChatMessage(sessionId: string): Promise<boolean> {
  const { data, error } = await supabaseAdmin.rpc("increment_chat_session", {
    _session_id: sessionId,
    _limit: MAX_SESSION_MESSAGES,
  });
  if (error) {
    console.error("Chat limit check failed", error.message);
    return false;
  }
  return typeof data === "number";
}

export async function loadHistory(sessionId: string): Promise<ChatMessage[]> {
  const { data, error } = await supabaseAdmin.from("chat_sessions").select("history").eq("session_id", sessionId).maybeSingle();
  if (error) throw new Error(error.message);
  return Array.isArray(data?.history) ? (data.history as ChatMessage[]) : [];
}

export async function saveHistory(sessionId: string, history: ChatMessage[]): Promise<void> {
  const { error } = await supabaseAdmin.from("chat_sessions").update({ history: trimHistory(history) }).eq("session_id", sessionId);
  if (error) console.error("Chat history save failed", error.message);
}

// Last MAX_HISTORY messages, always starting with a visitor message.
export function trimHistory(history: ChatMessage[]): ChatMessage[] {
  let h = history.slice(-MAX_HISTORY);
  while (h.length && h[0]?.role !== "user") h = h.slice(1);
  return h;
}
