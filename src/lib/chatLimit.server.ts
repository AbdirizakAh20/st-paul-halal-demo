import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { MAX_SESSION_MESSAGES } from "./chatSchema";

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
