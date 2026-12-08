import { supabaseAs } from "@/lib/supabase";
import { supabase } from "@/lib/supabase";
import { movieSchema } from "@/schemas/movies";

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