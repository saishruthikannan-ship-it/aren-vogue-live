import type { CategoryItem, HeroSlide, MegaMenuGroup, Product, ProductTag, ReviewItem } from '../types/store';
import catWinterImg from '../assets/images/cat_winter_1798088512752.jpg';
import catBlazersImg from '../assets/images/cat_blazers_1798088513971.jpg';
import catThreePieceImg from '../assets/images/cat_three_piece_1798088512934.jpg';
import catFootwearImg from '../assets/images/cat_footwear_1798088515450.jpg';
import catAccessoriesImg from '../assets/images/cat_accessories_1798088515302.jpg';
import catSaleImg from '../assets/images/cat_sale_1798088516034.jpg';
import menBannerSummerImg from '../assets/images/men_banner_summer_1798090182282.jpg';
import menStripJacketsImg from '../assets/images/men_strip_jackets_1798090184204.jpg';
import menStripPulloversImg from '../assets/images/men_strip_pullovers_1798090188605.jpg';
import womenBannerBlazerImg from '../assets/images/women_banner_blazer_1798091280099.jpg';
import womenBannerSuitImg from '../assets/images/women_banner_suit_1798091282142.jpg';

export const STORE_CONFIG = {
  brandName: 'Aren Vogue',
  announcement: 'THIS WEEK ONLY: FREE SHIPPING + SPECIAL DISCOUNTS.',
  freeShippingAbove: 2000,
  shippingFee: 99,
  promo: {
    code: 'WELCOME10',
    percentOff: 10,
  },
  heroSeconds: 4,
  copyright: '© 2026 Aren Vogue. All rights reserved.',
};

const currencyFmt = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export function formatMoney(amount: number): string {
  return currencyFmt.format(amount);
}

export function getEffectivePrice(product: Product): number {
  return product.salePrice && product.salePrice > 0 ? product.salePrice : product.price;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    image: '/images/hero-1.jpg',
    eyebrow: 'Editorial Edit',
    title: 'Tailored in Shadow',
    button: 'Shop now',
    link: '#/collection?cat=winter',
  },
  {
    image: '/images/hero-2.jpg',
    eyebrow: 'Leather & Essentials',
    title: 'Crafted to the Last Detail',
    button: 'Shop now',
    link: '#/collection?cat=men',
  },
  {
    image: '/images/hero-3.jpg',
    eyebrow: 'City Tailoring',
    title: 'Power Meets the Pavement',
    button: 'Shop now',
    link: '#/collection?tag=new',
  },
];

export const CATEGORIES: CategoryItem[] = [
  { id: 'winter', label: 'Winter Collections', image: catWinterImg },
  { id: 'men-suits', label: 'Blazers & Suits', image: catBlazersImg },
  { id: 'men-3-piece-suits', label: '3-Piece Suits', image: catThreePieceImg },
  { id: 'footwear', label: 'Footwear', image: catFootwearImg },
  { id: 'accessories', label: 'Accessories', image: catAccessoriesImg },
  { id: 'sale', label: 'Sale', image: catSaleImg },
];

function buildSuit(
  id: string,
  name: string,
  price: number,
  file: string,
  hex: string,
  category: string,
  categoryLabel: string,
  tags: ProductTag[] = [],
  salePrice?: number,
  blurb?: string,
  details?: string[]
): Product {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const colorName = name.replace(/\s+(Blazer|Three Piece|Suit)$/i, '');
  return {
    id,
    slug,
    name,
    category,
    categoryLabel,
    price,
    salePrice,
    tags,
    sizes: ['S', 'M', 'L', 'XL'],
    blurb: blurb || 'Tailored fit with a clean, modern finish.',
    details: details || [
      'Half-canvas tailored construction',
      'Super 120s breathable wool blend',
      'Full satin lining with interior welt pockets',
      'Dry clean only',
    ],
    colors: [{ name: colorName, hex }],
    stock: 30,
    images: [`/images/${category}/${encodeURIComponent(file)}`],
  };
}

function buildTextItem(
  id: string,
  name: string,
  price: number,
  category: string,
  categoryLabel: string,
  hex: string,
  colorName: string,
  sizes: string[] = ['S', 'M', 'L', 'XL'],
  salePrice?: number,
  blurb?: string
): Product {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return {
    id,
    slug,
    name,
    category,
    categoryLabel,
    price,
    salePrice,
    tags: [],
    sizes,
    blurb: blurb || 'Refined wardrobe staple crafted for everyday tailoring.',
    details: ['Tailored silhouette', 'Breathable natural fibers', 'Dry clean or gentle care'],
    colors: [{ name: colorName, hex }],
    stock: 25,
    images: [],
  };
}

export const PRODUCTS: Product[] = [
  // Men > Suits & Blazers (keep real photos)
  buildSuit(
    'm1',
    'Cream Blazer',
    8990,
    'Cream_Blazer_BlackTie.png',
    '#F1E6D0',
    'men-suits',
    'Blazers & Suits',
    ['new', 'bestseller'],
    undefined,
    'Warm ivory tailored blazer designed to pair effortlessly with crisp monochrome shirting.'
  ),
  buildSuit(
    'm2',
    'Burgundy Blazer',
    8990,
    'Burgundy_Blazer_BlackTie.png',
    '#6D1F2F',
    'men-suits',
    'Blazers & Suits',
    ['new']
  ),
  buildSuit(
    'm3',
    'Olive Blazer',
    8990,
    'Olive_Blazer_BlackTie.png',
    '#74764A',
    'men-suits',
    'Blazers & Suits',
    ['bestseller']
  ),
  buildSuit(
    'm4',
    'Light Grey Blazer',
    8990,
    'LightGrey_Blazer_BlackTie.png',
    '#C9CCD6',
    'men-suits',
    'Blazers & Suits',
    ['sale'],
    7490
  ),
  buildSuit(
    'm5',
    'Brown Blazer',
    8990,
    'Brown_Blazer_BlackTie.png',
    '#6B4A32',
    'men-suits',
    'Blazers & Suits',
    ['bestseller']
  ),
  buildSuit(
    'm6',
    'Beige Blazer',
    8990,
    'Beige_Blazer_BrownTie.png',
    '#D8C3A5',
    'men-suits',
    'Blazers & Suits',
    ['sale'],
    7290
  ),
  buildSuit(
    'm7',
    'Charcoal Grey Blazer',
    9990,
    'Charcoal_Grey_Blazer_Portrait.png',
    '#3B3D40',
    'men-suits',
    'Blazers & Suits',
    ['new', 'bestseller']
  ),
  buildSuit(
    'm10',
    'Espresso Blazer',
    9490,
    'Espresso_Blazer_BlackTie.png',
    '#3C2415',
    'men-suits',
    'Blazers & Suits',
    ['new'],
    undefined,
    'Deep espresso tailored jacket cut in a sleek, contemporary single-breasted block.'
  ),
  buildSuit(
    'm8',
    'Polished Navy Suit',
    12990,
    'navy-suit.png',
    '#1F2A44',
    'men-suits',
    'Blazers & Suits',
    ['bestseller']
  ),
  buildSuit(
    'm9',
    'Tailored Black Suit',
    12990,
    'Confident Man in Tailored Black Suit.png',
    '#1A1A1A',
    'men-suits',
    'Blazers & Suits',
    ['new', 'bestseller']
  ),

  // Men > 3 Piece Suits (keep real photos)
  buildSuit(
    't1',
    'Chocolate Brown Three Piece',
    14990,
    '3-piece-chocolate-brown.jpg',
    '#3C2415',
    'men-3-piece-suits',
    '3-Piece Suits',
    ['new', 'bestseller'],
    undefined,
    'Signature three-piece suit featuring notched lapels, matching waistcoat, and tapered trousers.'
  ),
  buildSuit(
    't2',
    'Navy Three Piece',
    14990,
    '3-piece-navy.jpg',
    '#1F2A44',
    'men-3-piece-suits',
    '3-Piece Suits',
    ['bestseller']
  ),
  buildSuit(
    't3',
    'Charcoal Grey Three Piece',
    14990,
    '3-piece-charcoal-grey.jpg',
    '#3B3D40',
    'men-3-piece-suits',
    '3-Piece Suits',
    ['new']
  ),
  buildSuit(
    't4',
    'Black Three Piece',
    14990,
    '3-piece-black.jpg',
    '#17181A',
    'men-3-piece-suits',
    '3-Piece Suits',
    ['bestseller']
  ),
  buildSuit(
    't5',
    'Forest Green Three Piece',
    14990,
    '3-piece-forest-green.jpg',
    '#24452F',
    'men-3-piece-suits',
    '3-Piece Suits',
    ['new']
  ),
  buildSuit(
    't6',
    'Burgundy Three Piece',
    14990,
    '3-piece-burgundy.jpg',
    '#5E1A2B',
    'men-3-piece-suits',
    '3-Piece Suits',
    ['sale'],
    12490
  ),
  buildSuit(
    't7',
    'Olive Three Piece',
    14990,
    '3-piece-olive.jpg',
    '#6A6B3E',
    'men-3-piece-suits',
    '3-Piece Suits',
    ['new']
  ),
  buildSuit(
    't8',
    'Camel Three Piece',
    14990,
    '3-piece-camel.jpg',
    '#B58A5A',
    'men-3-piece-suits',
    '3-Piece Suits',
    ['sale'],
    12990
  ),
  buildSuit(
    't9',
    'Light Grey Three Piece',
    14990,
    '3-piece-light-grey.jpg',
    '#B9BCC2',
    'men-3-piece-suits',
    '3-Piece Suits',
    []
  ),
  buildSuit(
    't10',
    'Slate Blue Three Piece',
    14990,
    '3-piece-slate-blue.jpg',
    '#4F6D8F',
    'men-3-piece-suits',
    '3-Piece Suits',
    ['new']
  ),
  buildSuit(
    't11',
    'Cream Three Piece',
    14990,
    '3-piece-cream.jpg',
    '#E6D8B8',
    'men-3-piece-suits',
    '3-Piece Suits',
    ['bestseller']
  ),

  // Men > Waist Coats
  ...[
    ['wc1', 'Royal Blue Waistcoat', 4990, '/assets/aistudio/royalblue_waistcoat_black_trousers_2b2053eb.jpg', '#0A369D', 'Royal Blue'],
    ['wc2', 'Olive Waistcoat', 4990, '/assets/aistudio/olive_waistcoat_black_trousers_792a81f9.jpg', '#4A5328', 'Olive'],
    ['wc3', 'Navy Waistcoat', 4990, '/assets/aistudio/navy_waistcoat_trousers_c10bf3b8.jpg', '#102854', 'Navy'],
    ['wc4', 'Maroon Waistcoat', 4990, '/assets/aistudio/maroon_waistcoat_black_trousers_96ff83bb.jpg', '#6B2732', 'Maroon'],
    ['wc5', 'Light Grey Waistcoat', 4990, '/assets/aistudio/lightgrey_waistcoat_darkgrey_trousers_30c7d7b5.jpg', '#B8BDC2', 'Light Grey'],
    ['wc6', 'Cream Waistcoat', 4990, '/assets/aistudio/cream_waistcoat_black_shirt_cream_trousers_48bf799f.jpg', '#EDE2C4', 'Cream'],
    ['wc7', 'Charcoal Waistcoat', 4990, '/assets/aistudio/charcoal_waistcoat_lightblue_shirt_9ef4e1f7.jpg', '#424549', 'Charcoal'],
    ['wc8', 'Burgundy Waistcoat', 4990, '/assets/aistudio/burgundy_waistcoat_cream_shirt_black_trousers_56e847b4.jpg', '#5E2129', 'Burgundy'],
    ['wc9', 'Bottle Green Waistcoat', 4990, '/assets/aistudio/bottlegreen_waistcoat_black_trousers_d4975776.jpg', '#114B33', 'Bottle Green'],
    ['wc10', 'Black Waistcoat', 4990, '/assets/aistudio/black_waistcoat_trousers_ddd2bdd8.jpg', '#1A1A1A', 'Black'],
    ['wc11', 'Coffee Brown Waistcoat', 4990, '/assets/aistudio/coffee_waistcoat_cream_shirt_darkbrown_trousers__1__b8affc42.jpg', '#5A3C26', 'Coffee Brown'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-waist-coats',
    categoryLabel: 'Waist Coats',
    price: price as number,
    tags: [],
    sizes: ['S', 'M', 'L', 'XL'],
    blurb: 'Five-button single-breasted waistcoat with sharp V-neck lapel line and tailored back cinch.',
    details: [
      'Five-button front closure',
      'Fine wool-blend suiting cloth',
      'Adjustable back buckle strap',
      'Dry clean only',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 28,
    images: [imgPath as string],
  })),

  // Men > Suits & Blazers > Wedding Blazers
  ...[
    ['mwb1', 'Charcoal Wedding Blazer', 10990, '/assets/aistudio/suit-charcoal_a95a2699.jpg', '#464B52', 'Charcoal'],
    ['mwb2', 'Burgundy Wedding Blazer', 10990, '/assets/aistudio/suit-burgundy_f1c37d55.jpg', '#6E2431', 'Burgundy'],
    ['mwb3', 'Espresso Wedding Blazer', 10990, '/assets/aistudio/suit-espresso_6aeaa6c5.jpg', '#423027', 'Espresso'],
    ['mwb4', 'Deep Emerald Wedding Blazer', 10990, '/assets/aistudio/suit-deep-emerald_4a4bfe35.jpg', '#0D543D', 'Deep Emerald'],
    ['mwb5', 'Ivory Wedding Blazer', 10990, '/assets/aistudio/suit-ivory_74f46116.jpg', '#DFDACB', 'Ivory'],
    ['mwb6', 'Light Grey Wedding Blazer', 10990, '/assets/aistudio/suit-light-grey_21436883.jpg', '#B4BAC2', 'Light Grey'],
    ['mwb7', 'Olive Wedding Blazer', 10990, '/assets/aistudio/suit-olive_8bf538ed.jpg', '#525B39', 'Olive'],
    ['mwb8', 'Midnight Navy Wedding Blazer', 10990, '/assets/aistudio/suit-midnight-navy_d76a2911.jpg', '#1D2A4A', 'Midnight Navy'],
    ['mwb9', 'Slate Blue Wedding Blazer', 10990, '/assets/aistudio/suit-slate-blue_1c63e0ec.jpg', '#50698B', 'Slate Blue'],
    ['mwb10', 'Beige Wedding Blazer', 10990, '/assets/aistudio/suit-beige-original_71d3fe12.jpg', '#BFA98E', 'Beige'],
    ['mwb11', 'Black Wedding Blazer', 10990, '/assets/aistudio/suit-black_acd1863f.jpg', '#1E2022', 'Black'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-wedding-blazers',
    categoryLabel: 'Wedding Blazers',
    price: price as number,
    tags: [],
    sizes: ['S', 'M', 'L', 'XL'],
    blurb: 'Two-button ceremonial wedding blazer cut with structured shoulders, notched lapels, and crisp pocket-square tailoring.',
    details: [
      'Fine ceremonial wool-blend cloth',
      'Two-button front closure with notched lapels',
      'Dual flap pockets and structured interior lining',
      'Dry clean only',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 24,
    images: [imgPath as string],
  })),

  // Women > Bottom Wears > Jeans
  ...[
    ['wj1', 'Classic Medium Indigo Jeans', 3990, '/assets/aistudio/Classic_Medium_Indigo_Blue_5efab23d.jpg', '#3A5A8C', 'Medium Indigo'],
    ['wj3', 'Vintage Sky Blue Jeans', 3990, '/assets/aistudio/Vintage_Sky_Blue_2b9c98e4.jpg', '#668BB5', 'Sky Blue'],
    ['wj4', 'Washed Charcoal Black Jeans', 4190, '/assets/aistudio/Washed_Charcoal_Black_a474c21a.jpg', '#343538', 'Charcoal Black'],
    ['wj5', 'Deep Plum Burgundy Jeans', 4190, '/assets/aistudio/Deep_Plum_Burgundy_1bc62ce2.jpg', '#4E2C3E', 'Plum Burgundy'],
    ['wj6', 'Soft Ivory Stone White Jeans', 3990, '/assets/aistudio/03_soft_ivory_stone_white_e66108ad.jpg', '#D5D2CA', 'Soft Ivory Stone White'],
    ['wj7', 'Ash Taupe Grey Jeans', 4190, '/assets/aistudio/09_ash_taupe_grey_b8d52bdd.jpg', '#78716A', 'Ash Taupe Grey'],
    ['wj8', 'Dark Midnight Indigo Jeans', 3990, '/assets/aistudio/05_dark_midnight_indigo_95c64d40.jpg', '#25344E', 'Dark Midnight Indigo'],
    ['wj9', 'Slate Steel Blue Grey Jeans', 4190, '/assets/aistudio/07_slate_steel_blue_grey_21c9af4b.jpg', '#3C4654', 'Slate Steel Blue Grey'],
    ['wj10', 'Rich Espresso Mocha Brown Jeans', 4190, '/assets/aistudio/08_rich_espresso_mocha_brown_55ba9829.jpg', '#5D4838', 'Rich Espresso Mocha Brown'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-jeans',
    categoryLabel: 'Women Jeans',
    price: price as number,
    tags: [],
    sizes: ['26', '28', '30', '32', '34'],
    blurb: 'High-rise wide-leg denim tailored with a full-length drape and structured waistband.',
    details: [
      '100% mid-weight organic cotton denim',
      'High-waisted wide-leg silhouette',
      'Classic five-pocket styling with zip fly',
      'Machine wash cold, line dry',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 30,
    images: [imgPath as string],
  })),

  // Women > Bottom Wears > Skirts
  ...[
    ['ws1', 'Claret Red Skirt', 4490, '/assets/aistudio/Claret_Red_7f5aa8ce.jpg', '#7A1324', 'Claret Red'],
    ['ws2', 'Dusty Rose Skirt', 4490, '/assets/aistudio/Dusty_Rose_0d692fa8.jpg', '#B56D78', 'Dusty Rose'],
    ['ws3', 'Dove Grey Skirt', 4490, '/assets/aistudio/Dove_Grey_3f6356f6.jpg', '#8E9399', 'Dove Grey'],
    ['ws4', 'Forest Green Skirt', 4490, '/assets/aistudio/Forest_Green_a11fc45f.jpg', '#174B30', 'Forest Green'],
    ['ws5', 'Ivory Cream Skirt', 4490, '/assets/aistudio/Ivory_Cream_f172cb4c.jpg', '#E3DFC5', 'Ivory Cream'],
    ['ws6', 'Midnight Navy Skirt', 4490, '/assets/aistudio/Midnight_Navy_09074e10.jpg', '#15234A', 'Midnight Navy'],
    ['ws7', 'Original Espresso Brown Skirt', 4490, '/assets/aistudio/Original_Espresso_Brown_547ffa46.jpg', '#2B211E', 'Espresso Brown'],
    ['ws8', 'Sage Green Skirt', 4490, '/assets/aistudio/Sage_Green_926a1564.jpg', '#6B855B', 'Sage Green'],
    ['ws9', 'Slate Blue Skirt', 4490, '/assets/aistudio/Slate_Blue_9aa091d1.jpg', '#4B6D8E', 'Slate Blue'],
    ['ws10', 'Champagne Skirt', 4490, '/assets/aistudio/Champagne_b0d54728.jpg', '#C8B185', 'Champagne'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-skirts',
    categoryLabel: 'Women Skirts',
    price: price as number,
    tags: [],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    blurb: 'High-waisted tailored midi skirt with a clean front kick pleat and smooth pencil-to-A-line drape.',
    details: [
      'Structured high-rise waistband',
      'Front inverted pleat slit for ease of movement',
      'Concealed side zip closure with full lining',
      'Dry clean or gentle cold wash',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 26,
    images: [imgPath as string],
  })),

  // Women > Suits & Blazers > Trench Coats
  ...[
    ['wt1', 'Rich Espresso Mocha Brown Trench Coat', 11990, '/assets/aistudio/Rich_Espresso_Mocha_Brown_097cfff0.jpg', '#4A352A', 'Espresso Brown'],
    ['wt2', 'Rich Royal Maroon Burgundy Trench Coat', 11990, '/assets/aistudio/Rich_Royal_Maroon_Burgundy_d74a8e88.jpg', '#5E2A2B', 'Maroon Burgundy'],
    ['wt3', 'Warm Terracotta Rust Trench Coat', 11990, '/assets/aistudio/Warm_Terracotta_Rust_c916ab95.jpg', '#8C4A32', 'Terracotta Rust'],
    ['wt4', 'Classic Jet Black Trench Coat', 11990, '/assets/aistudio/Classic_Jet_Black_44c87ad2.jpg', '#242625', 'Jet Black'],
    ['wt5', 'Deep Emerald Forest Green Trench Coat', 11990, '/assets/aistudio/Deep_Emerald_Forest_Green_2c75e45e.jpg', '#244933', 'Emerald Green'],
    ['wt6', 'Warm Khaki Beige Trench Coat', 11990, '/assets/aistudio/Warm_Khaki_Beige_e3efa0d9.jpg', '#B9A88F', 'Khaki Beige'],
    ['wt7', 'Rich Camel Mustard Tan Trench Coat', 11990, '/assets/aistudio/Rich_Camel_Mustard_Tan_ae182c47.jpg', '#A67D47', 'Camel Mustard'],
    ['wt8', 'Dusky Rose Mauve Trench Coat', 11990, '/assets/aistudio/Dusky_Rose_Mauve_15599a12.jpg', '#9E7D78', 'Dusky Rose'],
    ['wt9', 'Earthy Olive Khaki Green Trench Coat', 11990, '/assets/aistudio/Earthy_Olive_Khaki_Green_62dbf35f.jpg', '#6D714A', 'Olive Khaki'],
    ['wt10', 'Deep Royal Navy Indigo Trench Coat', 11990, '/assets/aistudio/Deep_Royal_Navy_Indigo_7d39791d.jpg', '#263454', 'Navy Indigo'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-trench-coats',
    categoryLabel: 'Trench Coats',
    price: price as number,
    tags: [],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    blurb: 'Double-breasted longline trench coat with storm flaps, button cuff tabs, and a relaxed tailored drape.',
    details: [
      'Water-resistant woven cotton-blend gabardine',
      'Double-breasted front with wide notched storm lapels',
      'Adjustable belted cuffs and deep welt pockets',
      'Dry clean only',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 22,
    images: [imgPath as string],
  })),

  // Women > Suits & Blazers > Vests
  ...[
    ['wv1', 'Deep Emerald Forest Green Vest', 4990, '/assets/aistudio/Deep_Emerald_Forest_Green_7e6faed7.jpg', '#12442E', 'Emerald Green'],
    ['wv2', 'Dusky Rose Mauve Vest', 4990, '/assets/aistudio/Dusky_Rose_Mauve_01d19944.jpg', '#9E6B6B', 'Dusky Rose'],
    ['wv3', 'Deep Royal Navy Indigo Vest', 4990, '/assets/aistudio/Deep_Royal_Navy_Indigo_3f798b5a.jpg', '#16223B', 'Navy Indigo'],
    ['wv4', 'Earthy Olive Khaki Green Vest', 4990, '/assets/aistudio/Earthy_Olive_Khaki_Green_d257e6e9.jpg', '#4A5332', 'Olive Khaki'],
    ['wv5', 'Rich Espresso Mocha Brown Vest', 4990, '/assets/aistudio/Rich_Espresso_Mocha_Brown_d8185875.jpg', '#3B2822', 'Espresso Brown'],
    ['wv6', 'Rich Mustard Ochre Tan Vest', 4990, '/assets/aistudio/Rich_Mustard_Ochre_Tan_420afecc.jpg', '#9F712D', 'Mustard Ochre'],
    ['wv7', 'Rich Royal Maroon Burgundy Vest', 4990, '/assets/aistudio/Rich_Royal_Maroon_Burgundy_7405cad3.jpg', '#4F1C26', 'Maroon Burgundy'],
    ['wv8', 'Soft Ivory Cream Pearl Vest', 4990, '/assets/aistudio/Soft_Ivory_Cream_Pearl_7506198e.jpg', '#EAE3D3', 'Ivory Cream'],
    ['wv9', 'Warm Terracotta Rust Vest', 4990, '/assets/aistudio/Warm_Terracotta_Rust_37d94be7.jpg', '#7A3521', 'Terracotta Rust'],
    ['wv10', 'Classic Jet Black Vest', 4990, '/assets/aistudio/Classic_Jet_Black_572598fb.jpg', '#17181A', 'Jet Black'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-vests',
    categoryLabel: 'Women Vests',
    price: price as number,
    tags: [],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    blurb: 'Tailored four-button sleeveless waistcoat with clean V-neckline, contoured waist darts, and welt pockets.',
    details: [
      'Fine structured wool-blend suiting cloth',
      'Four-button single-breasted front with pointed hem',
      'Full satin lining with front welt pocket detailing',
      'Dry clean only',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 25,
    images: [imgPath as string],
  })),

  // Women > Footwear > Boots
  ...[
    ['wb1', 'Classic Jet Black Ankle Boots', 5990, '/assets/aistudio/Classic_Jet_Black_1c1c01ee.jpg', '#1A1A1A', 'Classic Jet Black'],
    ['wb2', 'Deep Emerald Forest Green Ankle Boots', 5990, '/assets/aistudio/Deep_Emerald_Forest_Green_cda820ed.jpg', '#1E4331', 'Deep Emerald Forest Green'],
    ['wb3', 'Deep Royal Navy Indigo Ankle Boots', 5990, '/assets/aistudio/Deep_Royal_Navy_Indigo_0afdcad1.jpg', '#1D2C44', 'Deep Royal Navy Indigo'],
    ['wb4', 'Dusky Rose Mauve Ankle Boots', 5990, '/assets/aistudio/Dusky_Rose_Mauve_0e22d374.jpg', '#8C6163', 'Dusky Rose Mauve'],
    ['wb5', 'Earthy Olive Khaki Green Ankle Boots', 5990, '/assets/aistudio/Earthy_Olive_Khaki_Green_f369974f.jpg', '#4E4926', 'Earthy Olive Khaki Green'],
    ['wb6', 'Rich Cognac Caramel Tan Ankle Boots', 5990, '/assets/aistudio/Rich_Cognac_Caramel_Tan_eb2d8e4a.jpg', '#824921', 'Rich Cognac Caramel Tan'],
    ['wb7', 'Rich Espresso Brown Ankle Boots', 5990, '/assets/aistudio/Rich_Espresso_Brown_529f67ba.jpg', '#452A1D', 'Rich Espresso Brown'],
    ['wb8', 'Rich Royal Maroon Burgundy Ankle Boots', 5990, '/assets/aistudio/Rich_Royal_Maroon_Burgundy_d5cdff29.jpg', '#5B1D23', 'Rich Royal Maroon Burgundy'],
    ['wb9', 'Warm Latte Taupe Beige Ankle Boots', 5990, '/assets/aistudio/Warm_Latte_Taupe_Beige_6a9db1de.jpg', '#8A6F58', 'Warm Latte Taupe Beige'],
    ['wb10', 'Warm Terracotta Rust Ankle Boots', 5990, '/assets/aistudio/Warm_Terracotta_Rust_9789ab32.jpg', '#7E371E', 'Warm Terracotta Rust'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-boots',
    categoryLabel: 'Boots',
    price: price as number,
    tags: [],
    sizes: ['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    blurb: 'Sleek sock-fit ankle boots crafted in supple matte leather with a sculpted block heel and almond toe.',
    details: [
      'Smooth leather upper with soft stretch lining',
      'Sculpted architectural block heel for all-day comfort',
      'Discreet side zip entry with cushioned footbed',
      'Clean with a soft dry cloth and leather balm',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 22,
    images: [imgPath as string],
    imagePosition: 'bottom',
  })),

  // Women > Footwear > Sneakers
  ...[
    ['wsn1', 'Deep Plum Maroon Burgundy Sneakers', 5490, '/assets/aistudio/Deep_Plum_Maroon_Burgundy_f75a2e63.jpg', '#7D4D53', 'Deep Plum Maroon Burgundy'],
    ['wsn2', 'Warm Sand Beige Champagne Sneakers', 5490, '/assets/aistudio/Warm_Sand_Beige_Champagne_82c6fb19.jpg', '#D2B28A', 'Warm Sand Beige Champagne'],
    ['wsn3', 'Warm Terracotta Rust Sneakers', 5490, '/assets/aistudio/Warm_Terracotta_Rust_a2fff931.jpg', '#B9795E', 'Warm Terracotta Rust'],
    ['wsn4', 'Washed Charcoal Slate Black Sneakers', 5490, '/assets/aistudio/Washed_Charcoal_Slate_Black_8089a767.jpg', '#4A4945', 'Washed Charcoal Slate Black'],
    ['wsn5', 'Dusky Rose Mauve Blush Sneakers', 5490, '/assets/aistudio/Dusky_Rose_Mauve_Blush_423b42c3.jpg', '#C59388', 'Dusky Rose Mauve Blush'],
    ['wsn6', 'Soft Ivory Cream White Sneakers', 5490, '/assets/aistudio/Soft_Ivory_Cream_White_98458fa8.jpg', '#CBC0B0', 'Soft Ivory Cream White'],
    ['wsn7', 'Slate Steel Blue Grey Sneakers', 5490, '/assets/aistudio/Slate_Steel_Blue_Grey_d09e5c01.jpg', '#595F6C', 'Slate Steel Blue Grey'],
    ['wsn8', 'Earthy Olive Khaki Green Sneakers', 5490, '/assets/aistudio/Earthy_Olive_Khaki_Green_43453464.jpg', '#7B7553', 'Earthy Olive Khaki Green'],
    ['wsn9', 'Muted Sage Olive Green Sneakers', 5490, '/assets/aistudio/Muted_Sage_Olive_Green_7bd5122f.jpg', '#717A63', 'Muted Sage Olive Green'],
    ['wsn10', 'Rich Mustard Ochre Tan Sneakers', 5490, '/assets/aistudio/Rich_Mustard_Ochre_Tan_d86e0773.jpg', '#B98A4E', 'Rich Mustard Ochre Tan'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-sneakers',
    categoryLabel: 'Sneakers',
    price: price as number,
    tags: [],
    sizes: ['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    blurb: 'Retro chunky runner sneakers featuring breathable layered mesh panels, tonal overlays, and a cushioned sculpted outsole.',
    details: [
      'Breathable woven mesh upper with smooth tonal overlays',
      'Cushioned foam midsole with textured sculpted tread',
      'Tonal lace-up closure with padded ankle collar',
      'Spot clean gently with a damp cloth',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 24,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Women > Footwear > Flats
  ...[
    ['wflat1', 'Antique Champagne Gold Slingback Flats', 3890, '/assets/aistudio/Antique_Champagne_Gold_24df767d.jpg', '#C7AE91', 'Antique Champagne Gold'],
    ['wflat2', 'Classic Jet Black Slingback Flats', 3890, '/assets/aistudio/Classic_Jet_Black_d81034ce.jpg', '#222224', 'Classic Jet Black'],
    ['wflat3', 'Deep Emerald Forest Green Slingback Flats', 3890, '/assets/aistudio/Deep_Emerald_Forest_Green_383423af.jpg', '#2B4639', 'Deep Emerald Forest Green'],
    ['wflat4', 'Deep Royal Navy Indigo Slingback Flats', 3890, '/assets/aistudio/Deep_Royal_Navy_Indigo_8250a37d.jpg', '#293040', 'Deep Royal Navy Indigo'],
    ['wflat5', 'Dusky Rose Mauve Slingback Flats', 3890, '/assets/aistudio/Dusky_Rose_Mauve_3770d466.jpg', '#986B6B', 'Dusky Rose Mauve'],
    ['wflat6', 'Rich Espresso Brown Slingback Flats', 3890, '/assets/aistudio/Rich_Espresso_Brown_fb9a8464.jpg', '#4A3732', 'Rich Espresso Brown'],
    ['wflat7', 'Rich Mustard Ochre Tan Slingback Flats', 3890, '/assets/aistudio/Rich_Mustard_Ochre_Tan_4d9c4503.jpg', '#9F6B38', 'Rich Mustard Ochre Tan'],
    ['wflat8', 'Rich Royal Maroon Burgundy Slingback Flats', 3890, '/assets/aistudio/Rich_Royal_Maroon_Burgundy_04d42fd9.jpg', '#5B2B30', 'Rich Royal Maroon Burgundy'],
    ['wflat9', 'Soft Ivory Cream Pearl Slingback Flats', 3890, '/assets/aistudio/Soft_Ivory_Cream_Pearl_7a13798e.jpg', '#E7DEC9', 'Soft Ivory Cream Pearl'],
    ['wflat10', 'Warm Terracotta Rust Slingback Flats', 3890, '/assets/aistudio/Warm_Terracotta_Rust_7938001a.jpg', '#A8593A', 'Warm Terracotta Rust'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-flats',
    categoryLabel: 'Flats',
    price: price as number,
    tags: [],
    sizes: ['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    blurb: 'Sleek pointed-toe leather slingback flats with delicate dual instep straps, a gold-tone ankle buckle, and a low stacked heel.',
    details: [
      'Smooth matte leather upper with soft leather lining',
      'Adjustable slingback strap with gold-tone pin buckle',
      'Cushioned footbed on a low 1.5 cm stacked heel',
      'Wipe clean with a soft dry cloth',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 24,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Women > Footwear > Heels
  ...[
    ['whe1', 'Antique Champagne Gold Ankle-Strap Stiletto Heels', 4990, '/assets/aistudio/Antique_Champagne_Gold_baabb0c8.jpg', '#B59E71', 'Antique Champagne Gold'],
    ['whe2', 'Classic Jet Black Ankle-Strap Stiletto Heels', 4990, '/assets/aistudio/Classic_Jet_Black_ca7c1ad9.jpg', '#1F1F21', 'Classic Jet Black'],
    ['whe3', 'Deep Emerald Forest Green Ankle-Strap Stiletto Heels', 4990, '/assets/aistudio/Deep_Emerald_Forest_Green_aadb47a4.jpg', '#283E2F', 'Deep Emerald Forest Green'],
    ['whe4', 'Deep Royal Navy Indigo Ankle-Strap Stiletto Heels', 4990, '/assets/aistudio/Deep_Royal_Navy_Indigo_172c92a9.jpg', '#262F41', 'Deep Royal Navy Indigo'],
    ['whe5', 'Dusky Rose Mauve Ankle-Strap Stiletto Heels', 4990, '/assets/aistudio/Dusky_Rose_Mauve_3736881b.jpg', '#A57975', 'Dusky Rose Mauve'],
    ['whe6', 'Rich Mustard Ochre Tan Ankle-Strap Stiletto Heels', 4990, '/assets/aistudio/Rich_Mustard_Ochre_Tan_3b4a11f5.jpg', '#8F6637', 'Rich Mustard Ochre Tan'],
    ['whe7', 'Rich Royal Maroon Burgundy Ankle-Strap Stiletto Heels', 4990, '/assets/aistudio/Rich_Royal_Maroon_Burgundy_719cd70a.jpg', '#5C282B', 'Rich Royal Maroon Burgundy'],
    ['whe8', 'Soft Ivory Cream Pearl Ankle-Strap Stiletto Heels', 4990, '/assets/aistudio/Soft_Ivory_Cream_Pearl_350bad1e.jpg', '#DDD1BA', 'Soft Ivory Cream Pearl'],
    ['whe9', 'Warm Mocha Taupe Brown Ankle-Strap Stiletto Heels', 4990, '/assets/aistudio/Warm_Mocha_Taupe_Brown_baaaf002.jpg', '#694734', 'Warm Mocha Taupe Brown'],
    ['whe10', 'Warm Terracotta Rust Ankle-Strap Stiletto Heels', 4990, '/assets/aistudio/Warm_Terracotta_Rust_f0fd6d9f.jpg', '#8A482A', 'Warm Terracotta Rust'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-heels',
    categoryLabel: 'Heels',
    price: price as number,
    tags: [],
    sizes: ['UK 4', 'UK 5', 'UK 6', 'UK 7', 'UK 8'],
    blurb: "Refined pointed-toe d'Orsay stiletto heels crafted in a finely textured finish with slim buckled ankle straps and smooth leather lining.",
    details: [
      'Crosshatch textured upper with tonal smooth lining',
      'Delicate adjustable ankle strap with gold-tone buckle',
      'Cushioned footbed on a slender 9.5 cm stiletto heel',
      'Store in the included box; wipe clean with a soft dry cloth',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 20,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Women > Top Wears > Casual Shirts
  ...[
    ['wcs1', 'Camel Tan Striped Casual Shirt', 3190, '/assets/aistudio/Camel_Tan_49667a59.jpg', '#BA8D44', 'Camel Tan'],
    ['wcs2', 'Dusty Rose Striped Casual Shirt', 3190, '/assets/aistudio/Dusty_Rose_7d3097d2.jpg', '#C96A72', 'Dusty Rose'],
    ['wcs3', 'Forest Green Striped Casual Shirt', 3190, '/assets/aistudio/Forest_Green_ecf31a1e.jpg', '#196B3D', 'Forest Green'],
    ['wcs4', 'Sage Green Striped Casual Shirt', 3190, '/assets/aistudio/Sage_Green_7303d5b7.jpg', '#6C985A', 'Sage Green'],
    ['wcs5', 'Terracotta Striped Casual Shirt', 3190, '/assets/aistudio/Terracotta_2674b8b0.jpg', '#C85936', 'Terracotta'],
    ['wcs6', 'Wine Red Striped Casual Shirt', 3190, '/assets/aistudio/Wine_Red_1737b9e0.jpg', '#8A283A', 'Wine Red'],
    ['wcs7', 'Mocha Brown Striped Casual Shirt', 3190, '/assets/aistudio/Mocha_Brown_d8814914.jpg', '#744E39', 'Mocha Brown'],
    ['wcs8', 'Deep Plum Striped Casual Shirt', 3190, '/assets/aistudio/Deep_Plum_b5efbb5e.jpg', '#682863', 'Deep Plum'],
    ['wcs9', 'Golden Ochre Striped Casual Shirt', 3190, '/assets/aistudio/Golden_Ochre_bd5e8415.jpg', '#C89B1E', 'Golden Ochre'],
    ['wcs10', 'Deep Teal Striped Casual Shirt', 3190, '/assets/aistudio/Deep_Teal_025a55d0.jpg', '#157774', 'Deep Teal'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-casual-shirts',
    categoryLabel: 'Casual Shirts',
    price: price as number,
    tags: [],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    blurb: 'Relaxed oversized pinstripe button-down shirt crafted in crisp breathable cotton poplin for effortless layered styling.',
    details: [
      '100% lightweight yarn-dyed cotton poplin',
      'Relaxed drop-shoulder silhouette with curved shirttail hem',
      'Classic point collar with pearlized front buttons',
      'Machine wash cold, line dry',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 28,
    images: [imgPath as string],
  })),

  // Women > Accessories > Sun Glasses
  ...[
    ['wsg1', 'Soft Ivory Cream Pearl Cat-Eye Sunglasses', 3290, '/assets/aistudio/Soft_Ivory_Cream_Pearl_2a8c42f3.jpg', '#E7E1D3', 'Soft Ivory Cream Pearl'],
    ['wsg2', 'Warm Terracotta Rust Cat-Eye Sunglasses', 3290, '/assets/aistudio/Warm_Terracotta_Rust_f1dc678f.jpg', '#A74F31', 'Warm Terracotta Rust'],
    ['wsg3', 'Classic Jet Black Cat-Eye Sunglasses', 3290, '/assets/aistudio/Classic_Jet_Black_ccf0a25a.jpg', '#171717', 'Classic Jet Black'],
    ['wsg4', 'Warm Champagne Beige Taupe Cat-Eye Sunglasses', 3290, '/assets/aistudio/Warm_Champagne_Beige_Taupe_995cbe71.jpg', '#CFC0AA', 'Warm Champagne Beige Taupe'],
    ['wsg5', 'Deep Emerald Forest Green Cat-Eye Sunglasses', 3290, '/assets/aistudio/Deep_Emerald_Forest_Green_3fc1df8c.jpg', '#1E3B25', 'Deep Emerald Forest Green'],
    ['wsg6', 'Deep Royal Navy Indigo Cat-Eye Sunglasses', 3290, '/assets/aistudio/Deep_Royal_Navy_Indigo_f6aed848.jpg', '#1F2D4C', 'Deep Royal Navy Indigo'],
    ['wsg7', 'Earthy Olive Khaki Green Cat-Eye Sunglasses', 3290, '/assets/aistudio/Earthy_Olive_Khaki_Green_7a6b9bb4.jpg', '#4E5A28', 'Earthy Olive Khaki Green'],
    ['wsg8', 'Dusky Rose Mauve Cat-Eye Sunglasses', 3290, '/assets/aistudio/Dusky_Rose_Mauve_f1ee0216.jpg', '#8E676B', 'Dusky Rose Mauve'],
    ['wsg9', 'Rich Royal Maroon Burgundy Cat-Eye Sunglasses', 3290, '/assets/aistudio/Rich_Royal_Maroon_Burgundy_6075205f.jpg', '#5A1E29', 'Rich Royal Maroon Burgundy'],
    ['wsg10', 'Rich Tortoiseshell Amber Brown Cat-Eye Sunglasses', 3290, '/assets/aistudio/Rich_Tortoiseshell_Amber_Brown_9b9c5d94.jpg', '#5A341C', 'Rich Tortoiseshell Amber Brown'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-sun-glasses',
    categoryLabel: 'Sun Glasses',
    price: price as number,
    tags: [],
    sizes: ['One Size'],
    blurb: 'Slim retro cat-eye sunglasses crafted in polished hand-finished acetate with tinted UV400 lenses.',
    details: [
      'Hand-polished lightweight cellulose acetate frame',
      '100% UVA/UVB protective tinted lenses',
      'Reinforced metal barrel hinges for lasting fit',
      'Includes protective case and microfiber cloth',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 25,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Women > Top Wears > Formal Shirts
  ...[
    ['wfs1', 'Burgundy Poplin Formal Shirt', 3390, '/assets/aistudio/shirt_01_burgundy_e2b909e3.jpg', '#661C2B', 'Burgundy'],
    ['wfs2', 'Navy Poplin Formal Shirt', 3390, '/assets/aistudio/shirt_02_navy_d53444f3.jpg', '#1E2E52', 'Navy'],
    ['wfs3', 'Emerald Poplin Formal Shirt', 3390, '/assets/aistudio/shirt_03_emerald_803533ba.jpg', '#14663E', 'Emerald'],
    ['wfs4', 'Chocolate Poplin Formal Shirt', 3390, '/assets/aistudio/shirt_04_chocolate_79dc33fe.jpg', '#4D3228', 'Chocolate'],
    ['wfs5', 'Deep Teal Poplin Formal Shirt', 3390, '/assets/aistudio/shirt_05_deep_teal_b7991d27.jpg', '#0D565C', 'Deep Teal'],
    ['wfs6', 'Lavender Poplin Formal Shirt', 3390, '/assets/aistudio/shirt_06_lavender_04bb8e73.jpg', '#8A7AAE', 'Lavender'],
    ['wfs7', 'Mustard Poplin Formal Shirt', 3390, '/assets/aistudio/shirt_07_mustard_1d5382a5.jpg', '#A38520', 'Mustard'],
    ['wfs8', 'Cobalt Blue Poplin Formal Shirt', 3390, '/assets/aistudio/shirt_08_cobalt_blue_744dcec8.jpg', '#22469C', 'Cobalt Blue'],
    ['wfs9', 'Sage Green Poplin Formal Shirt', 3390, '/assets/aistudio/shirt_09_sage_green_67906b39.jpg', '#6E8D6F', 'Sage Green'],
    ['wfs10', 'Black Poplin Formal Shirt', 3390, '/assets/aistudio/shirt_10_black_2bc45ad4.jpg', '#1F2126', 'Black'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-formal-shirts',
    categoryLabel: 'Formal Shirts',
    price: price as number,
    tags: [],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    blurb: 'Tailored long-sleeve formal cotton poplin shirt with a crisp point collar, pearlized buttons, and relaxed drape ideal for tucked office styling.',
    details: [
      '100% smooth breathable cotton poplin',
      'Classic point collar with pearlized front buttons',
      'Long cuffed sleeves designed to wear full or softly rolled',
      'Machine wash cold, steam press',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 28,
    images: [imgPath as string],
  })),

  // Women > Accessories > Hand Bags
  ...[
    ['whb1', 'Deep Peacock Petrol Teal Handbag', 6990, '/assets/aistudio/Deep_Peacock_Petrol_Teal_84dace74.jpg', '#1D4245', 'Deep Peacock Petrol Teal'],
    ['whb2', 'Deep Plum Aubergine Burgundy Handbag', 6990, '/assets/aistudio/Deep_Plum_Aubergine_Burgundy_9387deaa.jpg', '#4C2A32', 'Deep Plum Aubergine Burgundy'],
    ['whb3', 'Muted Sage Pistachio Green Handbag', 6990, '/assets/aistudio/Muted_Sage_Pistachio_Green_7829ded1.jpg', '#626E5B', 'Muted Sage Pistachio Green'],
    ['whb4', 'Rich Cognac Amber Brown Handbag', 6990, '/assets/aistudio/Rich_Cognac_Amber_Brown_45abebb8.jpg', '#84492A', 'Rich Cognac Amber Brown'],
    ['whb5', 'Slate Steel Blue Grey Handbag', 6990, '/assets/aistudio/Slate_Steel_Blue_Grey_91a4b5eb.jpg', '#3E4B57', 'Slate Steel Blue Grey'],
    ['whb6', 'Soft Blush Nude Pink Handbag', 6990, '/assets/aistudio/Soft_Blush_Nude_Pink_37cb993d.jpg', '#A8877B', 'Soft Blush Nude Pink'],
    ['whb7', 'Soft Charcoal Espresso Black Handbag', 6990, '/assets/aistudio/Soft_Charcoal_Espresso_Black_7be7ca9f.jpg', '#2B2A29', 'Soft Charcoal Espresso Black'],
    ['whb8', 'Warm Cream Vanilla Ivory Handbag', 6990, '/assets/aistudio/Warm_Cream_Vanilla_Ivory_019f2752.jpg', '#D8D0C1', 'Warm Cream Vanilla Ivory'],
    ['whb9', 'Warm Greige Stone Taupe Handbag', 6990, '/assets/aistudio/Warm_Greige_Stone_Taupe_1af0cdea.jpg', '#7F7467', 'Warm Greige Stone Taupe'],
    ['whb10', 'Warm Saddle Camel Tan Handbag', 6990, '/assets/aistudio/Warm_Saddle_Camel_Tan_dd76362a.jpg', '#8C613D', 'Warm Saddle Camel Tan'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-hand-bags',
    categoryLabel: 'Hand Bags',
    price: price as number,
    tags: [],
    sizes: ['One Size'],
    blurb: 'Structured pebbled leather top-handle handbag detailed with a belted flap closure, polished gold-tone turn-lock hardware, and a detachable shoulder strap.',
    details: [
      'Structured grained leather with smooth tonal interior lining',
      'Top carry handle plus detachable adjustable shoulder strap',
      'Belted front flap with polished gold-tone turn-lock hardware',
      'Side zip pocket for quick-access essentials',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 20,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Women > Accessories > Totes
  ...[
    ['wtote1', 'Classic Jet Black Tote Bag', 5990, '/assets/aistudio/Classic_Jet_Black_d6ab9c68.jpg', '#232322', 'Classic Jet Black'],
    ['wtote2', 'Classic Rich Chocolate Brown Tote Bag', 5990, '/assets/aistudio/Classic_Rich_Chocolate_Brown_7e230f6c.jpg', '#4C3326', 'Classic Rich Chocolate Brown'],
    ['wtote3', 'Deep Emerald Forest Green Tote Bag', 5990, '/assets/aistudio/Deep_Emerald_Forest_Green_5bdbc9fd.jpg', '#26392A', 'Deep Emerald Forest Green'],
    ['wtote4', 'Deep Plum Aubergine Tote Bag', 5990, '/assets/aistudio/Deep_Plum_Aubergine_0f27797e.jpg', '#42252A', 'Deep Plum Aubergine'],
    ['wtote5', 'Earthy Olive Green Tote Bag', 5990, '/assets/aistudio/Earthy_Olive_Green_dcf80922.jpg', '#4C472E', 'Earthy Olive Green'],
    ['wtote6', 'Royal Maroon Burgundy Tote Bag', 5990, '/assets/aistudio/Royal_Maroon_Burgundy_8e00bc6a.jpg', '#582524', 'Royal Maroon Burgundy'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-totes',
    categoryLabel: 'Totes',
    price: price as number,
    tags: [],
    sizes: ['One Size'],
    blurb: 'Soft slouchy faux-leather hobo tote bag with a center vertical seam, spacious everyday interior, and a wide buckled adjustable shoulder strap.',
    details: [
      'Supple matte-sheen pebbled leather exterior',
      'Wide adjustable shoulder strap with brushed silver pin buckle',
      'Clean center-seam construction with slouchy drape',
      'Spacious interior built for daily essentials and tablets',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 22,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Women > Suits & Blazers > Blazers
  ...[
    ['wblz1', 'Burgundy Tailored Blazer', 8990, '/assets/aistudio/blazer_01_burgundy_0608e9f6.jpg', '#631A26', 'Burgundy'],
    ['wblz2', 'Navy Tailored Blazer', 8990, '/assets/aistudio/blazer_02_navy_ac92e878.jpg', '#1C3463', 'Navy'],
    ['wblz3', 'Chocolate Tailored Blazer', 8990, '/assets/aistudio/blazer_03_chocolate_8b9d942d.jpg', '#4A2B20', 'Chocolate'],
    ['wblz4', 'Deep Teal Tailored Blazer', 8990, '/assets/aistudio/blazer_04_deep_teal_d2aa12c4.jpg', '#0C565E', 'Deep Teal'],
    ['wblz5', 'Camel Tailored Blazer', 8990, '/assets/aistudio/blazer_05_camel_33481e7e.jpg', '#A28359', 'Camel'],
    ['wblz6', 'Black Tailored Blazer', 8990, '/assets/aistudio/blazer_06_black_dc1eb161.jpg', '#1E2025', 'Black'],
    ['wblz7', 'Lavender Tailored Blazer', 8990, '/assets/aistudio/blazer_07_lavender_47c3a13e.jpg', '#9A8BC2', 'Lavender'],
    ['wblz8', 'Rose Blush Tailored Blazer', 8990, '/assets/aistudio/blazer_08_rose_blush_d89a355e.jpg', '#C59394', 'Rose Blush'],
    ['wblz9', 'Cobalt Blue Tailored Blazer', 8990, '/assets/aistudio/blazer_09_cobalt_blue_3df1c6af.jpg', '#1D429A', 'Cobalt Blue'],
    ['wblz10', 'Mustard Gold Tailored Blazer', 8990, '/assets/aistudio/blazer_10_mustard_gold_a952e94d.jpg', '#A88524', 'Mustard Gold'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-blazers',
    categoryLabel: 'Blazers',
    price: price as number,
    tags: [],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    blurb: 'Relaxed single-breasted tailored blazer featuring sharp notched lapels, structured padded shoulders, flap hip pockets, and a smooth draped finish.',
    details: [
      'Mid-weight crease-resistant suiting twill blend',
      'Notched lapel collar with single-button front closure',
      'Structured shoulders and front welt flap pockets',
      'Dry clean recommended',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 25,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Women > Suits & Blazers > Suits
  ...[
    ['wsuit1', 'Bottle Green Tailored Suit', 13990, '/assets/aistudio/look_01_bottle_green_0d71d0f9.jpg', '#1D5A3E', 'Bottle Green'],
    ['wsuit2', 'Oxblood Red Tailored Suit', 13990, '/assets/aistudio/look_02_oxblood_red_b77fc02c.jpg', '#601E25', 'Oxblood Red'],
    ['wsuit3', 'Aubergine Plum Tailored Suit', 13990, '/assets/aistudio/look_03_aubergine_plum_6d4abdc4.jpg', '#4B2C52', 'Aubergine Plum'],
    ['wsuit4', 'Petrol Blue Tailored Suit', 13990, '/assets/aistudio/look_04_petrol_blue_5d8a1485.jpg', '#1D4C5C', 'Petrol Blue'],
    ['wsuit5', 'Oatmeal Stone Tailored Suit', 13990, '/assets/aistudio/look_05_oatmeal_stone_247676a1.jpg', '#9E9582', 'Oatmeal Stone'],
    ['wsuit6', 'Terracotta Rust Tailored Suit', 13990, '/assets/aistudio/look_06_terracotta_rust_4936a876.jpg', '#8E4635', 'Terracotta Rust'],
    ['wsuit7', 'Slate Blue Tailored Suit', 13990, '/assets/aistudio/look_07_slate_blue_d118e341.jpg', '#4B5D6F', 'Slate Blue'],
    ['wsuit8', 'Dusty Mauve Tailored Suit', 13990, '/assets/aistudio/look_08_dusty_mauve_9a6734d2.jpg', '#84616C', 'Dusty Mauve'],
    ['wsuit9', 'Moss Olive Tailored Suit', 13990, '/assets/aistudio/look_09_moss_olive_3be14d75.jpg', '#5B6135', 'Moss Olive'],
    ['wsuit10', 'Graphite Black Tailored Suit', 13990, '/assets/aistudio/look_10_graphite_black_099c5f35.jpg', '#26282B', 'Graphite Black'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-suits',
    categoryLabel: 'Suits',
    price: price as number,
    tags: [],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    blurb: 'Tailored wool-blend three-piece suit pairing a structured peak-lapel blazer, matching button-front waistcoat, and high-waisted straight trousers.',
    details: [
      'Fine brushed wool-blend suiting with full silky lining',
      'Single-breasted peak-lapel jacket with welt chest pocket',
      'Coordinating V-neck four-button waistcoat and pressed trousers',
      'Dry clean only',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 20,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Women > Accessories > Belt
  ...[
    ['wbelt1', 'Deep Emerald Forest Green Slim Leather Belt', 2290, '/assets/aistudio/Deep_Emerald_Forest_Green_2501b46a.jpg', '#1E352B', 'Deep Emerald Forest Green'],
    ['wbelt2', 'Espresso Dark Brown Slim Leather Belt', 2290, '/assets/aistudio/Espresso_Dark_Brown_efb0fbb4.jpg', '#34231D', 'Espresso Dark Brown'],
    ['wbelt3', 'Rich Chestnut Brown Slim Leather Belt', 2290, '/assets/aistudio/Rich_Chestnut_Brown_5c702445.jpg', '#4B2C22', 'Rich Chestnut Brown'],
    ['wbelt4', 'Royal Navy Blue Slim Leather Belt', 2290, '/assets/aistudio/Royal_Navy_Blue_21979ab6.jpg', '#1D273A', 'Royal Navy Blue'],
    ['wbelt5', 'Classic Jet Black Slim Leather Belt', 2290, '/assets/aistudio/Classic_Jet_Black_b61a970d.jpg', '#202022', 'Classic Jet Black'],
    ['wbelt6', 'Vintage Terracotta Rust Slim Leather Belt', 2290, '/assets/aistudio/Vintage_Terracotta_Rust_cad19e91.jpg', '#743E28', 'Vintage Terracotta Rust'],
    ['wbelt7', 'Warm Cognac Tan Slim Leather Belt', 2290, '/assets/aistudio/Warm_Cognac_Tan_4aa3f8aa.jpg', '#7A462B', 'Warm Cognac Tan'],
    ['wbelt8', 'Deep Burgundy Wine Slim Leather Belt', 2290, '/assets/aistudio/Deep_Burgundy_Wine_b23253c8.jpg', '#4A2125', 'Deep Burgundy Wine'],
    ['wbelt9', 'Deep Plum Aubergine Slim Leather Belt', 2290, '/assets/aistudio/Deep_Plum_Aubergine_7b9bb976.jpg', '#3D2330', 'Deep Plum Aubergine'],
    ['wbelt10', 'Earthy Olive Green Slim Leather Belt', 2290, '/assets/aistudio/Earthy_Olive_Green_3022dd28.jpg', '#3B3E28', 'Earthy Olive Green'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-belt',
    categoryLabel: 'Belts',
    price: price as number,
    tags: [],
    sizes: ['S', 'M', 'L'],
    blurb: 'Slim smooth-leather belt detailed with tonal edge stitching, a matching leather keeper loop, and a polished gold-tone curved pin buckle.',
    details: [
      'Supple full-grain smooth leather with fine tonal stitching',
      'Polished gold-tone curved D-shaped pin buckle',
      'Matching single leather keeper loop and pointed tip',
      'Wipe clean with a soft dry cloth',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 28,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Women > Accessories > Wallets
  ...[
    ['wwal1', 'Classic Jet Black Envelope Leather Wallet', 2790, '/assets/aistudio/Classic_Jet_Black_2dd0ed07.jpg', '#1F1E1E', 'Classic Jet Black'],
    ['wwal2', 'Deep Burgundy Oxblood Envelope Leather Wallet', 2790, '/assets/aistudio/Deep_Burgundy_Oxblood_20ece9b6.jpg', '#4D1E21', 'Deep Burgundy Oxblood'],
    ['wwal3', 'Deep Emerald Forest Green Envelope Leather Wallet', 2790, '/assets/aistudio/Deep_Emerald_Forest_Green_97e15a61.jpg', '#1C3A28', 'Deep Emerald Forest Green'],
    ['wwal4', 'Deep Plum Aubergine Envelope Leather Wallet', 2790, '/assets/aistudio/Deep_Plum_Aubergine_868c18e5.jpg', '#55212B', 'Deep Plum Aubergine'],
    ['wwal5', 'Dusty Rose Mauve Envelope Leather Wallet', 2790, '/assets/aistudio/Dusty_Rose_Mauve_06afdc08.jpg', '#7C444D', 'Dusty Rose Mauve'],
    ['wwal6', 'Earthy Terracotta Rust Envelope Leather Wallet', 2790, '/assets/aistudio/Earthy_Terracotta_Rust_eb2b9ab0.jpg', '#79321F', 'Earthy Terracotta Rust'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'women-wallets',
    categoryLabel: 'Wallets',
    price: price as number,
    tags: [],
    sizes: ['One Size'],
    blurb: 'Compact pebbled-leather trifold wallet sculpted with a pointed envelope flap, tonal saddle stitching, and organized interior card and coin compartments.',
    details: [
      'Full-grain pebbled leather with crisp tonal edge stitching',
      'Pointed envelope-flap silhouette with concealed snap closure',
      'Multiple interior card slots, bill sleeve, and zip coin pocket',
      'Wipe clean with a soft dry cloth',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 28,
    images: [imgPath as string],
    imagePosition: 'bottom',
  })),

  // Men > Top Wears > Formal Shirts
  ...[
    ['mfs1', 'Bottle Green Formal Shirt', 3490, '/assets/aistudio/formal-shirt-bottle-green_a90f1986.jpg', '#0B4D30', 'Bottle Green'],
    ['mfs2', 'Burgundy Formal Shirt', 3490, '/assets/aistudio/formal-shirt-burgundy-original_888a4364.jpg', '#4A151D', 'Burgundy'],
    ['mfs3', 'Charcoal Grey Formal Shirt', 3490, '/assets/aistudio/formal-shirt-charcoal-grey_4a3a7ada.jpg', '#454C52', 'Charcoal Grey'],
    ['mfs4', 'Terracotta Rust Formal Shirt', 3490, '/assets/aistudio/formal-shirt-terracotta-rust_c947946d.jpg', '#B54E2A', 'Terracotta Rust'],
    ['mfs5', 'Chocolate Brown Formal Shirt', 3490, '/assets/aistudio/formal-shirt-chocolate-brown_f6866356.jpg', '#5E3A28', 'Chocolate Brown'],
    ['mfs6', 'Deep Teal Formal Shirt', 3490, '/assets/aistudio/formal-shirt-deep-teal_7aba72b5.jpg', '#085C66', 'Deep Teal'],
    ['mfs7', 'Ivory Cream Formal Shirt', 3490, '/assets/aistudio/formal-shirt-ivory-cream_50f31b3c.jpg', '#E6E1CF', 'Ivory Cream'],
    ['mfs8', 'Midnight Navy Formal Shirt', 3490, '/assets/aistudio/formal-shirt-midnight-navy_73ce50d6.jpg', '#172C59', 'Midnight Navy'],
    ['mfs9', 'Mustard Gold Formal Shirt', 3490, '/assets/aistudio/formal-shirt-mustard-gold_8c003ace.jpg', '#C99614', 'Mustard Gold'],
    ['mfs10', 'Olive Green Formal Shirt', 3490, '/assets/aistudio/formal-shirt-olive-green_1e72adc2.jpg', '#536629', 'Olive Green'],
    ['mfs11', 'Powder Blue Formal Shirt', 3490, '/assets/aistudio/formal-shirt-powder-blue_bb5fc349.jpg', '#9BB6CF', 'Powder Blue'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-formal-shirts',
    categoryLabel: 'Formal Shirts',
    price: price as number,
    tags: [],
    sizes: ['S', 'M', 'L', 'XL'],
    blurb: 'Tailored long-sleeve formal poplin shirt with crisp spread collar, mother-of-pearl buttons, and clean tapered fit.',
    details: [
      '100% long-staple Egyptian cotton poplin',
      'Structured spread collar and single-button mitered cuffs',
      'Slim-tailored silhouette suited for tucked dress styling',
      'Machine wash warm, steam press',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 30,
    images: [imgPath as string],
  })),

  // Men > Top Wears > Casual Shirts
  ...[
    ['mcs1', 'Deep Emerald Green Casual Shirt', 2990, '/assets/aistudio/01_deep_emerald_green_7840c552.jpg', '#284533', 'Deep Emerald Green'],
    ['mcs2', 'Deep Navy Blue Casual Shirt', 2990, '/assets/aistudio/02_deep_navy_blue_6fda7f7f.jpg', '#2C364A', 'Deep Navy Blue'],
    ['mcs3', 'Terracotta Rust Casual Shirt', 2990, '/assets/aistudio/03_terracotta_rust_a83028d2.jpg', '#8B4932', 'Terracotta Rust'],
    ['mcs4', 'Deep Burgundy Wine Casual Shirt', 2990, '/assets/aistudio/04_deep_burgundy_wine_68e21346.jpg', '#5A2A30', 'Deep Burgundy Wine'],
    ['mcs5', 'Warm Mustard Ochre Casual Shirt', 2990, '/assets/aistudio/05_warm_mustard_ochre_455bb76d.jpg', '#8B6B32', 'Warm Mustard Ochre'],
    ['mcs6', 'Olive Sage Green Casual Shirt', 2990, '/assets/aistudio/06_olive_sage_green_d0198339.jpg', '#5B6144', 'Olive Sage Green'],
    ['mcs7', 'Charcoal Slate Grey Casual Shirt', 2990, '/assets/aistudio/07_charcoal_slate_grey_3cee6280.jpg', '#4A4D4E', 'Charcoal Slate Grey'],
    ['mcs8', 'Deep Teal Peacock Casual Shirt', 2990, '/assets/aistudio/08_deep_teal_peacock_5b04e96e.jpg', '#2E5159', 'Deep Teal Peacock'],
    ['mcs9', 'Dusty Rose Mauve Casual Shirt', 2990, '/assets/aistudio/09_dusty_rose_mauve_94be00ef.jpg', '#7F5A5B', 'Dusty Rose Mauve'],
    ['mcs10', 'Slate Steel Blue Casual Shirt', 2990, '/assets/aistudio/10_slate_steel_blue_008f1be5.jpg', '#3F4C5A', 'Slate Steel Blue'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-casual-shirts',
    categoryLabel: 'Casual Shirts',
    price: price as number,
    tags: [],
    sizes: ['S', 'M', 'L', 'XL'],
    blurb: 'Relaxed short-sleeve camp-collar shirt woven in breathable slub linen-cotton with natural wood-tone buttons and a chest patch pocket.',
    details: [
      'Breathable textured linen-cotton slub weave',
      'Open Cuban camp collar with button-front placket',
      'Single chest patch pocket and curved hem',
      'Machine wash cold, line dry',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 30,
    images: [imgPath as string],
  })),

  // Men > Bottom Wears > Formal Trousers
  ...[
    ['mft1', 'Midnight Navy Formal Trousers', 4490, '/assets/aistudio/01_Midnight_Navy_d9d603db.jpg', '#1C3566', 'Midnight Navy'],
    ['mft2', 'Olive Green Formal Trousers', 4490, '/assets/aistudio/02_Olive_Green_d1d161ff.jpg', '#53612D', 'Olive Green'],
    ['mft3', 'Deep Burgundy Formal Trousers', 4490, '/assets/aistudio/03_Deep_Burgundy_a80100b6.jpg', '#701E2E', 'Deep Burgundy'],
    ['mft4', 'Chocolate Brown Formal Trousers', 4490, '/assets/aistudio/04_Chocolate_Brown_4d872fe0.jpg', '#4B2E1E', 'Chocolate Brown'],
    ['mft5', 'Bottle Green Formal Trousers', 4490, '/assets/aistudio/05_Bottle_Green_29952a4b.jpg', '#0E5A36', 'Bottle Green'],
    ['mft6', 'Camel Tan Formal Trousers', 4490, '/assets/aistudio/06_Camel_Tan_37a9725e.jpg', '#B48D52', 'Camel Tan'],
    ['mft7', 'Stone Beige Formal Trousers', 4490, '/assets/aistudio/07_Stone_Beige_5fd7f965.jpg', '#CBC2A8', 'Stone Beige'],
    ['mft8', 'Jet Black Formal Trousers', 4490, '/assets/aistudio/08_Jet_Black_e5a20f0d.jpg', '#1D1F21', 'Jet Black'],
    ['mft9', 'Petrol Teal Formal Trousers', 4490, '/assets/aistudio/09_Petrol_Teal_a388d727.jpg', '#1B6270', 'Petrol Teal'],
    ['mft10', 'Terracotta Rust Formal Trousers', 4490, '/assets/aistudio/10_Terracotta_Rust_70561d3d.jpg', '#9A462C', 'Terracotta Rust'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-formal-trousers',
    categoryLabel: 'Formal Trousers',
    price: price as number,
    tags: [],
    sizes: ['28', '30', '32', '34', '36'],
    blurb: 'Tailored pleated formal trousers with crisp pressed creases, structured waistband, belt loops, and a clean relaxed straight drape.',
    details: [
      'Mid-weight brushed suiting wool blend',
      'Single front pleats with sharp center creases',
      'Zip fly with concealed hook-and-bar closure',
      'Dry clean recommended',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 28,
    images: [imgPath as string],
  })),

  // Men > Bottom Wears > Jeans
  ...[
    ['mj1', 'Classic Indigo Relaxed Jeans', 3890, '/assets/aistudio/01_Classic_Indigo_5ab89997.jpg', '#2A4166', 'Classic Indigo'],
    ['mj2', 'Mid Blue Wash Relaxed Jeans', 3890, '/assets/aistudio/02_Mid_Blue_Wash_e87facc4.jpg', '#4A6B8F', 'Mid Blue Wash'],
    ['mj3', 'Light Stonewash Relaxed Jeans', 3890, '/assets/aistudio/03_Light_Stonewash_15260cbb.jpg', '#8FAAC9', 'Light Stonewash'],
    ['mj4', 'Jet Black Relaxed Jeans', 3890, '/assets/aistudio/04_Jet_Black_5bf6296b.jpg', '#222222', 'Jet Black'],
    ['mj5', 'Ecru White Relaxed Jeans', 3890, '/assets/aistudio/05_Ecru_White_43d169de.jpg', '#DDD7C6', 'Ecru White'],
    ['mj6', 'Khaki Sand Relaxed Jeans', 3890, '/assets/aistudio/06_Khaki_Sand_adcd77cc.jpg', '#A8976F', 'Khaki Sand'],
    ['mj7', 'Olive Green Relaxed Jeans', 3890, '/assets/aistudio/07_Olive_Green_1d78cf1f.jpg', '#5D683F', 'Olive Green'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-jeans',
    categoryLabel: 'Jeans',
    price: price as number,
    tags: [],
    sizes: ['28', '30', '32', '34', '36'],
    blurb: 'Relaxed straight-leg cotton denim jeans with a subtle washed finish, classic five-pocket styling, and an easy everyday drape.',
    details: [
      '100% mid-weight brushed cotton denim',
      'Relaxed straight fit through the hip and leg',
      'Zip fly with metal shank button closure',
      'Machine wash cold inside out',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 32,
    images: [imgPath as string],
    imagePosition: 'bottom',
  })),

  // Men > Accessories > Belt
  ...[
    ['mbelt1', 'Classic Jet Black Leather Belt', 2490, '/assets/aistudio/Classic_Jet_Black_74a0b497.jpg', '#232325', 'Classic Jet Black'],
    ['mbelt2', 'Deep Emerald Forest Green Leather Belt', 2490, '/assets/aistudio/Deep_Emerald_Forest_Green_1ad4bc56.jpg', '#233529', 'Deep Emerald Forest Green'],
    ['mbelt3', 'Dusky Rose Mauve Leather Belt', 2490, '/assets/aistudio/Dusky_Rose_Mauve_0295afe4.jpg', '#7A5652', 'Dusky Rose Mauve'],
    ['mbelt4', 'Rich Espresso Brown Leather Belt', 2490, '/assets/aistudio/Rich_Espresso_Brown_ce0b52d7.jpg', '#432D25', 'Rich Espresso Brown'],
    ['mbelt5', 'Rich Royal Maroon Burgundy Leather Belt', 2490, '/assets/aistudio/Rich_Royal_Maroon_Burgundy_7cf67727.jpg', '#582B2B', 'Rich Royal Maroon Burgundy'],
    ['mbelt6', 'Warm Latte Taupe Beige Leather Belt', 2490, '/assets/aistudio/Warm_Latte_Taupe_Beige_23871028.jpg', '#8C684C', 'Warm Latte Taupe Beige'],
    ['mbelt7', 'Warm Terracotta Rust Leather Belt', 2490, '/assets/aistudio/Warm_Terracotta_Rust_63068e0d.jpg', '#8A452C', 'Warm Terracotta Rust'],
    ['mbelt8', 'Deep Royal Navy Indigo Leather Belt', 2490, '/assets/aistudio/Deep_Royal_Navy_Indigo_f487e923.jpg', '#222938', 'Deep Royal Navy Indigo'],
    ['mbelt9', 'Earthy Olive Khaki Green Leather Belt', 2490, '/assets/aistudio/Earthy_Olive_Khaki_Green_1a2aad69.jpg', '#464030', 'Earthy Olive Khaki Green'],
    ['mbelt10', 'Rich Cognac Caramel Tan Leather Belt', 2490, '/assets/aistudio/Rich_Cognac_Caramel_Tan_691cd98f.jpg', '#8A4F2B', 'Rich Cognac Caramel Tan'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-belt',
    categoryLabel: 'Belt',
    price: price as number,
    tags: [],
    sizes: ['S', 'M', 'L', 'XL'],
    blurb: 'Full-grain pebbled leather belt finished with tonal edge stitching, a structured leather keeper loop, and an antique brushed brass pin buckle.',
    details: [
      '100% full-grain pebbled cowhide leather',
      'Antique brushed brass single-prong buckle',
      'Tonal double-row edge stitching with matching keeper loop',
      'Wipe clean with a soft dry cloth',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 30,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Men > Accessories > Wallets
  ...[
    ['mwal1', 'Classic Jet Black Leather Wallet', 2790, '/assets/aistudio/Classic_Jet_Black_b94ae11b.jpg', '#232322', 'Classic Jet Black'],
    ['mwal2', 'Dark Espresso Brown Leather Wallet', 2790, '/assets/aistudio/Dark_Espresso_Brown_0c5ce77b.jpg', '#53301D', 'Dark Espresso Brown'],
    ['mwal3', 'Deep Burgundy Oxblood Leather Wallet', 2790, '/assets/aistudio/Deep_Burgundy_Oxblood_109f88f6.jpg', '#69271F', 'Deep Burgundy Oxblood'],
    ['mwal4', 'Deep Emerald Forest Green Leather Wallet', 2790, '/assets/aistudio/Deep_Emerald_Forest_Green_bc6fb4d7.jpg', '#284427', 'Deep Emerald Forest Green'],
    ['mwal5', 'Deep Plum Aubergine Leather Wallet', 2790, '/assets/aistudio/Deep_Plum_Aubergine_d721b280.jpg', '#5A2A2D', 'Deep Plum Aubergine'],
    ['mwal6', 'Earthy Olive Khaki Green Leather Wallet', 2790, '/assets/aistudio/Earthy_Olive_Khaki_Green_3a3541e5.jpg', '#595526', 'Earthy Olive Khaki Green'],
    ['mwal7', 'Earthy Terracotta Rust Leather Wallet', 2790, '/assets/aistudio/Earthy_Terracotta_Rust_eb9aa670.jpg', '#924D22', 'Earthy Terracotta Rust'],
    ['mwal8', 'Royal Navy Indigo Blue Leather Wallet', 2790, '/assets/aistudio/Royal_Navy_Indigo_Blue_3209457e.jpg', '#293242', 'Royal Navy Indigo Blue'],
    ['mwal9', 'Saffron Ochre Gold Leather Wallet', 2790, '/assets/aistudio/Saffron_Ochre_Gold_7630f9a7.jpg', '#A46621', 'Saffron Ochre Gold'],
    ['mwal10', 'Warm Cognac Tan Leather Wallet', 2790, '/assets/aistudio/Warm_Cognac_Tan_2183f498.jpg', '#9B5624', 'Warm Cognac Tan'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-wallets',
    categoryLabel: 'Wallets',
    price: price as number,
    tags: [],
    sizes: ['One Size'],
    blurb: 'Compact pebbled full-grain leather bifold wallet finished with contrast perimeter stitching and an antique brass snap-tab closure.',
    details: [
      '100% full-grain pebbled cowhide leather',
      'Snap-tab strap with antique brushed brass hardware',
      'Multiple card slots, bill compartment, and coin pocket',
      'Slim pocket-friendly bifold silhouette',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 30,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Men > Accessories > Sun Glasses
  ...[
    ['msg1', 'Deep Peacock Petrol Teal Hex Sunglasses', 3290, '/assets/aistudio/Deep_Peacock_Petrol_Teal_2f0892cd.jpg', '#1E444D', 'Deep Peacock Petrol Teal'],
    ['msg2', 'Deep Plum Aubergine Purple Hex Sunglasses', 3290, '/assets/aistudio/Deep_Plum_Aubergine_Purple_1b6c3350.jpg', '#3D2337', 'Deep Plum Aubergine Purple'],
    ['msg3', 'Deep Royal Navy Indigo Hex Sunglasses', 3290, '/assets/aistudio/Deep_Royal_Navy_Indigo_f5416386.jpg', '#1F2D49', 'Deep Royal Navy Indigo'],
    ['msg4', 'Dusky Rose Mauve Tint Hex Sunglasses', 3290, '/assets/aistudio/Dusky_Rose_Mauve_Tint_92985977.jpg', '#7A565D', 'Dusky Rose Mauve Tint'],
    ['msg5', 'Earthy Olive Khaki Green Hex Sunglasses', 3290, '/assets/aistudio/Earthy_Olive_Khaki_Green_8e03c439.jpg', '#41442B', 'Earthy Olive Khaki Green'],
    ['msg6', 'Rich Cognac Terracotta Brown Hex Sunglasses', 3290, '/assets/aistudio/Rich_Cognac_Terracotta_Brown_df189450.jpg', '#693E23', 'Rich Cognac Terracotta Brown'],
    ['msg7', 'Deep Emerald Forest Green Hex Sunglasses', 3290, '/assets/aistudio/Deep_Emerald_Forest_Green_67128d75.jpg', '#233F2A', 'Deep Emerald Forest Green'],
    ['msg8', 'Rich Royal Maroon Burgundy Hex Sunglasses', 3290, '/assets/aistudio/Rich_Royal_Maroon_Burgundy_47c41f0c.jpg', '#4F2124', 'Rich Royal Maroon Burgundy'],
    ['msg9', 'Warm Champagne Amber Gold Hex Sunglasses', 3290, '/assets/aistudio/Warm_Champagne_Amber_Gold_97fb4850.jpg', '#825629', 'Warm Champagne Amber Gold'],
    ['msg10', 'Classic Jet Black Hex Sunglasses', 3290, '/assets/aistudio/Classic_Jet_Black_56abd64c.jpg', '#1C1C1E', 'Classic Jet Black'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-sun-glasses',
    categoryLabel: 'Sun Glasses',
    price: price as number,
    tags: [],
    sizes: ['One Size'],
    blurb: 'Rimless geometric octagonal sunglasses crafted with slim metal bridge hardware, tinted UV400 lenses, and sculpted temple arms.',
    details: [
      'Rimless geometric octagonal lens profile',
      'UV400 protective tinted optical-grade lenses',
      'Slim metal bridge and temples with adjustable nose pads',
      'Includes protective hard case and microfiber cloth',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 25,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Men > Top Wears > Polo
  ...[
    ['mpolo1', 'Deep Emerald Green Ribbed Polo', 3490, '/assets/aistudio/01_deep_emerald_green_35ebed56.jpg', '#1E4D36', 'Deep Emerald Green'],
    ['mpolo2', 'Deep Navy Blue Ribbed Polo', 3490, '/assets/aistudio/02_deep_navy_blue_d3b87e02.jpg', '#2E3B4E', 'Deep Navy Blue'],
    ['mpolo3', 'Deep Burgundy Wine Ribbed Polo', 3490, '/assets/aistudio/03_deep_burgundy_wine_f970b8ec.jpg', '#5E1D27', 'Deep Burgundy Wine'],
    ['mpolo4', 'Charcoal Slate Grey Ribbed Polo', 3490, '/assets/aistudio/04_charcoal_slate_grey_50e2c0ee.jpg', '#4A4E52', 'Charcoal Slate Grey'],
    ['mpolo5', 'Terracotta Burnt Rust Ribbed Polo', 3490, '/assets/aistudio/05_terracotta_burnt_rust_c173a207.jpg', '#A65C3C', 'Terracotta Burnt Rust'],
    ['mpolo6', 'Olive Sage Green Ribbed Polo', 3490, '/assets/aistudio/06_olive_sage_green_5b2a1e8d.jpg', '#5B6544', 'Olive Sage Green'],
    ['mpolo7', 'Deep Teal Peacock Ribbed Polo', 3490, '/assets/aistudio/07_deep_teal_peacock_abb33aef.jpg', '#145960', 'Deep Teal Peacock'],
    ['mpolo8', 'Warm Mustard Ochre Ribbed Polo', 3490, '/assets/aistudio/08_warm_mustard_ochre_00ec04aa.jpg', '#AE7E32', 'Warm Mustard Ochre'],
    ['mpolo9', 'Dusty Rose Mauve Ribbed Polo', 3490, '/assets/aistudio/09_dusty_rose_mauve_3ddb6d8a.jpg', '#986666', 'Dusty Rose Mauve'],
    ['mpolo10', 'Deep Espresso Brown Ribbed Polo', 3490, '/assets/aistudio/10_deep_espresso_brown_45deb67c.jpg', '#483226', 'Deep Espresso Brown'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-polo',
    categoryLabel: 'Polo Shirts',
    price: price as number,
    tags: [],
    sizes: ['S', 'M', 'L', 'XL'],
    blurb: 'Fine-gauge vertical ribbed knit polo shirt styled with a contrast espresso collar and button placket finished with crisp twin-tipped trim.',
    details: [
      'Breathable fine-gauge cotton-knit vertical rib weave',
      'Contrast spread collar and two-button front placket',
      'Twin-tipped striped trim along collar and sleeve cuffs',
      'Machine wash cold gentle, dry flat',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 28,
    images: [imgPath as string],
  })),

  // Men > Accessories > Pocket Squares
  ...[
    ['mps1', 'Champagne Cream Silk Pocket Square', 1490, '/assets/aistudio/Champagne_Cream_bca6e1a1.jpg', '#D6C3A8', 'Champagne Cream'],
    ['mps2', 'Deep Maroon Burgundy Silk Pocket Square', 1490, '/assets/aistudio/Deep_Maroon_Burgundy_9a8c9fa4.jpg', '#6E2C30', 'Deep Maroon Burgundy'],
    ['mps3', 'Deep Olive Sage Green Silk Pocket Square', 1490, '/assets/aistudio/Deep_Olive_Sage_Green_3e8d8d8e.jpg', '#656746', 'Deep Olive Sage Green'],
    ['mps4', 'Deep Plum Aubergine Silk Pocket Square', 1490, '/assets/aistudio/Deep_Plum_Aubergine_e0159650.jpg', '#5E3647', 'Deep Plum Aubergine'],
    ['mps5', 'Dusty Rose Pink Silk Pocket Square', 1490, '/assets/aistudio/Dusty_Rose_Pink_ceea27ed.jpg', '#A87B7A', 'Dusty Rose Pink'],
    ['mps6', 'Earthy Terracotta Rust Silk Pocket Square', 1490, '/assets/aistudio/Earthy_Terracotta_Rust_5703f5a4.jpg', '#984F36', 'Earthy Terracotta Rust'],
    ['mps7', 'Emerald Peacock Green Silk Pocket Square', 1490, '/assets/aistudio/Emerald_Peacock_Green_8823cb11.jpg', '#1E5C45', 'Emerald Peacock Green'],
    ['mps8', 'Rich Antique Copper Silk Pocket Square', 1490, '/assets/aistudio/Rich_Antique_Copper_a14eeec4.jpg', '#A86D43', 'Rich Antique Copper'],
    ['mps9', 'Royal Indigo Blue Silk Pocket Square', 1490, '/assets/aistudio/Royal_Indigo_Blue_c99122be.jpg', '#2B3B63', 'Royal Indigo Blue'],
    ['mps10', 'Royal Saffron Gold Silk Pocket Square', 1490, '/assets/aistudio/Royal_Saffron_Gold_542b6e33.jpg', '#C4923D', 'Royal Saffron Gold'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-pocket-squares',
    categoryLabel: 'Pocket Squares',
    price: price as number,
    tags: [],
    sizes: ['One Size'],
    blurb: 'Lustrous silk-satin folded pocket square finished with crisp hand-rolled edges to elevate tailored suit and blazer lapels.',
    details: [
      'Pure silk-satin weave with a soft, refined sheen',
      'Hand-rolled mitered edges for structured folds',
      'Classic 33 × 33 cm square tailored for breast pockets',
      'Dry clean only',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 30,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Men > Footwear > Sneakers
  ...[
    ['msn1', 'Deep Midnight Navy Suede Sneakers', 5490, '/assets/aistudio/01_deep_midnight_navy_5bd30914.jpg', '#24314A', 'Deep Midnight Navy'],
    ['msn2', 'British Racing Green Suede Sneakers', 5490, '/assets/aistudio/02_british_racing_green_ff105b0a.jpg', '#1D4B34', 'British Racing Green'],
    ['msn3', 'Deep Oxblood Burgundy Suede Sneakers', 5490, '/assets/aistudio/03_deep_oxblood_burgundy_bb40fbe1.jpg', '#5C222A', 'Deep Oxblood Burgundy'],
    ['msn4', 'Matte Obsidian Black Suede Sneakers', 5490, '/assets/aistudio/04_matte_obsidian_black_fb25bea3.jpg', '#222427', 'Matte Obsidian Black'],
    ['msn5', 'Terracotta Burnt Rust Suede Sneakers', 5490, '/assets/aistudio/05_terracotta_burnt_rust_d268e19d.jpg', '#984B2A', 'Terracotta Burnt Rust'],
    ['msn6', 'Deep Espresso Brown Suede Sneakers', 5490, '/assets/aistudio/06_deep_espresso_brown_ebcba466.jpg', '#3F2A22', 'Deep Espresso Brown'],
    ['msn7', 'Charcoal Slate Grey Suede Sneakers', 5490, '/assets/aistudio/07_charcoal_slate_grey_c26e1be9.jpg', '#404A56', 'Charcoal Slate Grey'],
    ['msn8', 'Olive Sage Green Suede Sneakers', 5490, '/assets/aistudio/08_olive_sage_green_61189257.jpg', '#536143', 'Olive Sage Green'],
    ['msn9', 'Deep Teal Peacock Suede Sneakers', 5490, '/assets/aistudio/09_deep_teal_peacock_2df55717.jpg', '#145568', 'Deep Teal Peacock'],
    ['msn10', 'Warm Cognac Tan Suede Sneakers', 5490, '/assets/aistudio/10_warm_cognac_tan_6a82f4d4.jpg', '#8E5B37', 'Warm Cognac Tan'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-sneakers',
    categoryLabel: 'Sneakers',
    price: price as number,
    tags: [],
    sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    blurb: 'Low-top court sneakers crafted from supple full-grain leather and plush suede overlays with a perforated toe box, cream cupsole, and gum outsole.',
    details: [
      'Full-grain leather upper with tonal suede mudguard and heel trim',
      'Breathable perforated vamp and lightly padded ankle collar',
      'Cushioned insole on a stitched cream cupsole with gum rubber tread',
      'Spot clean with a soft brush and damp cloth',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 24,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Men > Bottom Wears > Shorts
  ...[
    ['msh1', 'Deep Navy Blue Waffle Shorts', 2190, '/assets/aistudio/01_deep_navy_blue_c7fea84e.jpg', '#2C354C', 'Deep Navy Blue'],
    ['msh2', 'Olive Sage Green Waffle Shorts', 2190, '/assets/aistudio/02_olive_sage_green_10b776aa.jpg', '#667054', 'Olive Sage Green'],
    ['msh3', 'Deep Burgundy Wine Waffle Shorts', 2190, '/assets/aistudio/03_deep_burgundy_wine_c9f75da6.jpg', '#6F282E', 'Deep Burgundy Wine'],
    ['msh4', 'Deep Espresso Brown Waffle Shorts', 2190, '/assets/aistudio/04_deep_espresso_brown_0df00903.jpg', '#4B332A', 'Deep Espresso Brown'],
    ['msh5', 'Charcoal Slate Grey Waffle Shorts', 2190, '/assets/aistudio/05_charcoal_slate_grey_d7b6c409.jpg', '#4F5357', 'Charcoal Slate Grey'],
    ['msh6', 'Deep Emerald Green Waffle Shorts', 2190, '/assets/aistudio/06_deep_emerald_green_6bae5429.jpg', '#26533D', 'Deep Emerald Green'],
    ['msh7', 'Terracotta Burnt Rust Waffle Shorts', 2190, '/assets/aistudio/07_terracotta_burnt_rust_b698093b.jpg', '#9F5740', 'Terracotta Burnt Rust'],
    ['msh8', 'Deep Teal Peacock Waffle Shorts', 2190, '/assets/aistudio/08_deep_teal_peacock_719e10fa.jpg', '#225F68', 'Deep Teal Peacock'],
    ['msh9', 'Warm Taupe Khaki Waffle Shorts', 2190, '/assets/aistudio/09_warm_taupe_khaki_ecd32201.jpg', '#A3927A', 'Warm Taupe Khaki'],
    ['msh10', 'Slate Steel Blue Waffle Shorts', 2190, '/assets/aistudio/10_slate_steel_blue_764daf15.jpg', '#546879', 'Slate Steel Blue'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-shorts',
    categoryLabel: 'Shorts',
    price: price as number,
    tags: [],
    sizes: ['S', 'M', 'L', 'XL'],
    blurb: 'Relaxed knee-length casual shorts crafted from breathable micro-waffle textured cotton knit with an elastic drawstring waist and deep slant pockets.',
    details: [
      'Breathable textured micro-waffle cotton-blend knit',
      'Elasticated waistband with tonal metal-tipped drawstring',
      'Two deep side slant pockets with clean hem finish',
      'Machine wash cold gentle, tumble dry low',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 30,
    images: [imgPath as string],
  })),

  // Men > Accessories > Ties
  ...[
    ['mtie1', 'Classic Jet Black Twill Silk Tie', 1890, '/assets/aistudio/Classic_Jet_Black_c084ab16.jpg', '#242120', 'Classic Jet Black'],
    ['mtie2', 'Deep Emerald Forest Green Twill Silk Tie', 1890, '/assets/aistudio/Deep_Emerald_Forest_Green_1b675c9d.jpg', '#1C3423', 'Deep Emerald Forest Green'],
    ['mtie3', 'Deep Maroon Burgundy Twill Silk Tie', 1890, '/assets/aistudio/Deep_Maroon_Burgundy_fd6d9c1c.jpg', '#481920', 'Deep Maroon Burgundy'],
    ['mtie4', 'Deep Plum Aubergine Purple Twill Silk Tie', 1890, '/assets/aistudio/Deep_Plum_Aubergine_Purple_fa8e0a6f.jpg', '#4A1A28', 'Deep Plum Aubergine Purple'],
    ['mtie5', 'Deep Royal Navy Indigo Twill Silk Tie', 1890, '/assets/aistudio/Deep_Royal_Navy_Indigo_023edf30.jpg', '#23243A', 'Deep Royal Navy Indigo'],
    ['mtie6', 'Earthy Olive Khaki Green Twill Silk Tie', 1890, '/assets/aistudio/Earthy_Olive_Khaki_Green_a62fd856.jpg', '#493F23', 'Earthy Olive Khaki Green'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-ties',
    categoryLabel: 'Ties',
    price: price as number,
    tags: [],
    sizes: ['One Size'],
    blurb: 'Refined matte diagonal-twill silk necktie woven with subtle surface texture to hold a crisp, structured knot and balanced drape.',
    details: [
      'Fine matte diagonal-twill silk weave',
      'Balanced 7.5 cm blade width with wool-blend interlining',
      'Hand-finished keeper loop and tipped lining',
      'Dry clean only',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 30,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Men > Footwear > Formals
  ...[
    ['mff1', 'Classic Glossy Black Cap-Toe Oxfords', 7490, '/assets/aistudio/01_classic_glossy_black_df9b3697.jpg', '#1E1F21', 'Classic Glossy Black'],
    ['mff2', 'Deep Oxblood Burgundy Cap-Toe Oxfords', 7490, '/assets/aistudio/02_deep_oxblood_burgundy_f38c6dc4.jpg', '#542022', 'Deep Oxblood Burgundy'],
    ['mff3', 'Warm Cognac Tan Cap-Toe Oxfords', 7490, '/assets/aistudio/03_warm_cognac_tan_c60d5e96.jpg', '#7C4828', 'Warm Cognac Tan'],
    ['mff4', 'Deep Midnight Navy Cap-Toe Oxfords', 7490, '/assets/aistudio/04_deep_midnight_navy_5ffe6baf.jpg', '#1F2D42', 'Deep Midnight Navy'],
    ['mff5', 'British Racing Green Cap-Toe Oxfords', 7490, '/assets/aistudio/05_british_racing_green_a7d9a753.jpg', '#23402C', 'British Racing Green'],
    ['mff6', 'Charcoal Slate Grey Cap-Toe Oxfords', 7490, '/assets/aistudio/06_charcoal_slate_grey_1613ba52.jpg', '#3D3C3A', 'Charcoal Slate Grey'],
    ['mff7', 'Warm Chestnut Mahogany Cap-Toe Oxfords', 7490, '/assets/aistudio/07_warm_chestnut_mahogany_53899603.jpg', '#5A3425', 'Warm Chestnut Mahogany'],
    ['mff8', 'Warm Honey Caramel Cap-Toe Oxfords', 7490, '/assets/aistudio/08_warm_honey_caramel_711382e6.jpg', '#8D582E', 'Warm Honey Caramel'],
    ['mff9', 'Deep Espresso Olive Cap-Toe Oxfords', 7490, '/assets/aistudio/09_deep_espresso_olive_19acf05a.jpg', '#404225', 'Deep Espresso Olive'],
    ['mff10', 'Deep Plum Aubergine Cap-Toe Oxfords', 7490, '/assets/aistudio/10_deep_plum_aubergine_7d2a86c9.jpg', '#4E292E', 'Deep Plum Aubergine'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-formals',
    categoryLabel: 'Formal Footwear',
    price: price as number,
    tags: [],
    sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    blurb: 'Hand-burnished full-grain leather cap-toe Oxford dress shoes with closed five-eyelet lacing, supple calfskin lining, and a sleek stacked heel.',
    details: [
      'Hand-burnished full-grain leather upper with stitched cap toe',
      'Closed five-eyelet Oxford lacing with waxed cotton laces',
      'Breathable leather lining and cushioned stacked leather sole',
      'Care with matching leather cream and horsehair brush',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 22,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // Men > Bottom Wears > Casual Trousers
  ...[
    ['mct1', 'Deep Navy Blue Side-Stripe Casual Trousers', 3490, '/assets/aistudio/01_deep_navy_blue_30788672.jpg', '#242B3D', 'Deep Navy Blue'],
    ['mct2', 'Olive Sage Green Side-Stripe Casual Trousers', 3490, '/assets/aistudio/02_olive_sage_green_e0ee22d3.jpg', '#44513B', 'Olive Sage Green'],
    ['mct3', 'Deep Burgundy Wine Side-Stripe Casual Trousers', 3490, '/assets/aistudio/03_deep_burgundy_wine_e8450d46.jpg', '#5C2228', 'Deep Burgundy Wine'],
    ['mct4', 'Deep Espresso Brown Side-Stripe Casual Trousers', 3490, '/assets/aistudio/04_deep_espresso_brown_dddc1ad9.jpg', '#3D2B24', 'Deep Espresso Brown'],
    ['mct5', 'Charcoal Slate Grey Side-Stripe Casual Trousers', 3490, '/assets/aistudio/05_charcoal_slate_grey_87495928.jpg', '#3E4347', 'Charcoal Slate Grey'],
    ['mct6', 'Deep Emerald Green Side-Stripe Casual Trousers', 3490, '/assets/aistudio/06_deep_emerald_green_37c0d621.jpg', '#1D4431', 'Deep Emerald Green'],
    ['mct7', 'Terracotta Burnt Rust Side-Stripe Casual Trousers', 3490, '/assets/aistudio/07_terracotta_burnt_rust_c429bbc4.jpg', '#8E4731', 'Terracotta Burnt Rust'],
    ['mct8', 'Deep Teal Peacock Side-Stripe Casual Trousers', 3490, '/assets/aistudio/08_deep_teal_peacock_f950f98f.jpg', '#154D54', 'Deep Teal Peacock'],
    ['mct9', 'Warm Taupe Khaki Side-Stripe Casual Trousers', 3490, '/assets/aistudio/09_warm_taupe_khaki_99445ebf.jpg', '#8A7662', 'Warm Taupe Khaki'],
    ['mct10', 'Slate Steel Blue Side-Stripe Casual Trousers', 3490, '/assets/aistudio/10_slate_steel_blue_92675c51.jpg', '#3E515E', 'Slate Steel Blue'],
  ].map(([id, name, price, imgPath, hex, colorName]): Product => ({
    id: id as string,
    slug: (name as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: name as string,
    category: 'men-casual-trousers',
    categoryLabel: 'Casual Trousers',
    price: price as number,
    tags: [],
    sizes: ['S', 'M', 'L', 'XL'],
    blurb: 'Relaxed wide-leg casual track trousers crafted from lightweight matte technical twill with contrast grey side panels, white piping, and a drawstring waist.',
    details: [
      'Lightweight matte water-repellent technical cotton-nylon blend',
      'Elasticated waistband with contrast white tipped drawstring',
      'Contrast slate-grey side stripe finished with crisp white piping',
      'Machine wash cold gentle, hang dry',
    ],
    colors: [{ name: colorName as string, hex: hex as string }],
    stock: 26,
    images: [imgPath as string],
    imagePosition: 'center',
  })),

  // All other categories: no product images (uncollapsed placeholder frames)
  buildTextItem('mt2', 'Linen Relaxed Shirt', 3290, 'men-top-wears', 'Men Top Wears', '#DDD9CE', 'Oatmeal'),
  buildTextItem('mt3', 'Merino Knit Polo', 3490, 'men-top-wears', 'Men Top Wears', '#3C2415', 'Espresso'),
  buildTextItem('mb2', 'Tailored Chino Trousers', 3690, 'men-bottom-wears', 'Men Bottom Wears', '#C6A989', 'Sand'),
  buildTextItem('mf1', 'Atelier Dress Footwear', 7490, 'footwear', 'Footwear', '#3C2415', 'Espresso', ['UK 7', 'UK 8', 'UK 9', 'UK 10'], 5990),
  buildTextItem('mf2', 'Suede Low-Top Sneakers', 5490, 'footwear', 'Footwear', '#DDD9CE', 'Stone', ['UK 7', 'UK 8', 'UK 9', 'UK 10']),
  buildTextItem('w1', 'Women Structured Blazer', 8990, 'women', 'Women', '#F1E6D0', 'Cream'),
  buildTextItem('w2', 'Women Three-Piece Suit', 13990, 'women', 'Women', '#3C2415', 'Espresso'),
  buildTextItem('a1', 'Golden Max Jewelry Set', 3990, 'accessories', 'Accessories', '#C6A989', 'Warm Gold', ['One Size']),
  buildTextItem('a2', 'Full-Grain Leather Belt', 2490, 'accessories', 'Accessories', '#3C2415', 'Espresso', ['S', 'M', 'L']),
  buildTextItem('a3', 'Acetate Sun Glasses', 3290, 'accessories', 'Accessories', '#292522', 'Tortoise', ['One Size']),
  buildTextItem('a4', 'Structured Leather Wallet', 2790, 'accessories', 'Accessories', '#6B4A32', 'Chestnut', ['One Size']),
];

const SHOWCASE_IDS: Record<'new' | 'bestseller' | 'sale', string[]> = {
  new: [
    'wblz2', 'mff3', 'wsuit1', 'msn1', 'whb1', 'mwb1', 'whe1',
    'msg1', 'wt1', 'mpolo1', 'wwal2', 'mct2', 'wsg1', 't5',
  ],
  bestseller: [
    'm2', 'whe2', 't1', 'wblz1', 'mff1', 'wtote1', 'mfs1',
    'wflat5', 'mbelt1', 'wj3', 'mwal3', 'ws1', 'mtie1', 'wb1',
  ],
  sale: [
    'm1', 'wsuit6', 'mff2', 'whe7', 'mcs1', 'wbelt7', 'mft1',
    'wsn1', 'mps1', 'wfs1', 'msh1', 'wb2', 'mj1', 'wv1',
  ],
};

// Apply curated cross-category tags and realistic ~20% markdown prices to existing real-photo products
for (const product of PRODUCTS) {
  product.tags = product.tags.filter((t) => t !== 'new' && t !== 'bestseller' && t !== 'sale');
  if (SHOWCASE_IDS.new.includes(product.id)) product.tags.push('new');
  if (SHOWCASE_IDS.bestseller.includes(product.id)) product.tags.push('bestseller');
  if (SHOWCASE_IDS.sale.includes(product.id)) {
    product.tags.push('sale');
    if (!product.salePrice) {
      product.salePrice = Math.round((product.price * 0.8) / 10) * 10 - 10;
    }
  }
}

export function getShowcaseProducts(tab: 'new' | 'bestseller' | 'sale', seed = 0): Product[] {
  const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
  const items = SHOWCASE_IDS[tab]
    .map((id) => byId.get(id))
    .filter((p): p is Product => Boolean(p && p.images.length > 0));

  // Deterministic Fisher-Yates shuffle driven by a per-visit seed so each visit feels fresh
  const result = items.slice();
  let s = (seed || 1) + tab.length * 997;
  for (let i = result.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export const REVIEWS: ReviewItem[] = [
  {
    name: 'Anna M.',
    rating: 5,
    text: 'Feels exactly as described and the quality is great.',
  },
  {
    name: 'Priya S.',
    rating: 5,
    text: 'I use it every day now. Worth every rupee.',
  },
  {
    name: 'Meera K.',
    rating: 4,
    text: 'Lovely product. Delivery took one extra day.',
  },
];

export const DEMO_ADDRESSES = [
  {
    id: 'a1',
    label: 'Home',
    isDefault: true,
    name: 'Anna Miller',
    line1: '245 Main Street',
    city: 'Chennai 600001',
    country: 'India',
    phone: '+91 98765 43210',
  },
  {
    id: 'a2',
    label: 'Work',
    isDefault: false,
    name: 'Anna Miller',
    line1: '85 Broad Street, Floor 12',
    city: 'Chennai 600004',
    country: 'India',
    phone: '+91 98765 43210',
  },
];

export const DEMO_ORDER = {
  id: 'ORD-10462',
  status: 'On the way',
  placed: 'Oct 20',
  shipped: 'Oct 21',
  outForDelivery: 'Expected Oct 22',
  delivered: 'Oct 22 - 24',
  tracking: '9400 1118 9822 3057 4210 82',
  items: [
    { id: 'm1', color: 'Cream', size: 'M', qty: 1 },
    { id: 't1', color: 'Chocolate Brown', size: 'L', qty: 1 },
    { id: 'a1', color: 'Warm Gold', size: 'One Size', qty: 1 },
  ],
};

export const MEGA_MENUS: MegaMenuGroup[] = [
  {
    id: 'men',
    label: 'Men',
    columns: {
      'Suits & Blazers': ['Suits', '3 Piece Suits', 'Blazers', 'Wedding Blazers', 'Waist Coats'],
      'Top Wears': ['Formal Shirts', 'Casual Shirts', 'Polo'],
      'Bottom Wears': ['Formal Trousers', 'Casual Trousers', 'Jeans', 'Shorts'],
      Footwear: ['Formals', 'Sneakers'],
      Accessories: ['Belt', 'Ties', 'Pocket Squares', 'Wallets', 'Sun Glasses'],
    },
    banners: [{ title: 'New Summer Collection', image: menBannerSummerImg, badge: 'Huge Sale', catId: 'men-summer' }],
    strip: [
      { title: 'Jackets up to -30%', image: menStripJacketsImg, catId: 'men-jackets' },
      { title: 'Shoes', image: '/assets/aistudio/03_warm_cognac_tan_c60d5e96.jpg', badge: 'New', catId: 'footwear' },
      { title: 'Classy Pullovers', image: menStripPulloversImg, catId: 'men-pullovers' },
    ],
  },
  {
    id: 'women',
    label: 'Women',
    columns: {
      'Suits & Blazers': ['Suits', '3 Piece Suits', 'Blazers', 'Trench Coats', 'Vests'],
      'Top Wears': ['Formal Shirts', 'Casual Shirts'],
      'Bottom Wears': ['Skirts', 'Jeans'],
      Footwear: ['Flats', 'Heels', 'Sneakers', 'Boots'],
      Accessories: ['Hand Bags', 'Sun Glasses', 'Belt', 'Totes', 'Wallets'],
    },
    banners: [
      { title: 'Blazer for Women', image: womenBannerBlazerImg, badge: 'Huge Sale', catId: 'women-blazers' },
      { title: '3 Piece Suit for Women', image: womenBannerSuitImg, badge: 'Golden Max', catId: 'women-3-piece-suits' },
    ],
  },
  {
    id: 'accessories',
    label: 'Accessories',
    columns: {
      Accessories: ['Belt', 'Sun Glasses', 'Wallets', 'Handbags', 'Totes', 'Ties', 'Pocket Squares', 'Shoes'],
      'Most popular tags': ['#coats', '#fashion', '#men', '#polo-shirts', '#women'],
    },
    banners: [
      { title: 'Jewelry Collection', image: '/images/menu/jewelry.jpg', badge: 'Golden Max', catId: 'accessories' },
      { title: 'Shoes for everyone in every size', image: '/images/menu/shoes.jpg', badge: 'New Arrival', catId: 'footwear' },
    ],
  },
];

export function filterProducts(query: {
  category?: string;
  tag?: string;
  search?: string;
  sort?: string;
}): Product[] {
  let list = PRODUCTS.slice();

  if (query.category) {
    const c = query.category.toLowerCase();
    if (c === 'sale' || c === 'men-jackets') {
      list = list.filter((p) => p.tags.includes('sale') || Boolean(p.salePrice));
    } else if (c === 'winter') {
      list = list.filter(
        (p) =>
          p.category === 'men-3-piece-suits' ||
          p.category === 'women-trench-coats' ||
          p.category === 'women-vests' ||
          p.id === 'm7' ||
          p.id === 'm10' ||
          p.id === 'm2'
      );
    } else if (c === 'men' || c === 'men-suits' || c === 'men-blazers' || c === 'men-summer') {
      list = list.filter((p) =>
        c === 'men'
          ? p.category === 'men-suits' ||
            p.category === 'men-3-piece-suits' ||
            p.category === 'men-waist-coats' ||
            p.category === 'men-wedding-blazers' ||
            p.category === 'men-formal-shirts' ||
            p.category === 'men-casual-shirts' ||
            p.category === 'men-formal-trousers' ||
            p.category === 'men-jeans' ||
            p.category === 'men-belt' ||
            p.category === 'men-wallets' ||
            p.category === 'men-sun-glasses' ||
            p.category === 'men-polo' ||
            p.category === 'men-pocket-squares' ||
            p.category === 'men-sneakers'
            || p.category === 'men-shorts'
            || p.category === 'men-ties'
            || p.category === 'men-formals'
            || p.category === 'men-casual-trousers'
          : p.category === 'men-suits'
      );
    } else if (c === 'men-3-piece-suits') {
      list = list.filter((p) => p.category === 'men-3-piece-suits');
    } else if (c === 'men-waist-coats' || c.includes('waist')) {
      list = list.filter((p) => p.category === 'men-waist-coats');
    } else if (c === 'men-wedding-blazers' || c.includes('wedding')) {
      list = list.filter((p) => p.category === 'men-wedding-blazers');
    } else if (c === 'men-formal-shirts') {
      list = list.filter((p) => p.category === 'men-formal-shirts');
    } else if (c === 'men-casual-shirts') {
      list = list.filter((p) => p.category === 'men-casual-shirts');
    } else if (c === 'men-formal-trousers') {
      list = list.filter((p) => p.category === 'men-formal-trousers');
    } else if (c === 'men-jeans') {
      list = list.filter((p) => p.category === 'men-jeans');
    } else if (c === 'men-belt') {
      list = list.filter((p) => p.category === 'men-belt');
    } else if (c === 'men-wallets') {
      list = list.filter((p) => p.category === 'men-wallets');
    } else if (c === 'men-sun-glasses') {
      list = list.filter((p) => p.category === 'men-sun-glasses');
    } else if (c === 'men-polo') {
      list = list.filter((p) => p.category === 'men-polo');
    } else if (c === 'men-pocket-squares') {
      list = list.filter((p) => p.category === 'men-pocket-squares');
    } else if (c === 'men-sneakers') {
      list = list.filter((p) => p.category === 'men-sneakers');
    } else if (c === 'men-shorts') {
      list = list.filter((p) => p.category === 'men-shorts');
    } else if (c === 'men-ties') {
      list = list.filter((p) => p.category === 'men-ties');
    } else if (c === 'men-formals') {
      list = list.filter((p) => p.category === 'men-formals');
    } else if (c === 'men-casual-trousers') {
      list = list.filter((p) => p.category === 'men-casual-trousers');
    } else if (c === 'women-jeans') {
      list = list.filter((p) => p.category === 'women-jeans');
    } else if (c === 'women-skirts' || c.includes('skirt')) {
      list = list.filter((p) => p.category === 'women-skirts');
    } else if (c === 'women-trench-coats' || c.includes('trench')) {
      list = list.filter((p) => p.category === 'women-trench-coats');
    } else if (c === 'women-vests' || c.includes('vest')) {
      list = list.filter((p) => p.category === 'women-vests');
    } else if (c === 'women-boots') {
      list = list.filter((p) => p.category === 'women-boots');
    } else if (c === 'women-casual-shirts') {
      list = list.filter((p) => p.category === 'women-casual-shirts');
    } else if (c === 'women-sun-glasses') {
      list = list.filter((p) => p.category === 'women-sun-glasses');
    } else if (c === 'women-sneakers') {
      list = list.filter((p) => p.category === 'women-sneakers');
    } else if (c === 'women-flats') {
      list = list.filter((p) => p.category === 'women-flats');
    } else if (c === 'women-heels') {
      list = list.filter((p) => p.category === 'women-heels');
    } else if (c === 'women-formal-shirts') {
      list = list.filter((p) => p.category === 'women-formal-shirts');
    } else if (c === 'women-hand-bags') {
      list = list.filter((p) => p.category === 'women-hand-bags');
    } else if (c === 'women-totes') {
      list = list.filter((p) => p.category === 'women-totes');
    } else if (c === 'women-blazers') {
      list = list.filter((p) => p.category === 'women-blazers');
    } else if (c === 'women-suits' || c === 'women-3-piece-suits') {
      list = list.filter((p) => p.category === 'women-suits');
    } else if (c === 'women-belt') {
      list = list.filter((p) => p.category === 'women-belt');
    } else if (c === 'women-wallets') {
      list = list.filter((p) => p.category === 'women-wallets');
    } else if (c === 'women') {
      list = list.filter(
        (p) =>
          p.category === 'women' ||
          p.category === 'women-jeans' ||
          p.category === 'women-skirts' ||
          p.category === 'women-trench-coats' ||
          p.category === 'women-vests' ||
          p.category === 'women-boots' ||
          p.category === 'women-casual-shirts' ||
          p.category === 'women-formal-shirts' ||
          p.category === 'women-sun-glasses' ||
          p.category === 'women-sneakers' ||
          p.category === 'women-flats' ||
          p.category === 'women-heels' ||
          p.category === 'women-hand-bags' ||
          p.category === 'women-totes' ||
          p.category === 'women-blazers' ||
          p.category === 'women-suits' ||
          p.category === 'women-belt' ||
          p.category === 'women-wallets'
      );
    } else if (c.startsWith('women')) {
      list = list.filter((p) => p.category === 'women');
    } else if (c === 'accessories-belt') {
      list = list.filter((p) => p.category === 'men-belt' || p.category === 'women-belt');
    } else if (c === 'accessories-sun-glasses') {
      list = list.filter((p) => p.category === 'men-sun-glasses' || p.category === 'women-sun-glasses');
    } else if (c === 'accessories-wallets') {
      list = list.filter((p) => p.category === 'men-wallets' || p.category === 'women-wallets');
    } else if (c === 'accessories-handbags') {
      list = list.filter((p) => p.category === 'women-hand-bags');
    } else if (c === 'accessories-totes') {
      list = list.filter((p) => p.category === 'women-totes');
    } else if (c === 'accessories-ties') {
      list = list.filter((p) => p.category === 'men-ties');
    } else if (c === 'accessories-pocket-squares') {
      list = list.filter((p) => p.category === 'men-pocket-squares');
    } else if (c === 'accessories-shoes' || c === 'footwear') {
      list = list.filter(
        (p) =>
          p.category === 'men-formals' ||
          p.category === 'men-sneakers' ||
          p.category === 'women-heels' ||
          p.category === 'women-flats' ||
          p.category === 'women-sneakers' ||
          p.category === 'women-boots'
      );
    } else if (c === 'accessories') {
      list = list.filter(
        (p) =>
          p.category === 'accessories' ||
          p.category === 'men-belt' ||
          p.category === 'women-belt' ||
          p.category === 'men-sun-glasses' ||
          p.category === 'women-sun-glasses' ||
          p.category === 'men-wallets' ||
          p.category === 'women-wallets' ||
          p.category === 'women-hand-bags' ||
          p.category === 'women-totes' ||
          p.category === 'men-ties' ||
          p.category === 'men-pocket-squares'
      );
    } else if (
      c.startsWith('accessories') ||
      c.includes('belt') ||
      c.includes('wallet') ||
      c.includes('tie') ||
      c.includes('glass') ||
      c.includes('bag') ||
      c.includes('tote') ||
      c.includes('pocket')
    ) {
      list = list.filter((p) => p.category === 'accessories');
    } else if (
      c === 'footwear' ||
      c === 'men-formals' ||
      c.includes('shoe') ||
      c.includes('sneaker') ||
      c.includes('flat') ||
      c.includes('heel') ||
      c.includes('boot')
    ) {
      list = list.filter((p) => p.category === 'footwear');
    } else if (c.includes('shirt') || c.includes('polo') || c.includes('pullover')) {
      list = list.filter((p) => p.category === 'men-top-wears');
    } else if (c.includes('trouser') || c.includes('jean') || c.includes('short')) {
      list = list.filter((p) => p.category === 'men-bottom-wears');
    } else {
      const exact = list.filter((p) => p.category === c || p.category.startsWith(c + '-'));
      list = exact.length > 0 ? exact : list.filter((p) => p.images.length === 0);
    }
  }

  if (query.tag) {
    list = list.filter((p) => p.tags.includes(query.tag as ProductTag));
  }

  if (query.search) {
    const term = query.search.toLowerCase().replace(/^#/, '');
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.categoryLabel.toLowerCase().includes(term) ||
        p.blurb.toLowerCase().includes(term) ||
        p.colors.some((col) => col.name.toLowerCase().includes(term))
    );
  }

  if (query.sort === 'price-asc') {
    list.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
  } else if (query.sort === 'price-desc') {
    list.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
  }

  return list;
}

export function getCategoryPreviewImages(categoryId: string, fallbackImage: string): { images: string[]; count: number } {
  const matches = filterProducts({ category: categoryId }).filter((p) => p.images.length > 0);
  const seen = new Set<string>([fallbackImage]);
  const pool: string[] = [fallbackImage];

  // Pick evenly spaced distinct real product photos from across the category
  const step = Math.max(1, Math.floor(matches.length / 8));
  for (let i = 0; i < matches.length && pool.length < 9; i += step) {
    const img = matches[i].images[0];
    if (img && !seen.has(img)) {
      seen.add(img);
      pool.push(img);
    }
  }
  if (pool.length < 9) {
    for (const p of matches) {
      const img = p.images[0];
      if (img && !seen.has(img)) {
        seen.add(img);
        pool.push(img);
        if (pool.length >= 9) break;
      }
    }
  }

  return { images: pool, count: matches.length };
}
