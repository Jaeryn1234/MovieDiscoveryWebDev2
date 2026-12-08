import { z } from "zod";

export const commentSchema = z.object({
    content: z
        .string()
        .trim()
        .min(1, "Comment cannot be empty")
        .max(500, { error: "Comment cannot be more than 500 characters" }),

    rating: z
        .number({ error: "Please choose a star rating" })
        .int()
        .min(1, { error: "Please choose a star rating" })
        .max(5, { error: "Rating cannot be more than 5 stars" }),
});

export type CommentForm = z.infer<typeof commentSchema>;
