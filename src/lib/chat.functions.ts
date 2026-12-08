import { createServerFn } from "@tanstack/react-start";
import { chatInputSchema } from "./chatSchema";
import { runChat, type ChatResult } from "./chat.server";
import { consumeChatMessage } from "./chatLimit.server";

export const sendChatMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => chatInputSchema.parse(d))
  .handler(async ({ data }): Promise<ChatResult> => {
    if (!(await consumeChatMessage(data.sessionId))) return { ok: false, error: "limit" };
    return runChat(data.messages);
  });
