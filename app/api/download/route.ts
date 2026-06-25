import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "../../../utils/supabase/server";

export async function GET(req: Request) {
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

    const { searchParams } = new URL(req.url);
    const templateId = searchParams.get("templateId");

    if (!templateId) {
      return NextResponse.json({ error: "Template ID is required." }, { status: 400 });
    }

    const { data: purchase, error: purchaseError } = await supabase
      .from("purchases")
      .select("id, status")
      .eq("user_id", user.id)
      .eq("template_id", templateId)
      .eq("status", "active")
      .maybeSingle();

    if (purchaseError || !purchase) {
      return NextResponse.json({ error: "Akses ditolak. Anda belum membeli template ini atau status pembayaran belum aktif." }, { status: 403 });
    }

    // Fetch actual template file_url if available
    const { data: templateData } = await supabase
      .from("templates")
      .select("file_url")
      .eq("id", templateId)
      .single();

    if (templateData?.file_url) {
      if (templateData.file_url.startsWith("http://") || templateData.file_url.startsWith("https://")) {
        return NextResponse.redirect(templateData.file_url);
      } else {
        // Generate a signed URL for private Supabase Storage files
        const { data: signedData, error: signedError } = await supabase.storage
          .from("template-files")
          .createSignedUrl(templateData.file_url, 60);

        if (!signedError && signedData?.signedUrl) {
          return NextResponse.redirect(signedData.signedUrl);
        }
      }
    }

    const fileContent = `==================================================\nREMEFLOW DIGITAL AGENCY - ASET DIGITAL TEMPLATE\n==================================================\nTemplate ID: ${templateId}\nLisensi: Personal Use License\nUser ID: ${user.id}\nPurchase ID: ${purchase.id}\nTanggal Unduh: ${new Date().toLocaleString("id-ID")}\n\nTerima kasih telah mempercayakan kebutuhan website bisnis/UMKM Anda kepada RemeFlow Digital Agency.\nFormat aset ini disajikan secara otomatis berbasis sistem web terintegrasi.`;
    
    return new Response(fileContent, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${templateId}-asset.zip"`,
      },
    });

  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : "Something went wrong";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
