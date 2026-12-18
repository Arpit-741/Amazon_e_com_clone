import curtainsImage from '../../box1_image.jpg'
import groomingImage from '../../box2_image.jpg'
import deskImage from '../../box3_image.jpg'
import phoneImage from '../../box4_image.jpg'
import makeupImage from '../../box5_image.jpg'
import petsImage from '../../box6_image.jpg'
import toysImage from '../../box7_image.jpg'
import fashionImage from '../../box8_image.jpg'

// Small local demo catalog using the product photos already in the project.
export const products = [
  {
    id: 'curtain-panel-set',
    title: 'Blackout curtain panels for living room and bedroom',
    category: 'Home & Kitchen',
    keywords: 'curtains drapes window home decor bedroom living room',
    image: curtainsImage,
    price: 1299,
    rating: 4.4,
    reviewCount: 1248,
    description: 'A practical window dressing option for living rooms and bedrooms, with a simple style that works with a range of home decor.',
    highlights: ['Blackout style for everyday rooms', 'Designed for living rooms and bedrooms', 'Easy to coordinate with home decor'],
  },
  {
    id: 'mens-grooming-kit',
    title: 'Personal grooming kit with trimmer and daily care essentials',
    category: 'Beauty & Personal Care',
    keywords: 'shaver razor trimmer grooming mens personal care beauty',
    image: groomingImage,
    price: 899,
    rating: 4.2,
    reviewCount: 846,
    description: 'A daily personal care set with grooming essentials for a simple at-home routine.',
    highlights: ['Useful grooming tools in one set', 'For regular personal care routines', 'Compact format for easy storage'],
  },
  {
    id: 'compact-writing-desk',
    title: 'Compact writing desk for a home office',
    category: 'Home & Kitchen',
    keywords: 'desk table furniture office study work from home',
    image: deskImage,
    price: 5499,
    rating: 4.3,
    reviewCount: 531,
    description: 'A compact desk for study, reading, or setting up a small home office.',
    highlights: ['Space-conscious home office design', 'Suitable for writing and study', 'Neutral look for a range of rooms'],
  },
  {
    id: 'galaxy-smartphone',
    title: 'Samsung Galaxy smartphone with S Pen',
    category: 'Electronics',
    keywords: 'mobile phone smartphone android samsung galaxy electronics',
    image: phoneImage,
    price: 109999,
    rating: 4.5,
    reviewCount: 2873,
    description: 'A Samsung Galaxy smartphone featuring a large display, multi-camera design, and integrated S Pen.',
    highlights: ['Samsung Galaxy smartphone', 'Integrated S Pen', 'Multi-camera rear system'],
  },
  {
    id: 'makeup-set',
    title: 'Everyday makeup and cosmetics starter set',
    category: 'Beauty & Personal Care',
    keywords: 'makeup cosmetics lipstick eyeshadow beauty personal care',
    image: makeupImage,
    price: 749,
    rating: 4.1,
    reviewCount: 392,
    description: 'A colorful selection of cosmetics for everyday makeup looks and getting started with a beauty routine.',
    highlights: ['Includes everyday makeup essentials', 'A mix of face and eye products', 'Suitable for experimenting with different looks'],
  },
  {
    id: 'pet-companion-essentials',
    title: 'Everyday essentials for dogs and cats',
    category: 'Pet Supplies',
    keywords: 'pets dog cat food toys supplies animal',
    image: petsImage,
    price: 599,
    rating: 4.6,
    reviewCount: 674,
    description: 'A general-purpose collection for households with dogs or cats, covering everyday pet needs.',
    highlights: ['For dog and cat households', 'Useful for everyday pet care', 'A practical option for pet owners'],
  },
  {
    id: 'kids-play-set',
    title: 'Colorful airplane and car toy set for kids',
    category: 'Toys & Games',
    keywords: 'toy toys games kids children airplane car craft',
    image: toysImage,
    price: 499,
    rating: 4.3,
    reviewCount: 715,
    description: 'A bright play set for imaginative play, featuring toy vehicles and colorful accessories.',
    highlights: ['Includes airplane and car toys', 'Bright colors for playtime', 'For imaginative play'],
  },
  {
    id: 'womens-fashion-edit',
    title: 'Women’s clothing and accessories collection',
    category: 'Apparel',
    keywords: 'fashion clothing women apparel shoes accessories',
    image: fashionImage,
    price: 1699,
    rating: 4.0,
    reviewCount: 208,
    description: 'A curated fashion assortment with clothing and accessories for everyday styling.',
    highlights: ['Women’s clothing and accessories', 'Options for everyday outfits', 'A mix of colors and styles'],
  },
]

// These are clearly marked catalog seed listings for the college demo. Their
// matching rows are inserted into Supabase with the same IDs as their slugs.
const catalogImages = {
  Electronics: '/catalog/electronics.jpg',
  Computers: '/catalog/computers.jpg',
  Apparel: '/catalog/apparel.jpg',
  'Beauty & Personal Care': '/catalog/beauty.jpg',
  'Home & Kitchen': '/catalog/home-kitchen.jpg',
  'Grocery & Gourmet Foods': '/catalog/grocery.svg',
  Books: '/catalog/books.svg',
  'Toys & Games': '/catalog/toys-games.jpg',
  Fitness: '/catalog/fitness.jpg',
  'Pet Supplies': '/catalog/pet-supplies.jpg',
}

const catalogSeeds = [
  ['electronics', 'Electronics', 'phones audio smart home accessories', [
    ['android-5g-smartphone', 'Unlocked 5G Android smartphone with dual camera', 18999, 'A value-focused smartphone with a bright display, dependable battery, and dual camera system.'],
    ['wireless-earbuds-case', 'Wireless Bluetooth earbuds with charging case', 1499, 'Compact wireless earbuds for calls, music, and everyday listening.'],
    ['4k-streaming-stick', '4K streaming media stick with voice remote', 2999, 'Bring streaming apps and voice search to a compatible television.'],
    ['fitness-smart-watch', 'Smart watch with activity and sleep tracking', 2499, 'A daily smartwatch with activity summaries, notifications, and sleep tracking.'],
    ['fast-charge-power-bank', '20000mAh fast-charge portable power bank', 1799, 'A high-capacity portable battery for compatible phones and accessories.'],
  ]],
  ['computers', 'Computers', 'laptop desktop monitor storage keyboard mouse computer', [
    ['student-laptop-14', '14-inch laptop for study and everyday work', 42999, 'A lightweight laptop configuration for documents, browsing, and online classes.'],
    ['portable-1tb-ssd', 'Portable 1TB solid state drive', 6499, 'Compact external storage for backing up projects, photos, and documents.'],
    ['wireless-keyboard-mouse', 'Wireless keyboard and mouse combo', 1299, 'A quiet wireless keyboard and mouse set for a home or student desk.'],
    ['full-hd-monitor-24', '24-inch Full HD monitor with adjustable stand', 8999, 'A 24-inch monitor for study, office work, and everyday desktop use.'],
    ['usb-c-hub-7in1', '7-in-1 USB-C hub with HDMI and card reader', 1899, 'Expand a laptop with HDMI, USB, and memory-card connections.'],
  ]],
  ['apparel', 'Apparel', 'clothing fashion shoes bags men women', [
    ['mens-cotton-kurta', 'Men’s cotton kurta for everyday wear', 899, 'A comfortable cotton kurta with a simple design for casual and festive wear.'],
    ['womens-printed-kurta', 'Women’s printed straight kurta', 1199, 'A printed straight kurta designed for everyday outfits and casual occasions.'],
    ['everyday-running-shoes', 'Lightweight everyday running shoes', 1899, 'Cushioned lightweight shoes for walking, workouts, and daily errands.'],
    ['travel-backpack-30l', '30L water-resistant laptop backpack', 1599, 'A practical backpack with a padded laptop compartment and multiple pockets.'],
    ['classic-denim-jacket', 'Classic denim jacket with button front', 2299, 'A versatile denim layer with a regular fit and button-front closure.'],
  ]],
  ['beauty-personal-care', 'Beauty & Personal Care', 'skincare haircare grooming cosmetics beauty', [
    ['daily-spf50-sunscreen', 'Daily SPF 50 sunscreen lotion', 499, 'A lightweight sunscreen lotion for everyday sun protection.'],
    ['hydrating-face-moisturizer', 'Hydrating face moisturizer for daily use', 399, 'A daily face moisturizer for a simple morning and evening routine.'],
    ['ionic-hair-dryer', 'Compact ionic hair dryer with two heat settings', 1499, 'A compact hair dryer with two heat settings and a foldable handle.'],
    ['cordless-beard-trimmer', 'Cordless beard trimmer with adjustable comb', 999, 'A rechargeable trimmer with adjustable length settings for home grooming.'],
    ['lip-colour-set', 'Everyday lip colour set in four shades', 599, 'A four-shade lip colour set for everyday and occasion looks.'],
  ]],
  ['home-kitchen', 'Home & Kitchen', 'home kitchen appliances decor bedding cookware', [
    ['750w-mixer-grinder', '750W mixer grinder with three stainless steel jars', 2999, 'A 750W mixer grinder for everyday blending and grinding tasks.'],
    ['cotton-bedsheet-double', 'Double-bed cotton bedsheet set with pillow covers', 1299, 'A cotton bedsheet set with matching pillow covers for a double bed.'],
    ['nonstick-fry-pan-28cm', '28cm non-stick fry pan with tempered glass lid', 1199, 'A non-stick 28cm fry pan with a tempered glass lid for daily cooking.'],
    ['rechargeable-desk-lamp', 'Rechargeable LED desk lamp with brightness control', 799, 'An adjustable desk lamp with rechargeable battery and multiple brightness levels.'],
    ['insulated-steel-bottle', '1L insulated stainless steel water bottle', 699, 'A reusable insulated bottle for carrying hot or cold drinks.'],
  ]],
  ['grocery-gourmet-foods', 'Grocery & Gourmet Foods', 'grocery food pantry snacks tea coffee staples', [
    ['premium-basmati-rice-5kg', 'Premium basmati rice, 5kg bag', 699, 'A five-kilogram bag of aged basmati rice for everyday meals and special dishes.'],
    ['ground-coffee-500g', 'Medium-roast ground coffee, 500g', 549, 'A medium-roast ground coffee blend for filter and drip preparation.'],
    ['roasted-mixed-nuts-400g', 'Roasted mixed nuts, 400g resealable pack', 449, 'A resealable snack pack of roasted mixed nuts for home and travel.'],
    ['green-tea-100-bags', 'Green tea bags, pack of 100', 399, 'A pack of 100 green tea bags for a quick hot drink at home or work.'],
    ['cold-pressed-groundnut-oil', 'Cold-pressed groundnut oil, 1L', 329, 'One litre of groundnut cooking oil for everyday kitchen use.'],
  ]],
  ['books', 'Books', 'books reading fiction business study literature', [
    ['the-alchemist-paperback', 'The Alchemist, paperback edition', 299, 'A paperback edition of Paulo Coelho’s widely read contemporary fable.'],
    ['ikigai-paperback', 'Ikigai: The Japanese Secret to a Long and Happy Life', 349, 'A popular illustrated introduction to the Japanese concept of ikigai.'],
    ['psychology-of-money', 'The Psychology of Money, paperback', 399, 'Essays on personal finance, behavior, and decision-making by Morgan Housel.'],
    ['deep-work-paperback', 'Deep Work: Rules for Focused Success', 449, 'A practical guide to focused work and reducing distraction by Cal Newport.'],
    ['blue-umbrella-paperback', 'The Blue Umbrella, illustrated edition', 199, 'Ruskin Bond’s short story presented in an illustrated paperback edition.'],
  ]],
  ['toys-games', 'Toys & Games', 'toys games kids puzzle building cars learning', [
    ['creative-building-bricks-500', '500-piece creative building brick set', 899, 'A colorful 500-piece building set for open-ended construction and play.'],
    ['jigsaw-puzzle-1000', '1000-piece landscape jigsaw puzzle', 599, 'A 1000-piece jigsaw puzzle designed for family and solo puzzle time.'],
    ['remote-control-racing-car', 'Rechargeable remote-control racing car', 1299, 'A rechargeable remote-control car for indoor and outdoor play.'],
    ['soft-plush-teddy-bear', 'Soft plush teddy bear, 30cm', 499, 'A soft 30cm plush teddy bear for play, display, or gifting.'],
    ['beginner-stem-robot-kit', 'Beginner STEM robot kit for kids', 1499, 'A beginner-friendly STEM kit with parts and instructions for a simple robot build.'],
  ]],
  ['fitness', 'Fitness', 'fitness sports exercise yoga strength wellness', [
    ['non-slip-yoga-mat', '6mm non-slip yoga and exercise mat', 799, 'A 6mm exercise mat for yoga, stretching, and bodyweight training.'],
    ['resistance-band-set', 'Resistance band set with five levels', 599, 'Five resistance levels for mobility, warm-ups, and home strength workouts.'],
    ['adjustable-dumbbell-pair', 'Adjustable dumbbell pair for home workouts', 2499, 'An adjustable dumbbell pair for compact home strength training.'],
    ['speed-skipping-rope', 'Adjustable speed skipping rope with bearings', 399, 'An adjustable skipping rope for cardio and general fitness workouts.'],
    ['digital-fitness-band', 'Digital fitness band with step and heart-rate tracking', 1799, 'A fitness band for tracking daily movement, workouts, and heart-rate trends.'],
  ]],
  ['pet-supplies', 'Pet Supplies', 'pets dog cat food toys grooming care', [
    ['adult-dog-food-3kg', 'Adult dog dry food, chicken recipe, 3kg', 899, 'A three-kilogram dry food pack formulated for adult dogs.'],
    ['clumping-cat-litter-10l', 'Clumping cat litter, 10L bag', 499, 'A 10-litre bag of clumping litter for everyday cat care.'],
    ['washable-pet-bed-medium', 'Washable medium pet bed with cushion', 1299, 'A medium-sized pet bed with a removable washable cushion cover.'],
    ['self-cleaning-pet-brush', 'Self-cleaning grooming brush for dogs and cats', 399, 'A grooming brush with a release button for easier fur cleanup.'],
    ['rubber-chew-toy-set', 'Durable rubber chew toy set for dogs', 549, 'A set of durable rubber chew toys for supervised dog play.'],
  ]],
]

const catalogProducts = catalogSeeds.flatMap(([slugPrefix, category, keywords, items]) => items.map((item, index) => ({
  id: item[0],
  title: item[1],
  category,
  keywords,
  image: catalogImages[category],
  price: item[2],
  rating: [4.2, 4.4, 4.1, 4.5, 4.3][index],
  reviewCount: [137, 284, 96, 412, 221][index],
  description: item[3],
  highlights: [item[1], 'Demo catalog listing', 'INR pricing for the college project'],
  databaseSlug: `${slugPrefix}-${item[0]}`,
})))

products.push(...catalogProducts)

export const productCategories = [...new Set(products.map((product) => product.category))]

export function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}
