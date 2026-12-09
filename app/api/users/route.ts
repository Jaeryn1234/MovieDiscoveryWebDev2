/**
 * Author: Jaeryn, Bao Nguyen
 * Date: December 8, 2026
 * Program: This route reads all user profiles.
 * GET accepts a bearer token and returns every profile with its role name, ordered by last name.
 * Returns an error message with an appropriate HTTP status on failure.
 */

import { supabaseAs } from "@/lib/supabase";

export const GET = async (request: Request) => {
    // Get the user's authorization token
    const authHeader = request.headers.get("Authorization");

    if (!authHeader) {
        return Response.json(
            { error: "Unauthorized" },
            { status: 401 }
        );
    }

    // Create an authenticated Supabase client
    const supabase = supabaseAs(authHeader);

    const { data, error } = await supabase
        .from("profiles")
        .select(`
            *,
            roles (
                role_name
            )
        `)
        .order("last_name");

    if (error) {
        return Response.json(
            { error: error.message },
            { status: 500 }
        );
    }

    return Response.json(data);
};

// export const POST = async (request: Request) => {
//   const body = await request.json();
//   const result = profileSchema.safeParse(body);

//   if (!result.success) {
//     return Response.json(
//       { error: result.error.issues[0].message },
//       { status: 400 }
//     );
//   }


//     const { data, error } = await supabase
//     .from("profiles")
//     .insert(result.data)
//     .select()
//     .single();

//   if (error) {
//     return Response.json(
//       { error: error.message },
//       { status: 500 }
//     );
//   }

//   return Response.json(data, { status: 201 });
// };
