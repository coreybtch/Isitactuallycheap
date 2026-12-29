import type { PriceObservation, PriceAnalysis, PriceVerdict } from "./types";

/**
 * Deterministic price analysis. It does not infer missing history.
 * A production pipeline should pass only observations for the exact same
 * product/variant, currency and comparable delivery basis.
 */
export function analysePrice(currentPrice: number, observations: PriceObservation[]): PriceAnalysis {
  const cutoff = Date.now() - 90 * 24 * 60 * 60 * 1000;
  const valid = observations
    .filter(o => o.currency === "GBP" && Number.isFinite(o.price_pence) && o.price_pence > 0)
    .filter(o => new Date(o.observed_at).getTime() >= cutoff)
    .map(o => o.price_pence)
    .sort((a,b) => a-b);

  if (valid.length < 10) {
    return { verdict: "insufficient_data", confidence: "low", currentPrice,
      low90: valid.length ? valid[0] : null,
      average90: valid.length ? Math.round(valid.reduce((a,b)=>a+b,0)/valid.length) : null,
      observations90: valid.length,
      explanation: "Not enough reliable observations to make a historical discount claim. We will keep collecting evidence." };
  }
  const low = valid[0];
  const avg = Math.round(valid.reduce((a,b)=>a+b,0)/valid.length);
  const nearLow = currentPrice <= low * 1.03;
  const belowAverage = currentPrice <= avg * 0.95;
  const aboveAverage = currentPrice >= avg * 1.05;
  let verdict: PriceVerdict = nearLow ? "near_low" : belowAverage ? "good" : aboveAverage ? "above_average" : "typical";
  const confidence = valid.length >= 45 ? "high" : valid.length >= 20 ? "medium" : "low";
  const explanation = verdict === "near_low"
    ? "The current price is within 3% of the lowest recorded price in our 90-day sample."
    : verdict === "good"
    ? "The current price is at least 5% below the recorded 90-day average."
    : verdict === "above_average"
    ? "The current price is at least 5% above the recorded 90-day average."
    : "The current price is close to the recorded 90-day average.";
  return { verdict, confidence, currentPrice, low90: low, average90: avg, observations90: valid.length, explanation };
}
export function pounds(pence: number | null | undefined) {
  return pence == null ? "Not available" : new Intl.NumberFormat("en-GB", {style:"currency",currency:"GBP"}).format(pence/100);
}
