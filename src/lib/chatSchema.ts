import { z } from "zod";

export const MAX_MESSAGE_CHARS = 500;
export const MAX_HISTORY = 10;
export const MAX_SESSION_MESSAGES = 20;

export const chatInputSchema = z.object({
  sessionId: z.string().uuid(),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(MAX_MESSAGE_CHARS),
      }),
    )
    .min(1)
    .max(MAX_HISTORY)
    .refine((m) => m[0]?.role === "user" && m[m.length - 1]?.role === "user", "Conversation must start and end with a visitor message."),
});

export type ChatInput = z.infer<typeof chatInputSchema>;
