/**
 * Author: Jaeyrn
 * Date: December 4, 2026
 * Program: This route returns profile records for the user-management view.
 * GET receives a request with a bearer token and rejects requests without authorization.
 * It queries profiles with their related role names and sorts the results by last name.
 * The response contains the profile list as JSON, or an error message with an HTTP status.
 * The database's row-level security applies the signed-in user's access permissions.
 */
import { supabaseAs } from "@/lib/supabase";

// Read the authorized user's profile list, including related role names.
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
