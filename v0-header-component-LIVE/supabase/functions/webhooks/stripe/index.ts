import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.43.4";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const stripeWebhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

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
    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature || !stripeWebhookSecret) {
      return new Response(
        JSON.stringify({ error: "Missing signature" }),
        { status: 400 }
      );
    }

    // Verify the webhook signature (simplified - use stripe library in production)
    // In production, use: const event = stripe.webhooks.constructEvent(body, signature, secret)
    const event = JSON.parse(body);

    // Handle different event types
    switch (event.type) {
      case "charge.failed":
        await handleChargeFailed(event.data.object);
        break;

      case "charge.succeeded":
        await handleChargeSucceeded(event.data.object);
        break;

      case "customer.subscription.updated":
        await handleSubscriptionUpdated(event.data.object);
        break;

      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return new Response(
      JSON.stringify({ received: true }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Internal server error" }),
      { status: 500 }
    );
  }
});

async function handleChargeFailed(charge: any) {
  console.log("Charge failed:", charge.id);
  // Log to database
  await supabase.from("payment_events").insert([
    {
      stripe_id: charge.id,
      event_type: "charge.failed",
      data: charge,
      processed_at: new Date().toISOString(),
    },
  ]);
}

async function handleChargeSucceeded(charge: any) {
  console.log("Charge succeeded:", charge.id);
  // Update subscription/billing status in database
  await supabase.from("payment_events").insert([
    {
      stripe_id: charge.id,
      event_type: "charge.succeeded",
      data: charge,
      processed_at: new Date().toISOString(),
    },
  ]);
}

async function handleSubscriptionUpdated(subscription: any) {
  console.log("Subscription updated:", subscription.id);
  // Update user's subscription status
  await supabase
    .from("subscriptions")
    .upsert([
      {
        stripe_subscription_id: subscription.id,
        stripe_customer_id: subscription.customer,
        status: subscription.status,
        current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
        updated_at: new Date().toISOString(),
      },
    ]);
}

async function handleSubscriptionDeleted(subscription: any) {
  console.log("Subscription deleted:", subscription.id);
  // Mark subscription as cancelled
  await supabase
    .from("subscriptions")
    .update({ status: "canceled", updated_at: new Date().toISOString() })
    .eq("stripe_subscription_id", subscription.id);
}
