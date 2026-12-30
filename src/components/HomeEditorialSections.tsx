import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Heart, Plus, Star } from './Icons';
import {
  PRODUCTS,
  REVIEWS,
  STORE_CONFIG,
  formatMoney,
  getEffectivePrice,
} from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';
import { StoreImage } from './StoreImage';
import type { Product } from '../types/store';

import menBannerSummerImg from '../assets/images/men_banner_summer_1798090182282.jpg';
import menStripJacketsImg from '../assets/images/men_strip_jackets_1798090184204.jpg';
import womenBannerBlazerImg from '../assets/images/women_banner_blazer_1798091280099.jpg';
import womenBannerSuitImg from '../assets/images/women_banner_suit_1798091282142.jpg';

interface OccasionConfig {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  heroImage: string;
  heroAlt: string;
  ctaHref: string;
  ctaLabel: string;
  productIds: string[];
  fallbackCategories: string[];
}

const OCCASIONS: OccasionConfig[] = [
  {
    id: 'boardroom',
    label: 'Boardroom',
    title: 'Sharp structure for long days',
    subtitle: 'Clean-shouldered blazers, crisp shirting, and leather staples built to hold their line from morning calls to dinner.',
    heroImage: '/images/men-3-piece-suits/3-piece-navy.jpg',
    heroAlt: 'Tailored navy three-piece suit for business',
    ctaHref: '#/collection?cat=men-suits',
    ctaLabel: 'Shop tailoring',
    productIds: ['t2', 'mff1', 'mwal3', 'wblz1'],
    fallbackCategories: ['men-3-piece-suits', 'men-suits', 'women-blazers'],
  },
  {
    id: 'wedding',
    label: 'Wedding Guest',
    title: 'Warm tones for every ceremony',
    subtitle: 'Rich espresso, burgundy, and forest green suiting balanced with occasion footwear and silk finishing touches.',
    heroImage: '/images/men-3-piece-suits/3-piece-burgundy.jpg',
    heroAlt: 'Burgundy three-piece suit styled for weddings',
    ctaHref: '#/collection?cat=men-3-piece-suits',
    ctaLabel: 'Shop 3-piece suits',
    productIds: ['t6', 'wsuit1', 'whe2', 'mtie1'],
    fallbackCategories: ['men-3-piece-suits', 'women-suits', 'women-heels'],
  },
  {
    id: 'evening',
    label: 'Black Tie',
    title: 'Quiet contrast after dark',
    subtitle: 'Midnight silhouettes, satin-lined lapels, and understated hardware designed for evening invitations.',
    heroImage: '/images/men-3-piece-suits/3-piece-black.jpg',
    heroAlt: 'Tailored black three-piece evening suit',
    ctaHref: '#/collection?cat=men-wedding-blazers',
    ctaLabel: 'Shop eveningwear',
    productIds: ['t4', 'm9', 'whe1', 'whb1'],
    fallbackCategories: ['men-3-piece-suits', 'men-suits', 'women-heels'],
  },
  {
    id: 'weekend',
    label: 'Off-Duty',
    title: 'Relaxed layers, same discipline',
    subtitle: 'Breathable cottons, clean sneakers, and everyday carry pieces that pair effortlessly with tailored trousers.',
    heroImage: '/images/hero-3.jpg',
    heroAlt: 'Relaxed city tailoring editorial',
    ctaHref: '#/collection?tag=new',
    ctaLabel: 'Shop new arrivals',
    productIds: ['m3', 'msn1', 'wtote1', 'msg1'],
    fallbackCategories: ['men-suits', 'men-sneakers', 'women-totes'],
  },
];

const SIGNATURE_GROUPS: { id: 'all' | 'men' | 'women' | 'accessories'; label: string; ids: string[]; href: string }[] = [
  {
    id: 'all',
    label: 'Featured',
    ids: ['t1', 'wsuit1', 'm2', 'wblz1', 'mff1', 'wtote1', 't5', 'whe2'],
    href: '#/collection',
  },
  {
    id: 'men',
    label: 'Men',
    ids: ['t2', 'm7', 'm8', 't6', 'mff3', 'msn1', 'mfs1', 'mbelt1'],
    href: '#/collection?cat=men',
  },
  {
    id: 'women',
    label: 'Women',
    ids: ['wsuit1', 'wblz1', 'wt1', 'ws1', 'whe1', 'wflat5', 'whb1', 'wtote1'],
    href: '#/collection?cat=women',
  },
  {
    id: 'accessories',
    label: 'Accessories',
    ids: ['whb1', 'wtote1', 'mbelt1', 'mwal3', 'msg1', 'wsg1', 'mtie1', 'mps1'],
    href: '#/collection?cat=accessories',
  },
];

const CRAFT_PILLARS = [
  {
    index: '01',
    title: 'Half-canvas structure',
    copy: 'A floating chest piece that adapts smoothly to your posture with every wear instead of feeling stiff.',
  },
  {
    index: '02',
    title: 'Fine-twist fabrics',
    copy: 'Breathable wool blends, crisp cotton poplins, and supple leather finishes chosen for year-round comfort.',
  },
  {
    index: '03',
    title: 'Measured finishing',
    copy: 'Balanced shoulder pitch, smooth satin linings, and reinforced seams built to outlast a single season.',
  },
];

const SERVICE_PROMISES = [
  {
    title: `Free shipping over ${formatMoney(STORE_CONFIG.freeShippingAbove)}`,
    detail: 'Dispatched carefully in garment-safe packaging across India.',
    href: '#/info/shipping',
    action: 'Shipping details',
  },
  {
    title: 'Easy 30-day returns',
    detail: 'Simple pickup and fast inspection refunds back to your method.',
    href: '#/return/ORD-10462',
    action: 'Return policy',
  },
  {
    title: 'Cash on delivery ready',
    detail: 'Order with confidence and settle at your doorstep with no hassle.',
    href: '#/collection',
    action: 'Start shopping',
  },
  {
    title: 'Tailored fit guidance',
    detail: 'Clear chest, waist, and footwear measurements before you order.',
    href: '#/info/size-guide',
    action: 'Open size guide',
  },
];

function getImgPositionClass(pos?: Product['imagePosition']): string {
  if (pos === 'bottom') return 'object-bottom';
  if (pos === 'center') return 'object-center';
  return 'object-top';
}

function resolveProductsByIds(ids: string[], fallbackCategories: string[] = [], limit = 3): Product[] {
  const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
  const picked: Product[] = [];
  const seen = new Set<string>();

  for (const id of ids) {
    const p = byId.get(id);
    if (p && p.images.length > 0 && !seen.has(p.id)) {
      picked.push(p);
      seen.add(p.id);
    }
    if (picked.length >= limit) return picked;
  }

  for (const cat of fallbackCategories) {
    const match = PRODUCTS.find((p) => p.category === cat && p.images.length > 0 && !seen.has(p.id));
    if (match) {
      picked.push(match);
      seen.add(match.id);
    }
    if (picked.length >= limit) return picked;
  }

  for (const p of PRODUCTS) {
    if (picked.length >= limit) break;
    if (p.images.length > 0 && !seen.has(p.id)) {
      picked.push(p);
      seen.add(p.id);
    }
  }

  return picked;
}

export function HomeEditorialSections() {
  const { addToCart, toggleWishlist, wishlist, recordRecent } = useStore();
  const [activeOccasionId, setActiveOccasionId] = useState<string>(OCCASIONS[0].id);
  const [signatureTab, setSignatureTab] = useState<'all' | 'men' | 'women' | 'accessories'>('all');

  const activeOccasion = useMemo(
    () => OCCASIONS.find((o) => o.id === activeOccasionId) || OCCASIONS[0],
    [activeOccasionId]
  );

  const occasionProducts = useMemo(
    () => resolveProductsByIds(activeOccasion.productIds, activeOccasion.fallbackCategories, 3),
    [activeOccasion]
  );

  const activeSignature = useMemo(
    () => SIGNATURE_GROUPS.find((g) => g.id === signatureTab) || SIGNATURE_GROUPS[0],
    [signatureTab]
  );

  const signatureProducts = useMemo(() => {
    const fallbacks =
      signatureTab === 'men'
        ? ['men-3-piece-suits', 'men-suits', 'men-formals']
        : signatureTab === 'women'
          ? ['women-suits', 'women-blazers', 'women-trench-coats']
          : signatureTab === 'accessories'
            ? ['women-hand-bags', 'men-belt', 'men-wallets']
            : ['men-3-piece-suits', 'women-suits', 'men-suits'];
    return resolveProductsByIds(activeSignature.ids, fallbacks, 8);
  }, [activeSignature, signatureTab]);

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    const color = product.colors[0]?.name || 'Standard';
    const size = product.sizes[0] || 'M';
    addToCart(product, color, size, 1);
  };

  return (
    <div className="space-y-16 sm:space-y-20 pt-10 pb-8">
      {/* 5. Men's & Women's Editorial Split + Curated Chapters */}
      <section aria-labelledby="heading-departments" className="space-y-6">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <p className="text-xs uppercase tracking-[0.12em] text-[#6E5643]">The Wardrobe</p>
            <h2
              id="heading-departments"
              className="mt-1 font-mark italic font-medium text-[26px] sm:text-[32px] leading-tight text-[#3C2415] text-balance"
            >
              Two distinct lines, one quiet standard
            </h2>
          </div>
          <a
            href="#/collection"
            className="text-xs font-bold uppercase tracking-[0.06em] text-[#292522] border-b-[1.5px] border-[#292522] pb-0.5 hover:text-[#74764A] hover:border-[#74764A] transition-colors whitespace-nowrap shrink-0"
          >
            Browse full catalog &rarr;
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          <a
            href="#/collection?cat=men"
            className="group relative flex flex-col justify-end min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] rounded-2xl overflow-hidden bg-[#DDD9CE] focus-visible:outline-none"
          >
            <StoreImage
              src={menBannerSummerImg}
              alt="Men's tailored summer suit collection"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(41,37,34,0.06) 0%, rgba(41,37,34,0.22) 48%, rgba(41,37,34,0.82) 100%)',
              }}
            />
            <div className="relative z-10 p-6 sm:p-8 text-[#F5F0E8] space-y-2.5 max-w-[42ch]">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#DDD9CE]">Menswear Edit</p>
              <h3 className="text-2xl sm:text-[28px] font-semibold leading-tight text-balance">
                Structured blazers &amp; three-piece tailoring
              </h3>
              <p className="text-sm text-[#F5F0E8]/90 leading-relaxed">
                Clean silhouettes in deep navy, charcoal, espresso, and seasonal linen tones.
              </p>
              <span className="pt-1.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] border-b border-[#F5F0E8]/80 pb-0.5 group-hover:border-[#C6A989] group-hover:text-[#DDD9CE] transition-colors">
                Shop Men
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </a>

          <a
            href="#/collection?cat=women"
            className="group relative flex flex-col justify-end min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] rounded-2xl overflow-hidden bg-[#DDD9CE] focus-visible:outline-none"
          >
            <StoreImage
              src={womenBannerSuitImg}
              alt="Women's tailored three-piece suit collection"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(41,37,34,0.06) 0%, rgba(41,37,34,0.22) 48%, rgba(41,37,34,0.82) 100%)',
              }}
            />
            <div className="relative z-10 p-6 sm:p-8 text-[#F5F0E8] space-y-2.5 max-w-[42ch]">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#DDD9CE]">Womenswear Edit</p>
              <h3 className="text-2xl sm:text-[28px] font-semibold leading-tight text-balance">
                Fluid suiting, blazers &amp; everyday polish
              </h3>
              <p className="text-sm text-[#F5F0E8]/90 leading-relaxed">
                Refined blazers, crisp skirts, structured totes, and effortless occasion wear.
              </p>
              <span className="pt-1.5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] border-b border-[#F5F0E8]/80 pb-0.5 group-hover:border-[#C6A989] group-hover:text-[#DDD9CE] transition-colors">
                Shop Women
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </a>
        </div>

        {/* Secondary 3-Chapter Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              kicker: 'Outerwear',
              title: 'Layered jackets & coats',
              href: '#/collection?cat=winter',
              image: menStripJacketsImg,
              alt: 'Tailored men jackets and outerwear',
            },
            {
              kicker: 'Tailoring',
              title: 'Women’s studio blazers',
              href: '#/collection?cat=women-blazers',
              image: womenBannerBlazerImg,
              alt: 'Tailored blazer for women',
            },
            {
              kicker: 'Finishing',
              title: 'Shoes & leather goods',
              href: '#/collection?cat=footwear',
              image: '/images/menu/shoes.jpg',
              alt: 'Formal leather shoes and accessories',
            },
          ].map((card) => (
            <a
              key={card.title}
              href={card.href}
              className="group flex flex-col gap-3 focus-visible:outline-none"
            >
              <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#DDD9CE]">
                <StoreImage
                  src={card.image}
                  alt={card.alt}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div className="flex items-baseline justify-between gap-3 border-b border-[#C6A989]/70 pb-3">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#6E5643]">{card.kicker}</p>
                  <h3 className="text-[15px] font-semibold text-[#292522] group-hover:text-[#74764A] transition-colors truncate">
                    {card.title}
                  </h3>
                </div>
                <ArrowUpRight className="w-4 h-4 shrink-0 text-[#6E5643] group-hover:text-[#3C2415] transition-colors" />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 6. Interactive Occasion Lookbook ("Dress the Occasion") */}
      <section aria-labelledby="heading-occasion" className="border-t border-[#C6A989]/70 pt-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-7">
          <div>
            <p className="text-xs uppercase tracking-[0.12em] text-[#6E5643]">Style Guide</p>
            <h2
              id="heading-occasion"
              className="mt-1 font-mark italic font-medium text-[26px] sm:text-[32px] leading-tight text-[#3C2415] text-balance"
            >
              Dress the occasion
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Choose an occasion"
            className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-[#DDD9CE]/70"
          >
            {OCCASIONS.map((occ) => {
              const selected = occ.id === activeOccasionId;
              return (
                <button
                  key={occ.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveOccasionId(occ.id)}
                  className={`px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#3C2415] text-[#F5F0E8]'
                      : 'text-[#3C2415] hover:bg-[#F5F0E8]/70'
                  }`}
                >
                  {occ.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_1fr] gap-6 lg:gap-8 items-stretch">
          <div className="relative min-h-[380px] sm:min-h-[460px] rounded-2xl overflow-hidden bg-[#DDD9CE]">
            <StoreImage
              key={activeOccasion.heroImage}
              src={activeOccasion.heroImage}
              alt={activeOccasion.heroAlt}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(41,37,34,0.04) 0%, rgba(41,37,34,0.18) 52%, rgba(41,37,34,0.82) 100%)',
              }}
            />
            <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-8 text-[#F5F0E8] space-y-2.5 max-w-[44ch]">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#DDD9CE]">{activeOccasion.label}</p>
              <h3 className="text-2xl sm:text-[28px] font-semibold leading-tight text-balance">
                {activeOccasion.title}
              </h3>
              <p className="text-sm text-[#F5F0E8]/90 leading-relaxed">{activeOccasion.subtitle}</p>
              <div className="pt-2">
                <a
                  href={activeOccasion.ctaHref}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-[10px] bg-[#F5F0E8] text-[#292522] text-xs font-bold uppercase tracking-[0.06em] hover:bg-[#DDD9CE] transition-colors whitespace-nowrap"
                >
                  {activeOccasion.ctaLabel}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between divide-y divide-[#C6A989]/70 border-y border-[#C6A989]/70">
            {occasionProducts.map((product) => {
              const effPrice = getEffectivePrice(product);
              const isSale = Boolean(product.salePrice && product.salePrice > 0 && product.salePrice < product.price);
              const saved = wishlist.includes(product.id);
              return (
                <div key={product.id} className="py-5 flex items-center gap-4 group">
                  <a
                    href={`#/product/${encodeURIComponent(product.slug)}`}
                    onClick={() => recordRecent(product.slug)}
                    className="w-24 sm:w-28 aspect-[3/4] shrink-0 rounded-xl overflow-hidden bg-[#DDD9CE]"
                  >
                    <StoreImage
                      src={product.images[0]}
                      alt={product.name}
                      loading="lazy"
                      className={`w-full h-full object-cover ${getImgPositionClass(product.imagePosition)} transition-transform duration-500 group-hover:scale-[1.04]`}
                    />
                  </a>

                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-[11px] uppercase tracking-[0.08em] text-[#6E5643] truncate">
                      {product.categoryLabel}
                    </p>
                    <a
                      href={`#/product/${encodeURIComponent(product.slug)}`}
                      onClick={() => recordRecent(product.slug)}
                      className="block text-[15px] sm:text-base font-semibold text-[#292522] hover:text-[#74764A] transition-colors truncate"
                    >
                      {product.name}
                    </a>
                    <div className="flex items-baseline gap-2 tabular-nums text-sm">
                      <span className="font-semibold text-[#292522]">{formatMoney(effPrice)}</span>
                      {isSale && (
                        <span className="text-xs text-[#6E5643] line-through">{formatMoney(product.price)}</span>
                      )}
                    </div>
                    <div className="pt-2 flex items-center gap-2.5 flex-wrap">
                      <button
                        type="button"
                        onClick={(e) => handleQuickAdd(e, product)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[8px] bg-[#3C2415] text-[#F5F0E8] text-[11px] font-bold uppercase tracking-[0.06em] hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add to bag
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-pressed={saved}
                        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                        className="w-9 h-9 rounded-[8px] border border-[#C6A989] flex items-center justify-center text-[#292522] hover:border-[#3C2415] transition-colors cursor-pointer"
                      >
                        <Heart
                          className="w-4 h-4"
                          strokeWidth={1.6}
                          fill={saved ? '#3C2415' : 'none'}
                          stroke={saved ? '#3C2415' : 'currentColor'}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Atelier & Craftsmanship Feature */}
      <section
        aria-labelledby="heading-craft"
        className="rounded-2xl overflow-hidden bg-[#292522] text-[#F5F0E8]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.05fr] items-stretch">
          <div className="p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-[0.14em] text-[#C6A989]">Inside the Atelier</p>
              <h2
                id="heading-craft"
                className="font-mark italic font-medium text-[28px] sm:text-[36px] leading-[1.15] text-[#F5F0E8] text-balance"
              >
                Cut with patience. Finished by hand.
              </h2>
              <p className="text-sm sm:text-[15px] text-[#DDD9CE] leading-relaxed max-w-[46ch]">
                Every Aren Vogue garment starts with balanced drape and breathable natural fibers, refined through
                clean shoulder construction so you feel composed from morning through late evening.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#F5F0E8]/15">
              {CRAFT_PILLARS.map((pillar) => (
                <div key={pillar.index} className="space-y-1.5">
                  <span className="font-mark italic text-lg text-[#C6A989] tabular-nums">{pillar.index}</span>
                  <h3 className="text-sm font-semibold text-[#F5F0E8]">{pillar.title}</h3>
                  <p className="text-xs leading-relaxed text-[#DDD9CE]/85">{pillar.copy}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#/info/about"
                className="inline-flex items-center gap-1.5 px-5 py-3 rounded-[10px] bg-[#F5F0E8] text-[#292522] text-xs font-bold uppercase tracking-[0.06em] hover:bg-[#DDD9CE] transition-colors whitespace-nowrap"
              >
                Read our story
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="#/info/size-guide"
                className="text-xs font-bold uppercase tracking-[0.06em] text-[#F5F0E8] border-b border-[#F5F0E8]/60 pb-0.5 hover:border-[#C6A989] hover:text-[#DDD9CE] transition-colors whitespace-nowrap"
              >
                Size &amp; fit guide &rarr;
              </a>
            </div>
          </div>

          <div className="relative min-h-[320px] lg:min-h-full bg-[#3C2415]">
            <StoreImage
              src="/images/hero-2.jpg"
              alt="Tailored leather and menswear craft details"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* 8. Signature Pieces 4-Column Product Grid */}
      <section aria-labelledby="heading-signature" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.12em] text-[#6E5643]">Curated Selection</p>
            <h2
              id="heading-signature"
              className="mt-1 font-mark italic font-medium text-[26px] sm:text-[32px] leading-tight text-[#3C2415] text-balance"
            >
              Signature pieces
            </h2>
          </div>

          <div className="flex items-center gap-5 flex-wrap">
            <div className="flex items-center gap-4" role="tablist" aria-label="Filter signature pieces">
              {SIGNATURE_GROUPS.map((group) => {
                const selected = group.id === signatureTab;
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setSignatureTab(group.id)}
                    className={`relative pb-1 text-xs uppercase tracking-[0.06em] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#74764A] after:origin-left after:transition-transform after:duration-200 ${
                      selected
                        ? 'text-[#292522] after:scale-x-100'
                        : 'text-[#6E5643] hover:text-[#74764A] after:scale-x-0'
                    }`}
                  >
                    {group.label}
                  </button>
                );
              })}
            </div>

            <a
              href={activeSignature.href}
              className="text-xs font-bold uppercase tracking-[0.06em] text-[#292522] border-b-[1.5px] border-[#292522] pb-0.5 hover:text-[#74764A] hover:border-[#74764A] transition-colors whitespace-nowrap shrink-0"
            >
              View all &rarr;
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-5 gap-y-8">
          {signatureProducts.map((product) => (
            <ProductCard key={`${signatureTab}-${product.id}`} product={product} />
          ))}
        </div>
      </section>

      {/* 9. Client Reviews & Care Promises */}
      <section aria-labelledby="heading-reviews" className="border-t border-[#C6A989]/70 pt-14 space-y-12">
        <div className="space-y-7">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-[#6E5643]">Customer Notes</p>
              <h2
                id="heading-reviews"
                className="mt-1 font-mark italic font-medium text-[26px] sm:text-[32px] leading-tight text-[#3C2415] text-balance"
              >
                Worn &amp; reviewed
              </h2>
            </div>
            <p className="text-xs text-[#6E5643]">
              Verified orders across India <span aria-hidden="true">·</span> {REVIEWS.length} featured notes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
            {REVIEWS.map((review) => (
              <figure
                key={review.name}
                className="pt-5 border-t border-[#C6A989] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-0.5 text-[#3C2415]" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-3.5 h-3.5"
                        strokeWidth={1.6}
                        fill={idx < review.rating ? '#3C2415' : 'none'}
                        stroke="#3C2415"
                      />
                    ))}
                  </div>
                  <blockquote className="text-[15px] leading-relaxed text-[#292522]">
                    &ldquo;{review.text}&rdquo;
                  </blockquote>
                </div>
                <figcaption className="text-xs text-[#6E5643]">
                  <span className="font-semibold text-[#292522]">{review.name}</span>
                  <span aria-hidden="true"> · </span>
                  <span>Verified customer</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="pt-10 border-t border-[#C6A989]/70 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {SERVICE_PROMISES.map((item) => (
            <div key={item.title} className="space-y-2 flex flex-col justify-between">
              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#292522]">{item.title}</h3>
                <p className="text-[13px] leading-relaxed text-[#6E5643]">{item.detail}</p>
              </div>
              <a
                href={item.href}
                className="pt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#74764A] hover:text-[#3C2415] transition-colors w-fit whitespace-nowrap"
              >
                {item.action}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
