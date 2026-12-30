# IsItActuallyCheap — starter platform

A Next.js + Supabase starter for an independent UK price transparency platform.

## Current state

The repository contains:
- Consumer homepage with database-backed product search UI.
- Server-side product search API at `/api/products/search?q=...`.
- Initial PostgreSQL schema for products, retailers, offers, observations, alerts and affiliate clicks.
- Deterministic price-analysis function with a minimum evidence threshold.
- Health endpoint at `/api/health`.
- Protected placeholder ingestion endpoint.

The product search API is implemented but requires a configured Supabase project and populated catalogue. It does not create product data or connect retailer feeds by itself. No approved retailer adapters, customer authentication, email delivery, alert scheduler or production admin console are currently implemented. Do not describe this as a fully live price comparison service until those pieces are built and tested.

## Requirements

- Node.js 20+
- Supabase project
- npm

## Database setup

1. Create a Supabase project.
2. In Supabase, open SQL Editor and run the complete `supabase/schema.sql` file from this repository.\n3. Then run `supabase/migrations/20261230140000_grant_backend_table_access.sql` in the SQL Editor. This grants the server-side `service_role` permission to read the catalogue tables without exposing them to public clients.
4. In Supabase project settings, copy the Project URL and server-side secret key.
5. In Cloudflare, open the `isitactuallycheap` Worker, then Settings → Variables and Secrets.
6. Add:
   - `NEXT_PUBLIC_SUPABASE_URL` = Supabase Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = Supabase Supabase secret key (server-side; never publish it)
7. Redeploy the Worker after saving the variables.
8. Check `/api/health`. It should report `databaseConfigured: true`.
9. Add a small set of test products, retailers and offers through the Supabase Table Editor. Use only products and offer data you have permission to store and display.
10. Test product search at `/api/products/search?q=...` and through the homepage.

**Security:** Never put the service-role key in browser code, a public repository, screenshots or a public message. It bypasses row-level security and must remain a Worker secret. Do not enable public table access just to make search work; the search API accesses the database server-side.

## Local setup

1. Copy `.env.example` to `.env.local`.
2. Add the Supabase Project URL and service-role key to the local environment file.
3. Install dependencies: `npm install`.
4. Start locally: `npm run dev`.
5. Open `http://localhost:3000`.

The health endpoint is `/api/health`.

## Retailer data and permissions

For each source, document:
- Contract/programme approval.
- Permitted API/feed usage.
- Rate limits.
- Price and stock freshness.
- Product image and description rights.
- Historical storage/caching permissions.
- Affiliate attribution and disclosure rules.

Implement one authorised adapter at a time. Do not use generic scraping as a substitute for permission. The ingestion endpoint remains a protected placeholder until an approved adapter exists.

## Deploy to Cloudflare Workers

This project uses the OpenNext adapter for Cloudflare Workers.

The Worker is configured through `wrangler.jsonc`. If Cloudflare is connected to the GitHub repository for automatic builds, pushes to the configured production branch should trigger deployment. Verify the latest deployment in Cloudflare Workers & Pages before assuming a commit is live.

For local deployment, use Node.js 20+, run `npm install`, then `npm run preview` to test in the Workers runtime and `npm run deploy` to deploy.

## Next engineering milestones

1. Complete Supabase provisioning and secure environment configuration.
2. Add an authenticated admin workflow for reviewing exact product identities and offers.
3. Implement the first authorised retailer feed adapter.
4. Persist timestamped price observations and expose evidence-backed history.
5. Add affiliate redirects and conversion reconciliation.
6. Add email price alerts with verification, unsubscribe and consent records.
7. Add admin operations dashboard, rate limiting, monitoring and backup/restore tests.


## eBay UK live listing search

An official eBay Browse API adapter is available at:

`/api/retailers/ebay/search?q=search-term`

It uses eBay's OAuth client-credentials flow and searches the UK marketplace for fixed-price listings located in Great Britain. It returns listing-level prices and seller information. These are marketplace listings, **not** automatically verified exact-product matches, a complete retailer comparison, or a historical price verdict.

To enable it:
1. Create an application in the eBay Developers Program and obtain the production Application (Client ID) and Cert ID (Client Secret).
2. In Cloudflare Worker settings, add these as encrypted secrets:
   - `EBAY_CLIENT_ID`
   - `EBAY_CLIENT_SECRET`
3. Deploy the Worker, then test `/api/retailers/ebay/search?q=iphone`.

Never place eBay credentials in browser code or commit them to GitHub. The adapter currently searches on demand; it does not yet persist listings or create price-history observations. Before using listings commercially, review eBay's current API terms and eBay Partner Network requirements. eBay Browse API documentation: https://developer.ebay.com/api-docs/buy/browse_api
