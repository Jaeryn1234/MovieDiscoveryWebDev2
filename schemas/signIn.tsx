/**
 * Author: Jaeyrn
 * Date: December 1, 2026
 * Program: This module validates values submitted by the sign-in form.
 * Its input is an object containing an email address and password.
 * Zod trims and validates the email and checks that the password meets its minimum length.
 * Successful parsing returns the validated credentials; invalid input returns validation issues.
 * SignInForm is inferred from the schema for use by the sign-in form.
 */
import {z} from "zod";

// Validate the email and password fields accepted by sign-in.
export const signInSchema = z.object({
    email: z
        .string()
        .trim()
        .email('Invalid Email'),
    password: z
        .string()
        .min(7, 'Password must have at least 7 characters')
});


// TypeScript form type inferred from the runtime validation schema.
export type SignInForm = z.infer<typeof signInSchema>;


//if email returns is not in database, say email does not have an account


