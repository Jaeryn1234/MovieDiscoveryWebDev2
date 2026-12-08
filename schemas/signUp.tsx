import {z} from "zod";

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

export type SignUpForm = z.infer<typeof signUpSchema>;