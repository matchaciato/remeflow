import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "../../../../utils/supabase/server";

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);

    const { sponsorId, action } = await req.json();

    if (!sponsorId || !action) {
      return NextResponse.json({ error: "Sponsor ID and action are required." }, { status: 400 });
    }

    if (action !== "impression" && action !== "click") {
      return NextResponse.json({ error: "Action must be either 'impression' or 'click'." }, { status: 400 });
    }

    // Insert tracking event
    const { error } = await supabase
      .from("sponsor_tracking")
      .insert({
        sponsor_id: sponsorId,
        action: action,
      });

    if (error) {
      return NextResponse.json({ error: "Gagal menyimpan data statistik: " + error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
