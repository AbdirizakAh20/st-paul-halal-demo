import { z } from "zod";

export const MAX_MESSAGE_CHARS = 500;
export const MAX_HISTORY = 10;
export const MAX_SESSION_MESSAGES = 20;

// The browser sends only the visitor's new message; the server keeps the conversation.
export const chatInputSchema = z.object({
  sessionId: z.string().uuid(),
  message: z.string().trim().min(1).max(MAX_MESSAGE_CHARS),
});

export type ChatInput = z.infer<typeof chatInputSchema>;
