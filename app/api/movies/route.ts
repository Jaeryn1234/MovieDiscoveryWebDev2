/**
 * Author: Jaeyrn
 * Date: December 4, 2026
 * Program: This route reads movie records and creates new movies.
 * GET accepts no input and returns all movies ordered by release year.
 * POST accepts a bearer token and movie data in the request body, then validates it with movieSchema.
 * Valid movie data is inserted using the authenticated Supabase client.
 * The handlers return movie JSON on success or an error message with an appropriate HTTP status.
 */
import { supabaseAs } from "@/lib/supabase";
import { supabase } from "@/lib/supabase";
import { movieSchema } from "@/schemas/movies";

// Return the movie collection in release-year order.
export const GET = async () => {
  const { data, error } = await supabase
    .from("movies")
    .select("*")
    .order("release_year");

  if (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return Response.json(data);
};

// Authenticate, validate, and insert a new movie record.
export const POST = async (request: Request) => {
  // Get the user's authorization token
  const authHeader = request.headers.get("Authorization");

  if (!authHeader) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  // Create a Supabase client using the user's token
  const supabase = supabaseAs(authHeader);
  const body = await request.json();
  const result = movieSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 }
    );
  }
    const { data, error } = await supabase
    .from("movies")
    .insert(result.data)
    .select()
    .single();

  if (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return Response.json(data, { status: 201 });
};