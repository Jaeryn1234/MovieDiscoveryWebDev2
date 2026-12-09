/**
 * Author: Jaeryn, Bao Nguyen
 * Date: December 8, 2026
 * Program: This route updates and deletes one user profile.
 * PATCH accepts a bearer token and profile data, validates it with profileSchema, then updates the name and role.
 * DELETE accepts a bearer token, checks the requester is an admin, then deletes the user's account.
 * The handlers return JSON on success or an error message with an appropriate HTTP status.
 */

import { createClient } from "@supabase/supabase-js";
import { supabase, supabaseAs } from "@/lib/supabase";
import { profileSchema } from "@/schemas/profiles";

interface RouteProps {
  params: Promise<{ id: string }>;
}

//original code from demo but then it was having problems with the rls i added in supabase because a role_name cannot be changed by someone other than admin, so since I didn't learn how to deal with this in class with rls conflictions I used ai to fix my code for patch
export const PATCH = async (request: Request, { params }: RouteProps) => {
  //patch does 2 things: updates the profile and returns the updated profile
  const { id } = await params;
  const authHeader = request.headers.get("Authorization");

  if (!authHeader) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = supabaseAs(authHeader);
  const body = await request.json();
  const result = profileSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 }
    );
  }

  // Update names
  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      first_name: result.data.first_name,
      last_name: result.data.last_name
    })
    .eq("profile_id", id);

  if (profileError) {
    return Response.json({ error: profileError.message }, { status: 500 });
  }

  // Update role
  //supabase.rpc allows you to call a postgreSQL function from your Next.js code
  //function we created in supabase admin_update_role
  const { error: roleError } = await supabase.rpc("admin_update_role", {
    //passing the function parameters
    target_profile_id: id, //id comes from url
    new_role_id: result.data.role_id //from form
  });

  if (roleError) {
    return Response.json({ error: roleError.message }, { status: 500 });
  }

  // Return updated profile
  const { data, error } = await supabase
    .from("profiles")
    .select("*, roles(role_name)")
    .eq("profile_id", id)
    .single();

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json(data);
};

//had to use ai here to update the demo code from class because we didn't learn how to delete a supabase auth account (user) from supabase permanently. So I asked it to edit because the delete button was not working
//runs on the server. it checks that the requester is an admin and uses the secret key to delete the actual supabase auth account
export const DELETE = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const token = authHeader.slice(7);
  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabaseAs(authHeader)
    .from("profiles")
    .select("role_id")
    .eq("profile_id", user.id)
    .maybeSingle();
  if (profileError) {
    return Response.json({ error: profileError.message }, { status: 500 });
  }
  if (profile?.role_id !== 1) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  if (user.id === id) {
    return Response.json({ error: "You cannot delete your own account." }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return Response.json({ error: "Account deletion is not configured on the server." }, { status: 500 });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { error } = await adminClient.auth.admin.deleteUser(id);
  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ message: "Account deleted." });
};