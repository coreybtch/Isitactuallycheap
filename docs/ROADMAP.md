# 90-day implementation roadmap

## Phase 0 — validation (weeks 1–2)
- Confirm business name, domain and trademark clearance.
- Apply to relevant affiliate programmes.
- Obtain written clarity on feed access, caching and content rights.
- Select 2–3 home-appliance subcategories.
- Test product matching against a manually reviewed sample.
- Confirm unit economics and expected commission ranges.

Gate: do not proceed to expensive build until at least one usable, authorised product data source is secured.

## Phase 1 — reliable data core (weeks 3–5)
- Deploy Supabase project and apply schema.
- Build one authorised feed adapter.
- Normalise product identifiers and offers.
- Record timestamped observations.
- Add anomaly detection, ingestion logs and retry queues.
- Build internal admin review tools.

Gate: exact-product matching and price records pass a manually audited test set.

## Phase 2 — consumer MVP (weeks 6–8)
- Product search and detail pages.
- 30/90-day charts where evidence supports them.
- Deterministic verdict and confidence explanation.
- Retailer comparison with delivery and stock context.
- Affiliate redirect and disclosure.
- Privacy-safe analytics.

Gate: no fabricated history, all affiliate redirects tested, data freshness visible.

## Phase 3 — launch and automate (weeks 9–12)
- Add email price alerts and unsubscribe flows.
- Add monitoring, backups and incident notifications.
- SEO landing pages generated only from quality-controlled records.
- Invite a small beta cohort.
- Measure search-to-click and click-to-sale conversion.
- Expand categories only when data quality and economics justify it.
