/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: This route reads and adds to the signed-in user's watchlist.
 * GET accepts a bearer token and returns the saved movies, newest first.
 * POST accepts a bearer token and a movie_id, validates it, then adds the movie.
 * The handlers return JSON on success or an error message with an appropriate HTTP status.
 */

import { z } from "zod";
import { supabase, supabaseAs } from "@/lib/supabase";
import { Movie } from "@/types/movies";

const watchlistSchema = z.object({
  movie_id: z.number().int().positive(),
});

// Returns the signed-in user's watchlist as a list of movies, most recently added first
export const GET = async (request: Request) => {
  const authHeader = request.headers.get("Authorization");

  if (!authHeader) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 1. Which movies did this user save? RLS only returns rows that belong to this user.
  const { data: saved, error } = await supabaseAs(authHeader)
    .from("watchlist")
    .select("movie_id")
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  if (saved.length === 0) {
    return Response.json([]);
  }

  // 2. Get the details of those movies. Movies are public, so the normal client can read them.
  // (Two simple queries instead of one joined query, so this still works if the link
  // between the watchlist and movies tables is ever lost again.)
  const movieIds: number[] = saved.map((row) => row.movie_id);

  const { data: movies, error: moviesError } = await supabase
    .from("movies")
    .select("*")
    .in("id", movieIds);

  if (moviesError) {
    return Response.json({ error: moviesError.message }, { status: 500 });
  }

  // Keep the watchlist order (newest first). Movies that were deleted are skipped.
  const watchlist = movieIds
    .map((id) => movies.find((movie: Movie) => movie.id === id))
    .filter((movie) => movie !== undefined);

  return Response.json(watchlist);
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
