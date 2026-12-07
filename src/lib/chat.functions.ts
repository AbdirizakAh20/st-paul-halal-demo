import { createServerFn } from "@tanstack/react-start";
import { chatInputSchema } from "./chatSchema";
import { runChat } from "./chat.server";

export const sendChatMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => chatInputSchema.parse(d))
  .handler(async ({ data }) => runChat(data.messages));
