-- Repair API privileges for the server-side product search.
-- The service-role/secret key must remain server-side in Cloudflare only.
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Ensure future tables created by the schema owner are also accessible to the backend role.
alter default privileges in schema public
  grant select, insert, update, delete on tables to service_role;
alter default privileges in schema public
  grant usage, select on sequences to service_role;

-- Public clients must not read the catalogue directly; all reads go through the
-- server endpoint, which uses the secret key and applies its own limits.
revoke all on public.products from anon, authenticated;
revoke all on public.offers from anon, authenticated;
