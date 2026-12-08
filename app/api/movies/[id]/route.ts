import { supabaseAs } from "@/lib/supabase"
import { movieSchema } from "@/schemas/movies";

interface RouteProps {
  params: Promise<{ id: string }>;
}

export const PATCH = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;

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
    .update(result.data)
    .eq("id", id)
    .select();

  if (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }

  if (data.length === 0) {
    return Response.json(
      { error: "No movie with that id." },
      { status: 404 }
    );
  }

  return Response.json(data[0]);
};

export const DELETE = async (request: Request, { params }: RouteProps) => {
  const { id} = await params;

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

  const { data, error } = await supabase
    .from("movies")
    .delete()
    .eq("id", id)
    .select();

  if (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }

  if (data.length === 0) {
    return Response.json(
      { error: "No movie with that id." },
      { status: 404 }
    );
  }

  return Response.json({ message: "Deleted." });
};
