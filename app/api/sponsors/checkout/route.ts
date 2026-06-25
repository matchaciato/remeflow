import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "../../../../utils/supabase/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "placeholder_secret");

const tierPrices: Record<string, { name: string; price: number }> = {
  silver: { name: "Silver Sponsor", price: 500000 },
  gold: { name: "Gold Sponsor", price: 1500000 },
  platinum: { name: "Platinum Sponsor", price: 3000000 },
};

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized. Silakan masuk terlebih dahulu." }, { status: 401 });
    }

    const { companyName, websiteUrl, email, tier, logoUrl } = await req.json();

    if (!companyName || !websiteUrl || !email || !tier || !logoUrl) {
      return NextResponse.json({ error: "Semua field wajib diisi." }, { status: 400 });
    }

    const tierInfo = tierPrices[tier];
    if (!tierInfo) {
      return NextResponse.json({ error: "Tier sponsorship tidak valid." }, { status: 400 });
    }

    const { data: sponsor, error: sponsorError } = await supabase
      .from("sponsors")
      .insert({
        user_id: user.id,
        company_name: companyName,
        website_url: websiteUrl,
        email: email,
        tier: tier,
        logo_url: logoUrl,
        status: "pending",
        amount: tierInfo.price,
      })
      .select()
      .single();

    if (sponsorError) {
      return NextResponse.json({ error: "Gagal menyimpan pengajuan sponsor ke database: " + sponsorError.message }, { status: 500 });
    }

    const origin = req.headers.get("origin") || "http://localhost:3000";
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "idr",
            product_data: {
              name: tierInfo.name,
              description: `Sponsorship RemeFlow Tier ${tierInfo.name} untuk UMKM`,
            },
            unit_amount: tierInfo.price * 100,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${origin}/dashboard?sponsorship_success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/sponsors`,
      client_reference_id: sponsor.id,
      customer_email: user.email,
      metadata: {
        type: "sponsorship",
        sponsorId: sponsor.id,
        userId: user.id,
      },
    });

    await supabase
      .from("sponsors")
      .update({ payment_intent_id: session.id })
      .eq("id", sponsor.id);

    return NextResponse.json({ url: session.url });
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
