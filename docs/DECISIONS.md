# Key architecture decisions

- PostgreSQL is the source of truth for products, offers and observations.
- GTIN/EAN, manufacturer part number and exact model are used for identity; fuzzy text alone must not merge products.
- Prices are stored as integer pence to avoid floating-point errors.
- Every observation stores its timestamp and source reference.
- Verdicts are deterministic and explainable; AI may summarise evidence but cannot create or alter calculations.
- Historical price claims require a configurable minimum observation count and coverage checks.
- Affiliate links are tracked separately from the verdict engine.
- Retailer payment never changes ranking or verdict.
- Public read access is not enabled by default; security policies must be reviewed before deployment.
