-- "Show on Chittagong page": admins pick products for the "Popular corporate gifts in
-- Chittagong" grid on /corporate-gifts-chittagong. A plain flag, not a category, so it
-- never appears in the category menu. Everything starts off.
--
-- Safe to re-run. The existing public read policy on products already covers the new column.

alter table public.products
  add column if not exists show_on_chittagong boolean not null default false;

-- Make PostgREST see the new column straight away (the site and /admin read through it).
notify pgrst, 'reload schema';
