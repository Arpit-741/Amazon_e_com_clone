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

export const productCategories = [...new Set(products.map((product) => product.category))]

export function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}
