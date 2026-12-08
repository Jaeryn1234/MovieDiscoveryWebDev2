/**
 * Author: Jaeyrn
 * Date: December 1, 2026
 * Program: This module validates values submitted by the sign-up form.
 * Its input is an object containing first name, last name, email, password, and confirmation.
 * Zod trims the names and email, checks required lengths and email format, and compares passwords.
 * Successful parsing returns validated values; invalid input returns field-specific issues.
 * SignUpForm is inferred from the schema so form code uses the same validated shape.
 */
import {z} from "zod";

// Validate and normalize sign-up fields, including matching password values.
export const signUpSchema = z.object({
    first_name: z
        .string()
        .min(1, {error: "First name required"})
        .max(50, {error: "Keep first name under 50 characters"})
        .trim(),
    last_name: z
        .string()
        .min(1, {error: "Last name required"})
        .max(50, {error: "Keep last name under 50 characters"})
        .trim(),
    email: z
        .string()
        .trim()
        .email('Email address is not valid'),
    password: z
        .string()
        .min(7, 'Password must have at least 7 characters')
        .max(25, 'Password must not have more than 25 characters'),
    confirm_password: z.
        string()
        .min(7, 'Password must be at least 7 characters'),
}).refine((data) => data.password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password']
});

// TypeScript form type inferred from the runtime validation schema.
export type SignUpForm = z.infer<typeof signUpSchema>;