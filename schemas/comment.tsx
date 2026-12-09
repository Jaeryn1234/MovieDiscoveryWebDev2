/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: This Zod schema validates a new comment.
 * Content must be 1-500 characters and rating must be a whole number from 1 to 5.
 */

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
