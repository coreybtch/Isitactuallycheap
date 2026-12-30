import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

function readBinding(runtime: Record<string, unknown>, expected: string): string | undefined {
  const direct = runtime[expected];
  if (typeof direct === "string" && direct.trim()) return direct.trim();
  const normalizedExpected = expected.replace(/[^a-z0-9]/gi, "").toLowerCase();
  const match = Object.entries(runtime).find(([name, value]) =>
    name.replace(/[^a-z0-9]/gi, "").toLowerCase() === normalizedExpected &&
    typeof value === "string" && value.trim()
  );
  return match?.[1] as string | undefined;
}

export async function GET(request: Request) {
  const context = getCloudflareContext();
  const runtime = context.env as unknown as Record<string, unknown>;
  const url = readBinding(runtime, "SUPABASE_URL") ?? process.env.SUPABASE_URL;
  const key = readBinding(runtime, "SUPABASE_SERVICE_ROLE_KEY") ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  const query = new URL(request.url).searchParams.get("q")?.trim();

  if (!url || !key) {
    return NextResponse.json(
      { error: "Live product search is not configured yet. Check the Cloudflare runtime variables." },
      { status: 503 }
    );
  }
  if (!query || query.length < 2) {
    return NextResponse.json({ error: "Enter at least two characters to search." }, { status: 400 });
  }
  if (query.length > 120) {
    return NextResponse.json({ error: "Search is too long." }, { status: 400 });
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const pattern = `%${query.replace(/[%,]/g, " ").replace(/\\s+/g, " ")}%`;
  const { data: products, error } = await supabase
    .from("products")
    .select("id,name,brand,model,gtin,category,image_url,slug")
    .or(`name.ilike.${pattern},brand.ilike.${pattern},model.ilike.${pattern},gtin.eq.${query}`)
    .order("name")
    .limit(20);

  if (error) {
    console.error("Supabase product search failed", { code: error.code ?? null, message: error.message, details: error.details, hint: error.hint });
    return NextResponse.json({ error: "Product search is temporarily unavailable.", diagnosticCode: error.code ?? null, diagnosticMessage: error.message }, { status: 500 });
  }
  if (!products?.length) return NextResponse.json({ products: [] });

  const ids = products.map((product) => product.id);
  const { data: offers, error: offerError } = await supabase
    .from("offers")
    .select("id,product_id,product_url,affiliate_url,price_pence,delivery_pence,availability,condition,seller_name,last_seen_at,retailers(name)")
    .in("product_id", ids)
    .eq("active", true)
    .eq("currency", "GBP")
    .order("price_pence")
    .limit(100);

  if (offerError) {
    return NextResponse.json({ error: "Product offers are temporarily unavailable." }, { status: 500 });
  }

  return NextResponse.json({
    products,
    offers: (offers ?? []).map((offer: any) => ({
      id: offer.id,
      product_id: offer.product_id,
      retailer_name: offer.retailers?.name ?? offer.seller_name ?? "Retailer",
      product_url: offer.product_url,
      affiliate_url: offer.affiliate_url,
      price_pence: offer.price_pence,
      delivery_pence: offer.delivery_pence,
      availability: offer.availability,
      condition: offer.condition,
      last_seen_at: offer.last_seen_at,
    })),
  });
}
