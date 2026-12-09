/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: This route deletes a comment.
 * DELETE accepts a bearer token and a comment id in the URL.
 * RLS lets users delete only their own comments, and admins delete any comment.
 * Returns a success message, or an error message with an appropriate HTTP status.
 */

import { supabaseAs } from "@/lib/supabase";

interface RouteProps {
  params: Promise<{ id: string }>;
}

// Users can delete their own comments and admins can delete any comment (enforced by RLS in Supabase)
export const DELETE = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;
  const authHeader = request.headers.get("Authorization");

  if (!authHeader) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabaseAs(authHeader)
    .from("comments")
    .delete()
    .eq("id", id)
    .select();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  // RLS hides comments you are not allowed to delete, so nothing gets deleted
  if (data.length === 0) {
    return Response.json({ error: "Comment not found, or it is not yours to delete." }, { status: 404 });
  }

  return Response.json({ message: "Deleted." });
};
