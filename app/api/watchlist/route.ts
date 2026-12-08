import { z } from "zod";
import { supabaseAs } from "@/lib/supabase";

const watchlistSchema = z.object({
  movie_id: z.number().int().positive(),
});

// Returns the signed-in user's watchlist as a list of movies, most recently added first
export const GET = async (request: Request) => {
  const authHeader = request.headers.get("Authorization");

  if (!authHeader) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  // RLS only returns rows that belong to this user
  const { data, error } = await supabaseAs(authHeader)
    .from("watchlist")
    .select("created_at, movies(*)")
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data.map((row) => row.movies).filter((movie) => movie !== null));
};

// Adds a movie to the signed-in user's watchlist
export const POST = async (request: Request) => {
  const authHeader = request.headers.get("Authorization");

  if (!authHeader) {
    return Response.json({ error: "You must be signed in to use a watchlist." }, { status: 401 });
  }

  const body = await request.json();
  const result = watchlistSchema.safeParse(body);

  if (!result.success) {
    return Response.json({ error: "Invalid movie id." }, { status: 400 });
  }

  // user_id is filled in by the database from the signed-in user
  const { error } = await supabaseAs(authHeader)
    .from("watchlist")
    .insert({ movie_id: result.data.movie_id });

  // 23505 means it is already in the watchlist, which is fine
  if (error && error.code !== "23505") {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ message: "Added to watchlist." }, { status: 201 });
};
