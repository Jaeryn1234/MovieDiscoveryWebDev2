import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error(
    "Missing Supabase configuration. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local."
  );
}

//2 create clients because your applciation needs to communciated with supabase in two different ways
//supabse is regular client, connects to your supabase project, does not manually attach a user's access token, userful for public request such as fetching movies that everyone can view

//supabseas authenticated client, attatched the logged in user's authorization token, allows supabase to identify the user when applying RLS policies
export const supabase = createClient(url, key);

export const supabaseAs = (authHeader: string) =>
    createClient(url, key, {
        global: {
            headers: {
                Authorization: authHeader,
            },
        },
    });