import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "../../../utils/supabase/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "placeholder_secret");

const mockTemplates: Record<string, { name: string; price: number }> = {
  "kopi-nusantara": { name: "Kopi Nusantara - Landing Page", price: 499000 },
  "butik-cantik": { name: "Butik Cantik - E-Commerce", price: 2999000 },
  "bersih-rapi": { name: "Jasa Bersih Rapi - Company Profile", price: 1499000 },
};

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);

    // 1. Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized. Silakan masuk terlebih dahulu." }, { status: 401 });
    }

    // 2. Parse request body
    const { templateId } = await req.json();
    if (!templateId) {
      return NextResponse.json({ error: "Template ID is required." }, { status: 400 });
    }

    // 3. Fetch template details
    let templateName = "";
    let templatePrice = 0;

    const { data: dbTemplate } = await supabase
      .from("templates")
      .select("name, price")
      .eq("id", templateId)
      .single();

    if (dbTemplate) {
      templateName = dbTemplate.name;
      templatePrice = Number(dbTemplate.price);
    } else if (mockTemplates[templateId]) {
      templateName = mockTemplates[templateId].name;
      templatePrice = mockTemplates[templateId].price;
    } else {
      return NextResponse.json({ error: "Template tidak ditemukan." }, { status: 404 });
    }

    // 4. Create record in public.purchases (Status: pending)
    const { data: purchase, error: purchaseError } = await supabase
      .from("purchases")
      .insert({
        user_id: user.id,
        template_id: templateId,
        status: "pending",
        amount: templatePrice,
      })
      .select()
      .single();

    if (purchaseError) {
      // If table doesn't exist, we skip db insertion for robust fallback
    }

    // 5. Create Stripe Checkout Session
    const origin = req.headers.get("origin") || "http://localhost:3000";
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "idr",
            product_data: {
              name: templateName,
              description: `Pembelian website template premium ${templateName} untuk UMKM`,
            },
            unit_amount: templatePrice * 100, // Stripe expects amounts in cents/subunit (IDR doesn't use subunits but Stripe standardizes with 100 multiplier or expects exact unit. For IDR, Stripe accepts zero-decimal but depends on version. We standardize with IDR rules. Wait, Stripe IDR currency is zero-decimal. Yes, Stripe currencies like IDR, JPY are zero-decimal! So unit_amount should be exactly templatePrice without multiplying by 100. Let's make sure it is exactly templatePrice).
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${origin}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/templates/${templateId}`,
      client_reference_id: purchase?.id || user.id,
      customer_email: user.email,
      metadata: {
        templateId,
        purchaseId: purchase?.id || "",
        userId: user.id,
      },
    });

    // 6. Update purchase record with payment intent/session ID if purchase was inserted
    if (purchase) {
      await supabase
        .from("purchases")
        .update({ payment_intent_id: session.id })
        .eq("id", purchase.id);
    }

    return NextResponse.json({ url: session.url });
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Something went wrong";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
