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

    // Verify user is admin
    const { data: userData } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (userData?.role !== "admin") {
      return new Response(
        JSON.stringify({ error: "Only admins can create drivers" }),
        { status: 403 }
      );
    }

    // Parse the request body
    const requestBody = await req.json();
    const { email, password, firstName, lastName, phoneNumber } = requestBody;

    // Validate required fields
    if (!email || !password || !firstName || !lastName) {
      return new Response(
        JSON.stringify({
          error: "Missing required fields: email, password, firstName, lastName",
        }),
        { status: 400 }
      );
    }

    // Create the driver user
    const { data: authData, error: signUpError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        firstName,
        lastName,
        phoneNumber: phoneNumber || null,
        role: "driver",
      },
    });

    if (signUpError || !authData?.user) {
      return new Response(
        JSON.stringify({ error: signUpError?.message || "Failed to create user" }),
        { status: 400 }
      );
    }

    // Create driver profile in public.drivers table
    const { data: driverData, error: driverError } = await supabase
      .from("drivers")
      .insert([
        {
          id: authData.user.id,
          email,
          first_name: firstName,
          last_name: lastName,
          phone_number: phoneNumber || null,
          status: "active",
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (driverError) {
      // Clean up the auth user if driver creation failed
      await supabase.auth.admin.deleteUser(authData.user.id);
      return new Response(
        JSON.stringify({ error: "Failed to create driver profile" }),
        { status: 400 }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        driver: driverData,
        message: "Driver created successfully",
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
