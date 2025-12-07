import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.43.4";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

serve(async (req) => {
  // Only handle POST requests
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      { status: 405 }
    );
  }

  try {
    // Get the auth header
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization header" }),
        { status: 401 }
      );
    }

    // Verify the JWT and get the session
    const token = authHeader.replace("Bearer ", "");
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401 }
      );
    }

    // Parse the request body
    const requestBody = await req.json();
    const { inviteeEmail, role, teamId } = requestBody;

    if (!inviteeEmail || !role || !teamId) {
      return new Response(
        JSON.stringify({
          error: "Missing required fields: inviteeEmail, role, teamId",
        }),
        { status: 400 }
      );
    }

    // Verify the user is a team admin
    const { data: teamMember } = await supabase
      .from("team_members")
      .select("role")
      .eq("team_id", teamId)
      .eq("user_id", user.id)
      .single();

    if (teamMember?.role !== "admin") {
      return new Response(
        JSON.stringify({ error: "Only team admins can invite members" }),
        { status: 403 }
      );
    }

    // Check if the invitee already exists as a user
    const { data: existingUser } = await supabase.auth.admin.listUsers();
    const inviteeUser = existingUser?.users?.find((u) => u.email === inviteeEmail);

    let inviteeId: string;
    if (inviteeUser) {
      inviteeId = inviteeUser.id;
    } else {
      // Create the user with a temporary password
      const tempPassword = Math.random().toString(36).slice(-12);
      const { data: newUser, error: createError } =
        await supabase.auth.admin.createUser({
          email: inviteeEmail,
          password: tempPassword,
          email_confirm: false, // They'll confirm by email
        });

      if (createError || !newUser?.user) {
        return new Response(
          JSON.stringify({ error: "Failed to create user for invitee" }),
          { status: 400 }
        );
      }

      inviteeId = newUser.user.id;
    }

    // Create the team member invitation
    const { data: invitation, error: inviteError } = await supabase
      .from("team_invitations")
      .insert([
        {
          team_id: teamId,
          inviter_id: user.id,
          invitee_id: inviteeId,
          invitee_email: inviteeEmail,
          role,
          status: "pending",
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (inviteError) {
      return new Response(
        JSON.stringify({ error: "Failed to create invitation" }),
        { status: 400 }
      );
    }

    // TODO: Send invitation email via Resend or similar
    // const emailResponse = await fetch("https://api.resend.com/emails", { ... })

    return new Response(
      JSON.stringify({
        success: true,
        invitation,
        message: "Team member invited successfully",
      }),
      { status: 201, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Internal server error" }),
      { status: 500 }
    );
  }
});
