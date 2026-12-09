/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: This route checks or removes one movie in the user's watchlist.
 * GET accepts a bearer token and movie id, and returns whether the movie is saved.
 * DELETE accepts a bearer token and movie id, and removes the movie from the watchlist.
 * The handlers return JSON on success or an error message with an appropriate HTTP status.
 */

import { supabaseAs } from "@/lib/supabase";

// id is the movie's id
interface RouteProps {
  params: Promise<{ id: string }>;
}

// Is this movie in the signed-in user's watchlist?
export const GET = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;
  const authHeader = request.headers.get("Authorization");

  if (!authHeader) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabaseAs(authHeader)
    .from("watchlist")
    .select("movie_id")
    .eq("movie_id", id);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ inWatchlist: data.length > 0 });
};

// Removes a movie from the signed-in user's watchlist
export const DELETE = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;
  const authHeader = request.headers.get("Authorization");

  if (!authHeader) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { error } = await supabaseAs(authHeader)
    .from("watchlist")
    .delete()
    .eq("movie_id", id);

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ message: "Removed from watchlist." });
};
