/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: This route reads upcoming movies.
 * GET accepts no input and returns movies that are not out yet, soonest first.
 * Returns an error message with status 500 if the query fails.
 */

import { supabase } from "@/lib/supabase";

// Coming soon movies, soonest first. Movies that are already out are left out.
export const GET = async () => {
  const { data, error } = await supabase
    .from("upcoming_movies")
    .select("*")
    .order("release_date");

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  // Today's date as "YYYY-MM-DD", which can be compared with release_date as text
  const today = new Date().toISOString().slice(0, 10);

  return Response.json(data.filter((movie) => movie.release_date >= today));
};
