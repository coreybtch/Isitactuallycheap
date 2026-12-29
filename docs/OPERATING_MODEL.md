# Operating model

## Product promise
Help UK shoppers understand whether a current price is good value using timestamped, exact-product evidence. The service is free to consumers. Commercial relationships must never affect the score or verdict.

## Initial wedge
Start with a controlled home-appliance catalogue (vacuum cleaners, air fryers and selected kitchen appliances). Expand only when product matching and feed quality are reliable.

## Verdict rules
- Never claim a 90-day low/average unless the minimum observation threshold is met.
- Compare exact model/variant, condition, currency and delivery basis.
- Show last checked time, sample count and confidence.
- Keep advertised RRP separate from observed selling-price history.
- Return `insufficient_data` when evidence is weak.
- Store raw source references and ingestion timestamps for audit.

## Data acquisition
Prioritise authorised affiliate product feeds, approved APIs and direct retailer agreements. Review terms, permitted storage duration, image/content licences, rate limits and attribution rules per source. Do not bypass access controls or scrape sites where prohibited.

## Revenue
1. Affiliate commissions from tracked purchases.
2. Clearly labelled display advertising.
3. Clearly labelled sponsored listings, never influencing verdicts.
4. Aggregated retailer analytics only where lawful, contractually permitted and privacy-safe.

## Human approvals
- Approve each retailer integration and its contract.
- Review complaints, corrections and legal escalation.
- Review unusual price anomalies before publishing high-impact claims.
- Approve material changes to scoring methodology.
- Review financial commitments and marketing spend.

## Daily operations
Automated: feed ingestion, validation, duplicate checks, history calculations, alert triggers, click analytics, backup checks and error notifications.
Human escalation: failed feeds beyond retry threshold, suspicious outliers, product identity ambiguity, retailer complaints, privacy requests and legal concerns.
