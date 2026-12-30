import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

type EbayItem = {
  itemId?: string;
  title?: string;
  itemWebUrl?: string;
  price?: { value?: string; currency?: string };
  shippingOptions?: Array<{ shippingCost?: { value?: string; currency?: string } }>;
  condition?: string;
  itemLocation?: { country?: string };
  seller?: { username?: string; feedbackPercentage?: string };
  image?: { imageUrl?: string };
  gtin?: string[];
  categories?: Array<{ categoryName?: string }>;
};

function getEnv(env: Record<string, unknown>, name: string): string | undefined {
  const value = env[name] ?? process.env[name];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

async function getEbayToken(clientId: string, clientSecret: string) {
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await fetch("https://api.ebay.com/identity/v1/oauth2/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      scope: "https://api.ebay.com/oauth/api_scope",
    }),
    cache: "no-store",
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error("eBay OAuth failed", response.status, detail.slice(0, 500));
    throw new Error("eBay authentication failed. Check the application credentials.");
  }
  const data = await response.json() as { access_token?: string };
  if (!data.access_token) throw new Error("eBay did not return an access token.");
  return data.access_token;
}

export async function GET(request: Request) {
  const context = getCloudflareContext();
  const env = context.env as unknown as Record<string, unknown>;
  const clientId = getEnv(env, "EBAY_CLIENT_ID");
  const clientSecret = getEnv(env, "EBAY_CLIENT_SECRET");
  const q = new URL(request.url).searchParams.get("q")?.trim();

  if (!clientId || !clientSecret) {
    return NextResponse.json({
      status: "not_configured",
      message: "eBay search is built but needs EBAY_CLIENT_ID and EBAY_CLIENT_SECRET in Cloudflare secrets.",
      products: [],
    }, { status: 503 });
  }
  if (!q || q.length < 2 || q.length > 100) {
    return NextResponse.json({ error: "Enter a search between 2 and 100 characters." }, { status: 400 });
  }

  try {
    const token = await getEbayToken(clientId, clientSecret);
    const endpoint = new URL("https://api.ebay.com/buy/browse/v1/item_summary/search");
    endpoint.searchParams.set("q", q);
    endpoint.searchParams.set("limit", "20");
    endpoint.searchParams.set("filter", "buyingOptions:{FIXED_PRICE},itemLocationCountry:GB");
    const response = await fetch(endpoint, {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-EBAY-C-MARKETPLACE-ID": "EBAY_GB",
        "Accept": "application/json",
      },
      cache: "no-store",
    });
    if (!response.ok) {
      const detail = await response.text();
      console.error("eBay Browse API failed", response.status, detail.slice(0, 500));
      return NextResponse.json({ error: "eBay search is temporarily unavailable.", status: response.status }, { status: 502 });
    }
    const payload = await response.json() as { itemSummaries?: EbayItem[]; total?: number };
    const products = (payload.itemSummaries ?? []).map((item) => {
      const shipping = item.shippingOptions?.[0]?.shippingCost;
      const price = item.price;
      return {
        source: "eBay UK",
        sourceItemId: item.itemId ?? null,
        title: item.title ?? "Untitled listing",
        price: price?.value && price.currency === "GBP" ? Number(price.value) : null,
        currency: price?.currency ?? null,
        delivery: shipping?.value ? Number(shipping.value) : null,
        deliveryCurrency: shipping?.currency ?? null,
        condition: item.condition ?? "Not stated",
        seller: item.seller?.username ?? null,
        sellerFeedback: item.seller?.feedbackPercentage ?? null,
        locationCountry: item.itemLocation?.country ?? null,
        gtin: item.gtin ?? [],
        category: item.categories?.[0]?.categoryName ?? null,
        image: item.image?.imageUrl ?? null,
        url: item.itemWebUrl ?? null,
      };
    });
    return NextResponse.json({
      source: "eBay Browse API",
      marketplace: "EBAY_GB",
      totalAvailable: payload.total ?? products.length,
      products,
      note: "These are live marketplace listings, not verified exact-product matches or historical price verdicts.",
    });
  } catch (error) {
    console.error("eBay integration error", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "eBay search failed." }, { status: 502 });
  }
}
