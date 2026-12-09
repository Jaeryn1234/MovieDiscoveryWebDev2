/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: This route reads and creates comments for one movie.
 * GET accepts a movie id and returns its comments, newest first.
 * POST accepts a bearer token and comment data, validates it with commentSchema, then inserts it.
 * The handlers return comment JSON on success or an error message with an appropriate HTTP status.
 */

import { supabase, supabaseAs } from "@/lib/supabase";
import { commentSchema } from "@/schemas/comment";

interface RouteProps {
  params: Promise<{ id: string }>;
}

// Anyone (including guests) can read a movie's comments, newest first
export const GET = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;

  const { data, error } = await supabase
    .from("comments")
    .select("*")
    .eq("movie_id", id)
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data);
};

// Only signed-in users can post. The database fills in user_id and author_name itself.
export const POST = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;
  const movieId = Number(id);

  if (!Number.isInteger(movieId)) {
    return Response.json({ error: "Invalid movie id." }, { status: 400 });
  }

  const authHeader = request.headers.get("Authorization");

  if (!authHeader) {
    return Response.json({ error: "You must be signed in to comment." }, { status: 401 });
  }

  const body = await request.json();
  const result = commentSchema.safeParse(body);

  if (!result.success) {
    return Response.json({ error: result.error.issues[0].message }, { status: 400 });
  }

  const { data, error } = await supabaseAs(authHeader)
    .from("comments")
    .insert({ movie_id: movieId, content: result.data.content, rating: result.data.rating })
    .select()
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data, { status: 201 });
};
