import { z } from "zod";

export const commentSchema = z.object({
    content: z
        .string()
        .trim()
        .min(1, "Comment cannot be empty")
        .max(500, { error: "Comment cannot be more than 500 characters" }),
});

export type CommentForm = z.infer<typeof commentSchema>;
