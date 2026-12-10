import { createServerFn } from "@tanstack/react-start";
import { chatInputSchema } from "./chatSchema";
import { runChat, type ChatResult } from "./chat.server";
import { consumeChatMessage, loadHistory, saveHistory, trimHistory } from "./chatLimit.server";

export const sendChatMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => chatInputSchema.parse(d))
  .handler(async ({ data }): Promise<ChatResult> => {
    if (!(await consumeChatMessage(data.sessionId))) return { ok: false, error: "limit" };
    let past;
    try {
      past = await loadHistory(data.sessionId);
    } catch (e) {
      console.error("Chat history load failed", e);
      return { ok: false, error: "unavailable" };
    }
    const convo = trimHistory([...past, { role: "user", content: data.message }]);
    const res = await runChat(convo);
    if (res.ok) await saveHistory(data.sessionId, [...convo, { role: "assistant", content: res.reply }]);
    return res;
  });
