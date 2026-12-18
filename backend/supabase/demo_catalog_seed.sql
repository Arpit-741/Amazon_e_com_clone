-- Run after creating demo.seller@example.com in Supabase Auth and confirming
-- its email. The Auth trigger creates the matching public.profiles row.
do $$
begin
  if not exists (
    select 1
    from public.profiles p
    join public.seller_profiles sp on sp.user_id = p.id
    where lower(p.email) = 'demo.seller@example.com'
      and sp.status = 'active'
  ) then
    raise exception 'Create the active demo seller profile before loading the demo catalog.';
  end if;
end;
$$;

with seller as (
  select sp.user_id
  from public.seller_profiles sp
  join public.profiles p on p.id = sp.user_id
  where lower(p.email) = 'demo.seller@example.com'
    and sp.status = 'active'
),
seed(slug, title, category_slug, description, price, stock, image_url) as (values
  ('electronics-android-5g-smartphone', 'Unlocked 5G Android smartphone with dual camera', 'electronics', 'A value-focused smartphone with a bright display, dependable battery, and dual camera system.', 18999, 18, '/catalog/electronics.jpg'),
  ('electronics-wireless-earbuds-case', 'Wireless Bluetooth earbuds with charging case', 'electronics', 'Compact wireless earbuds for calls, music, and everyday listening.', 1499, 30, '/catalog/electronics.jpg'),
  ('electronics-4k-streaming-stick', '4K streaming media stick with voice remote', 'electronics', 'Bring streaming apps and voice search to a compatible television.', 2999, 21, '/catalog/electronics.jpg'),
  ('electronics-fitness-smart-watch', 'Smart watch with activity and sleep tracking', 'electronics', 'A daily smartwatch with activity summaries, notifications, and sleep tracking.', 2499, 24, '/catalog/electronics.jpg'),
  ('electronics-fast-charge-power-bank', '20000mAh fast-charge portable power bank', 'electronics', 'A high-capacity portable battery for compatible phones and accessories.', 1799, 27, '/catalog/electronics.jpg'),
  ('computers-student-laptop-14', '14-inch laptop for study and everyday work', 'computers', 'A lightweight laptop configuration for documents, browsing, and online classes.', 42999, 8, '/catalog/computers.jpg'),
  ('computers-portable-1tb-ssd', 'Portable 1TB solid state drive', 'computers', 'Compact external storage for backing up projects, photos, and documents.', 6499, 16, '/catalog/computers.jpg'),
  ('computers-wireless-keyboard-mouse', 'Wireless keyboard and mouse combo', 'computers', 'A quiet wireless keyboard and mouse set for a home or student desk.', 1299, 23, '/catalog/computers.jpg'),
  ('computers-full-hd-monitor-24', '24-inch Full HD monitor with adjustable stand', 'computers', 'A 24-inch monitor for study, office work, and everyday desktop use.', 8999, 11, '/catalog/computers.jpg'),
  ('computers-usb-c-hub-7in1', '7-in-1 USB-C hub with HDMI and card reader', 'computers', 'Expand a laptop with HDMI, USB, and memory-card connections.', 1899, 19, '/catalog/computers.jpg'),
  ('apparel-mens-cotton-kurta', 'Men’s cotton kurta for everyday wear', 'apparel', 'A comfortable cotton kurta with a simple design for casual and festive wear.', 899, 27, '/catalog/apparel.jpg'),
  ('apparel-womens-printed-kurta', 'Women’s printed straight kurta', 'apparel', 'A printed straight kurta designed for everyday outfits and casual occasions.', 1199, 22, '/catalog/apparel.jpg'),
  ('apparel-everyday-running-shoes', 'Lightweight everyday running shoes', 'apparel', 'Cushioned lightweight shoes for walking, workouts, and daily errands.', 1899, 20, '/catalog/apparel.jpg'),
  ('apparel-travel-backpack-30l', '30L water-resistant laptop backpack', 'apparel', 'A practical backpack with a padded laptop compartment and multiple pockets.', 1599, 15, '/catalog/apparel.jpg'),
  ('apparel-classic-denim-jacket', 'Classic denim jacket with button front', 'apparel', 'A versatile denim layer with a regular fit and button-front closure.', 2299, 12, '/catalog/apparel.jpg'),
  ('beauty-personal-care-daily-spf50-sunscreen', 'Daily SPF 50 sunscreen lotion', 'beauty-personal-care', 'A lightweight sunscreen lotion for everyday sun protection.', 499, 36, '/catalog/beauty.jpg'),
  ('beauty-personal-care-hydrating-face-moisturizer', 'Hydrating face moisturizer for daily use', 'beauty-personal-care', 'A daily face moisturizer for a simple morning and evening routine.', 399, 34, '/catalog/beauty.jpg'),
  ('beauty-personal-care-ionic-hair-dryer', 'Compact ionic hair dryer with two heat settings', 'beauty-personal-care', 'A compact hair dryer with two heat settings and a foldable handle.', 1499, 17, '/catalog/beauty.jpg'),
  ('beauty-personal-care-cordless-beard-trimmer', 'Cordless beard trimmer with adjustable comb', 'beauty-personal-care', 'A rechargeable trimmer with adjustable length settings for home grooming.', 999, 21, '/catalog/beauty.jpg'),
  ('beauty-personal-care-lip-colour-set', 'Everyday lip colour set in four shades', 'beauty-personal-care', 'A four-shade lip colour set for everyday and occasion looks.', 599, 28, '/catalog/beauty.jpg'),
  ('home-kitchen-750w-mixer-grinder', '750W mixer grinder with three stainless steel jars', 'home-kitchen', 'A 750W mixer grinder for everyday blending and grinding tasks.', 2999, 13, '/catalog/home-kitchen.jpg'),
  ('home-kitchen-cotton-bedsheet-double', 'Double-bed cotton bedsheet set with pillow covers', 'home-kitchen', 'A cotton bedsheet set with matching pillow covers for a double bed.', 1299, 19, '/catalog/home-kitchen.jpg'),
  ('home-kitchen-nonstick-fry-pan-28cm', '28cm non-stick fry pan with tempered glass lid', 'home-kitchen', 'A non-stick 28cm fry pan with a tempered glass lid for daily cooking.', 1199, 18, '/catalog/home-kitchen.jpg'),
  ('home-kitchen-rechargeable-desk-lamp', 'Rechargeable LED desk lamp with brightness control', 'home-kitchen', 'An adjustable desk lamp with rechargeable battery and multiple brightness levels.', 799, 25, '/catalog/home-kitchen.jpg'),
  ('home-kitchen-insulated-steel-bottle', '1L insulated stainless steel water bottle', 'home-kitchen', 'A reusable insulated bottle for carrying hot or cold drinks.', 699, 26, '/catalog/home-kitchen.jpg'),
  ('grocery-gourmet-foods-premium-basmati-rice-5kg', 'Premium basmati rice, 5kg bag', 'grocery-gourmet-foods', 'A five-kilogram bag of aged basmati rice for everyday meals and special dishes.', 699, 30, '/catalog/grocery.svg'),
  ('grocery-gourmet-foods-ground-coffee-500g', 'Medium-roast ground coffee, 500g', 'grocery-gourmet-foods', 'A medium-roast ground coffee blend for filter and drip preparation.', 549, 24, '/catalog/grocery.svg'),
  ('grocery-gourmet-foods-roasted-mixed-nuts-400g', 'Roasted mixed nuts, 400g resealable pack', 'grocery-gourmet-foods', 'A resealable snack pack of roasted mixed nuts for home and travel.', 449, 20, '/catalog/grocery.svg'),
  ('grocery-gourmet-foods-green-tea-100-bags', 'Green tea bags, pack of 100', 'grocery-gourmet-foods', 'A pack of 100 green tea bags for a quick hot drink at home or work.', 399, 25, '/catalog/grocery.svg'),
  ('grocery-gourmet-foods-cold-pressed-groundnut-oil', 'Cold-pressed groundnut oil, 1L', 'grocery-gourmet-foods', 'One litre of groundnut cooking oil for everyday kitchen use.', 329, 22, '/catalog/grocery.svg'),
  ('books-the-alchemist-paperback', 'The Alchemist, paperback edition', 'books', 'A paperback edition of Paulo Coelho’s widely read contemporary fable.', 299, 18, '/catalog/books.svg'),
  ('books-ikigai-paperback', 'Ikigai: The Japanese Secret to a Long and Happy Life', 'books', 'A popular illustrated introduction to the Japanese concept of ikigai.', 349, 20, '/catalog/books.svg'),
  ('books-psychology-of-money', 'The Psychology of Money, paperback', 'books', 'Essays on personal finance, behavior, and decision-making by Morgan Housel.', 399, 15, '/catalog/books.svg'),
  ('books-deep-work-paperback', 'Deep Work: Rules for Focused Success', 'books', 'A practical guide to focused work and reducing distraction by Cal Newport.', 449, 14, '/catalog/books.svg'),
  ('books-blue-umbrella-paperback', 'The Blue Umbrella, illustrated edition', 'books', 'Ruskin Bond’s short story presented in an illustrated paperback edition.', 199, 21, '/catalog/books.svg'),
  ('toys-games-creative-building-bricks-500', '500-piece creative building brick set', 'toys-games', 'A colorful 500-piece building set for open-ended construction and play.', 899, 17, '/catalog/toys-games.jpg'),
  ('toys-games-jigsaw-puzzle-1000', '1000-piece landscape jigsaw puzzle', 'toys-games', 'A 1000-piece jigsaw puzzle designed for family and solo puzzle time.', 599, 16, '/catalog/toys-games.jpg'),
  ('toys-games-remote-control-racing-car', 'Rechargeable remote-control racing car', 'toys-games', 'A rechargeable remote-control car for indoor and outdoor play.', 1299, 14, '/catalog/toys-games.jpg'),
  ('toys-games-soft-plush-teddy-bear', 'Soft plush teddy bear, 30cm', 'toys-games', 'A soft 30cm plush teddy bear for play, display, or gifting.', 499, 22, '/catalog/toys-games.jpg'),
  ('toys-games-beginner-stem-robot-kit', 'Beginner STEM robot kit for kids', 'toys-games', 'A beginner-friendly STEM kit with parts and instructions for a simple robot build.', 1499, 9, '/catalog/toys-games.jpg'),
  ('fitness-non-slip-yoga-mat', '6mm non-slip yoga and exercise mat', 'fitness', 'A 6mm exercise mat for yoga, stretching, and bodyweight training.', 799, 26, '/catalog/fitness.jpg'),
  ('fitness-resistance-band-set', 'Resistance band set with five levels', 'fitness', 'Five resistance levels for mobility, warm-ups, and home strength workouts.', 599, 31, '/catalog/fitness.jpg'),
  ('fitness-adjustable-dumbbell-pair', 'Adjustable dumbbell pair for home workouts', 'fitness', 'An adjustable dumbbell pair for compact home strength training.', 2499, 8, '/catalog/fitness.jpg'),
  ('fitness-speed-skipping-rope', 'Adjustable speed skipping rope with bearings', 'fitness', 'An adjustable skipping rope for cardio and general fitness workouts.', 399, 28, '/catalog/fitness.jpg'),
  ('fitness-digital-fitness-band', 'Digital fitness band with step and heart-rate tracking', 'fitness', 'A fitness band for tracking daily movement, workouts, and heart-rate trends.', 1799, 13, '/catalog/fitness.jpg'),
  ('pet-supplies-adult-dog-food-3kg', 'Adult dog dry food, chicken recipe, 3kg', 'pet-supplies', 'A three-kilogram dry food pack formulated for adult dogs.', 899, 16, '/catalog/pet-supplies.jpg'),
  ('pet-supplies-clumping-cat-litter-10l', 'Clumping cat litter, 10L bag', 'pet-supplies', 'A 10-litre bag of clumping litter for everyday cat care.', 499, 20, '/catalog/pet-supplies.jpg'),
  ('pet-supplies-washable-pet-bed-medium', 'Washable medium pet bed with cushion', 'pet-supplies', 'A medium-sized pet bed with a removable washable cushion cover.', 1299, 11, '/catalog/pet-supplies.jpg'),
  ('pet-supplies-self-cleaning-pet-brush', 'Self-cleaning grooming brush for dogs and cats', 'pet-supplies', 'A grooming brush with a release button for easier fur cleanup.', 399, 23, '/catalog/pet-supplies.jpg'),
  ('pet-supplies-rubber-chew-toy-set', 'Durable rubber chew toy set for dogs', 'pet-supplies', 'A set of durable rubber chew toys for supervised dog play.', 549, 18, '/catalog/pet-supplies.jpg')
)
insert into public.products (seller_id, category_id, title, slug, description, price, currency, stock, image_url, status)
select seller.user_id, c.id, seed.title, seed.slug, seed.description, seed.price, 'INR', seed.stock, seed.image_url, 'active'
from seed
join public.categories c on c.slug = seed.category_slug and c.is_active
cross join seller
on conflict (slug) do update set
  seller_id = excluded.seller_id,
  category_id = excluded.category_id,
  title = excluded.title,
  description = excluded.description,
  price = excluded.price,
  currency = excluded.currency,
  stock = excluded.stock,
  image_url = excluded.image_url,
  status = excluded.status,
  updated_at = now();
