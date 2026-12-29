export type PriceVerdict = "near_low" | "good" | "typical" | "above_average" | "insufficient_data";
export type PriceObservation = { price_pence: number; observed_at: string; currency: "GBP"; availability?: string | null; delivery_pence?: number | null };
export type Product = { id: string; name: string; brand: string | null; model: string | null; gtin: string | null; category: string; image_url: string | null; slug: string; };
export type Offer = { id: string; product_id: string; retailer_name: string; product_url: string; price_pence: number; delivery_pence: number | null; availability: string | null; observed_at: string; affiliate_url: string | null; };
export type PriceAnalysis = { verdict: PriceVerdict; confidence: "low" | "medium" | "high"; currentPrice: number; low90: number | null; average90: number | null; observations90: number; explanation: string; };
