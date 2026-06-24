import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "placeholder_secret");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-url.supabase.co";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "placeholder-service-key";

// Admin client to update database bypassing RLS
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

export async function POST(req: Request) {
  const body = await req.text();
  const headersList = await headers();
  const sig = headersList.get("stripe-signature");

  let event: Stripe.Event;

  try {
    if (!sig) throw new Error("Missing stripe-signature header");
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || ""
    );
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Webhook Error: ${errorMessage}` }, { status: 400 });
  }

  // Handle the completion event
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    const type = session.metadata?.type;
    const sponsorId = session.metadata?.sponsorId;
    const purchaseId = session.metadata?.purchaseId;
    const templateId = session.metadata?.templateId;
    const userId = session.metadata?.userId;

    if (type === "sponsorship" && sponsorId) {
      await supabaseAdmin
        .from("sponsors")
        .update({ status: "active" })
        .eq("id", sponsorId);
      
      if (userId) {
        await supabaseAdmin
          .from("profiles")
          .update({ role: "sponsor" })
          .eq("id", userId);
      }
    } else if (purchaseId) {
      // Update existing purchase to active
      await supabaseAdmin
        .from("purchases")
        .update({ status: "active" })
        .eq("id", purchaseId);
    } else if (userId && templateId) {
      // Fallback insert if no purchase record was created before redirection
      await supabaseAdmin.from("purchases").insert({
        user_id: userId,
        template_id: templateId,
        status: "active",
        amount: session.amount_total ? session.amount_total : 0, // Keep in mind IDR is zero-decimal
        payment_intent_id: session.id,
      });
    }
  }

  return NextResponse.json({ received: true });
}

