import {z} from "zod";

export const movieSchema = z.object({
    title: z
        .string()
        .trim()
        .min(1, "Title is required")
        .max(100, {error: "Title cannot be more than 100 characters"}),

    genre: z
        .string()
        .trim()
        .min(1, "Genre is required")
        .max(100, {error: "Genre cannot be more than 100 characters"}),

    release_year: z
        .number()
        .min(1878, {error: "Release year must be 1878 or later"}),

    rating: z
        .number()
        .min(1, {error: "Rating must be at least 1"})
        .max(5, {error: "Rating cannot be higher than 5"}),

    age_rating: z
        .string()
        .trim()
        .min(1, "Age rating is required")
        .max(10, {error: "Age rating cannot be more than 10 characters"}),

    description: z
        .string()
        .trim()
        .min(1, "Description is required"),

    cast: z
        .string()
        .trim()
        .min(1, "Cast is required"),

    content_advisory: z
        .string()
        .trim()
        .min(1, "Content advisory is required"),

    image_url: z
        .url({error: "Please enter a valid image URL"})
        .nullable()
        .optional()
        .or(z.literal("")),
});

export type MovieZodForm = z.infer<typeof movieSchema>;
