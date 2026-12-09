/**
 * Author: Jaeryn
 * Date: December 1, 2026
 * Program: This module validates profile fields used when creating or updating a profile.
 * Its input is an object with first name, last name, and role identifier values.
 * Zod trims the names and checks that they are present, while role_id must be a positive integer.
 * Successful parsing returns validated profile fields; invalid input returns validation issues.
 * ProfileZodForm is inferred from the schema for type-safe form handling.
 */
import {z} from "zod";

// Validate profile names and role selection.
export const profileSchema = z.object({
    first_name: z
        .string()
        .trim()
        .min(1, {error: "First name is required"}),
    last_name: z
        .string()
        .trim()
        .min(1, {error: "Last name is required"}),
    role_id: z
        .number({error: "Role is required"})
        .int({error: "Please select a valid role"})
        .positive("Please select a valid role"),
});

// TypeScript form type inferred from the runtime validation schema.
export type ProfileZodForm = z.infer<typeof profileSchema>;

