import {z} from "zod";

export const signInSchema = z.object({
    email: z
        .string()
        .trim()
        .email('Invalid Email'),
    password: z
        .string()
        .min(7, 'Password must have at least 7 characters')
});


export type SignInForm = z.infer<typeof signInSchema>;


//if email returns is not in database, say email does not have an account


