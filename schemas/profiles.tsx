import {z} from "zod";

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

export type ProfileZodForm = z.infer<typeof profileSchema>;

