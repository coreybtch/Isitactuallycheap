# IsItActuallyCheap — starter platform

A Next.js + Supabase starter for an independent UK price transparency platform.

## Current state
This repository contains:
- Responsive consumer-facing prototype UI.
- Initial PostgreSQL schema.
- Deterministic price-analysis function with minimum evidence threshold.
- Health endpoint.
- Protected placeholder cron ingestion endpoint.
- Operating model, roadmap, cost gates and legal/trust checklist.

It is **not a live production price comparison service**. It contains no approved retailer adapters, live product data, affiliate links, customer authentication, email delivery, alert scheduler, deployed infrastructure or production admin console. Demo records are illustrative only.

## Requirements
- Node.js 20+
- Supabase project
- npm

## Local setup
1. Copy `.env.example` to `.env.local`.
2. Create a Supabase project.
3. Run `supabase/schema.sql` in the Supabase SQL editor.
4. Install dependencies: `npm install`.
5. Start locally: `npm run dev`.
6. Open `http://localhost:3000`.

The homepage will run in demo mode. The health endpoint is `/api/health`.

## Before connecting a retailer
For each source, document:
- Contract/programme approval.
- Permitted API/feed usage.
- Rate limits.
- Price and stock freshness.
- Product image and description rights.
- Historical storage/caching permissions.
- Affiliate attribution and disclosure rules.

Implement one adapter at a time. Do not add generic scraping as a substitute for permission.

## Deploy to Cloudflare Workers
This project is prepared for Cloudflare Workers using the OpenNext adapter.

1. Push the project files to a GitHub repository.
2. In Cloudflare, open **Workers & Pages** and choose **Create application → Import a repository**.
3. Connect GitHub and select this repository. Keep the project root as the repository root.
4. Cloudflare Workers Builds should install dependencies and use the `wrangler.jsonc` configuration. If it asks for a build command, use `npx opennextjs-cloudflare build`; the deploy command is `npx wrangler deploy`.
5. Add any required Supabase environment variables as Worker secrets/variables before enabling database-backed features.

For local deployment instead, use Node.js 20+, run `npm install`, then `npm run preview` to test in the Workers runtime and `npm run deploy` to deploy. Cloudflare's free Workers plan currently includes 100,000 requests per day, subject to CPU and other limits. Check current pricing and limits before launch.

This is a starter deployment only. It does not turn on live retailer feeds, customer accounts, email alerts or production affiliate tracking. Provision Supabase, set environment variables, apply migrations, and configure a scheduler to call `/api/cron/ingest` with `Authorization: Bearer <CRON_SECRET>` only after an approved adapter has been implemented.

## Security
- Never expose `SUPABASE_SERVICE_ROLE_KEY` in browser code.
- Keep all privileged database access server-side.
- Add RLS policies before exposing any database tables.
- Add rate limiting and abuse protection to public search/alert endpoints.
- Use a secret manager for production credentials.
- Test backups and restore procedures.

## Next engineering milestones
1. Add a server-side product search API and admin authentication.
2. Implement the first authorised retailer feed adapter.
3. Build product identity review and duplicate resolution.
4. Persist price observations and expose evidence-backed history.
5. Add affiliate redirects and conversion reconciliation.
6. Add email price alerts with verification, unsubscribe and consent records.
7. Add admin operations dashboard and monitoring.
