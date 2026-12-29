-- Optional demo seed. Prices are fictional examples, not live data.
insert into public.retailers(name,website,feed_type,approved)
values ('Demo retailer','https://example.com','demo',false)
on conflict do nothing;
insert into public.products(name,brand,model,gtin,category,slug)
values
('Cordless vacuum cleaner','Example brand','VC-100','0000000000001','Home appliances','demo-cordless-vacuum'),
('55-inch 4K television','Example brand','TV-550','0000000000002','Home appliances','demo-55-inch-tv'),
('18V cordless drill kit','Example brand','DR-180','0000000000003','Tools','demo-18v-drill')
on conflict(slug) do nothing;
