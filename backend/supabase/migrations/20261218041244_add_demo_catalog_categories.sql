insert into public.categories (name, slug) values
  ('Books', 'books'),
  ('Grocery & Gourmet Foods', 'grocery-gourmet-foods')
on conflict (slug) do update set name = excluded.name;
