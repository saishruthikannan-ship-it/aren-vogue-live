import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Heart, Pause, Play } from '../components/Icons';
import { CATEGORIES, HERO_SLIDES, PRODUCTS, STORE_CONFIG, formatMoney, getCategoryPreviewImages, getShowcaseProducts } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { StoreImage } from '../components/StoreImage';
import { HomeEditorialSections } from '../components/HomeEditorialSections';
import type { CategoryItem, Product } from '../types/store';

function getImgPositionClass(pos?: Product['imagePosition']): string {
  if (pos === 'bottom') return 'object-bottom origin-bottom';
  if (pos === 'center') return 'object-center';
  return 'object-top';
}

function RecentlyViewedShowcase({ products }: { products: Product[] }) {
  const { wishlist, toggleWishlist, recordRecent } = useStore();
  const [featured, ...secondary] = products;

  if (!featured) return null;

  const handleWish = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(id);
  };

  const featuredSaved = wishlist.includes(featured.id);
  const featuredIsSale = Boolean(featured.salePrice && featured.salePrice > 0);
  const missingSlots = Math.max(0, 2 - secondary.length);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-4 lg:gap-5 items-stretch">
      {/* 01 — Featured Most Recently Viewed Portrait Spotlight */}
      <a
        href={`#/product/${encodeURIComponent(featured.slug)}`}
        onClick={() => recordRecent(featured.slug)}
        className="group relative flex flex-col justify-end min-h-[370px] sm:min-h-[430px] lg:min-h-[468px] rounded-2xl overflow-hidden bg-[#DDD9CE] ring-1 ring-[#C6A989]/70 transition-all duration-500 hover:ring-[#74764A] hover:shadow-[0_22px_42px_-18px_rgba(60,36,21,0.38)] focus-visible:outline-none"
      >
        <StoreImage
          src={featured.images[0]}
          alt={featured.name}
          className={`absolute inset-0 w-full h-full object-cover ${getImgPositionClass(featured.imagePosition)} transition-transform duration-700 ease-out group-hover:scale-[1.045]`}
        />

        {/* Editorial scrim for crisp typography */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(41,37,34,0.22) 0%, rgba(41,37,34,0) 28%, rgba(41,37,34,0.12) 56%, rgba(41,37,34,0.8) 100%)',
          }}
        />

        {/* Top index whisper + Wishlist button */}
        <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2 text-[#F5F0E8] drop-shadow-xs">
            <span className="font-mark italic text-xl leading-none">01</span>
            <span className="text-[11px] uppercase tracking-[0.14em] font-semibold opacity-95">Last viewed</span>
          </div>
          <button
            type="button"
            onClick={(e) => handleWish(e, featured.id)}
            aria-pressed={featuredSaved}
            aria-label={featuredSaved ? `Remove ${featured.name} from wishlist` : `Save ${featured.name} to wishlist`}
            className="w-9 h-9 rounded-full bg-[#F5F0E8]/90 backdrop-blur-xs flex items-center justify-center text-[#292522] hover:bg-[#F5F0E8] transition-colors cursor-pointer"
          >
            <Heart
              className="w-4 h-4 transition-colors"
              strokeWidth={1.7}
              fill={featuredSaved ? '#3C2415' : 'none'}
              stroke={featuredSaved ? '#3C2415' : 'currentColor'}
            />
          </button>
        </div>

        {/* Bottom editorial caption */}
        <div className="relative z-10 p-5 sm:p-6 text-[#F5F0E8] space-y-2.5">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-[#F5F0E8]/85">
            <span>{featured.categoryLabel}</span>
            {featured.colors.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  {featured.colors.slice(0, 4).map((c) => (
                    <span
                      key={c.name}
                      title={c.name}
                      className="w-2.5 h-2.5 rounded-full border border-[#F5F0E8]/70"
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </span>
              </>
            )}
          </div>

          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <h3 className="text-lg sm:text-[22px] font-semibold leading-tight text-balance truncate sm:whitespace-normal">
                {featured.name}
              </h3>
              <div className="text-sm tabular-nums flex items-baseline gap-2">
                {featuredIsSale && featured.salePrice ? (
                  <>
                    <span className="line-through text-[#F5F0E8]/70">{formatMoney(featured.price)}</span>
                    <span className="font-semibold text-[#F5F0E8]">{formatMoney(featured.salePrice)}</span>
                  </>
                ) : (
                  <span className="font-medium text-[#F5F0E8]">{formatMoney(featured.price)}</span>
                )}
              </div>
            </div>

            <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-[0.08em] text-[#F5F0E8] border-b border-[#F5F0E8]/80 pb-0.5 transition-all duration-300 group-hover:gap-1.5 group-hover:border-[#F5F0E8]">
              View
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </a>

      {/* 02 & 03 — Stacked Horizontal Editorial Strip Cards */}
      <div className="flex flex-col gap-4 lg:gap-5">
        {secondary.map((product, i) => {
          const isSaved = wishlist.includes(product.id);
          const isSale = Boolean(product.salePrice && product.salePrice > 0);
          const num = `0${i + 2}`;

          return (
            <a
              key={product.id}
              href={`#/product/${encodeURIComponent(product.slug)}`}
              onClick={() => recordRecent(product.slug)}
              className="group flex-1 grid grid-cols-[112px_1fr] sm:grid-cols-[138px_1fr] gap-4 p-3 sm:p-3.5 rounded-2xl bg-[#EFE9DF]/75 border border-[#C6A989]/70 transition-all duration-300 hover:bg-[#EFE9DF] hover:border-[#74764A] hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_rgba(60,36,21,0.3)] focus-visible:outline-none"
            >
              <div className="relative aspect-[3/4] sm:aspect-auto sm:h-full rounded-xl overflow-hidden bg-[#DDD9CE]">
                <StoreImage
                  src={product.images[0]}
                  alt={product.name}
                  className={`w-full h-full object-cover ${getImgPositionClass(product.imagePosition)} transition-transform duration-500 ease-out group-hover:scale-[1.06]`}
                />
              </div>

              <div className="flex flex-col justify-between py-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="font-mark italic text-lg text-[#74764A] leading-none shrink-0">{num}</span>
                    <span className="text-[11px] uppercase tracking-[0.09em] text-[#6E5643] truncate">
                      {product.categoryLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleWish(e, product.id)}
                    aria-pressed={isSaved}
                    aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                    className="w-8 h-8 rounded-full bg-[#F5F0E8]/90 border border-[#C6A989]/50 flex items-center justify-center text-[#292522] hover:border-[#3C2415] transition-colors shrink-0 cursor-pointer"
                  >
                    <Heart
                      className="w-3.5 h-3.5"
                      strokeWidth={1.7}
                      fill={isSaved ? '#3C2415' : 'none'}
                      stroke={isSaved ? '#3C2415' : 'currentColor'}
                    />
                  </button>
                </div>

                <div className="space-y-2 my-2">
                  <h3 className="text-[15px] sm:text-base font-medium text-[#292522] leading-snug line-clamp-2 group-hover:text-[#3C2415] transition-colors">
                    {product.name}
                  </h3>
                  {product.colors.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      {product.colors.slice(0, 5).map((c) => (
                        <span
                          key={c.name}
                          title={c.name}
                          className="w-2.5 h-2.5 rounded-full border border-[#C6A989]"
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#C6A989]/45">
                  <span className="text-sm tabular-nums whitespace-nowrap">
                    {isSale && product.salePrice ? (
                      <>
                        <span className="text-[#6E5643] line-through mr-1.5 text-xs">{formatMoney(product.price)}</span>
                        <span className="text-[#3C2415] font-semibold">{formatMoney(product.salePrice)}</span>
                      </>
                    ) : (
                      <span className="text-[#292522] font-semibold">{formatMoney(product.price)}</span>
                    )}
                  </span>

                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#3C2415] group-hover:text-[#74764A] transition-colors">
                    Open
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            </a>
          );
        })}

        {missingSlots > 0 &&
          Array.from({ length: missingSlots }).map((_, idx) => (
            <a
              key={`slot-${idx}`}
              href="#/collection"
              className="group flex-1 min-h-[150px] flex flex-col items-center justify-center text-center gap-2 p-6 rounded-2xl border border-dashed border-[#C6A989] bg-[#EFE9DF]/35 hover:bg-[#EFE9DF]/70 hover:border-[#74764A] transition-all duration-300"
            >
              <span className="font-mark italic text-xl text-[#74764A]">0{secondary.length + idx + 2}</span>
              <span className="text-xs uppercase tracking-[0.1em] font-semibold text-[#292522]">
                Keep exploring
              </span>
              <span className="text-xs text-[#6E5643] max-w-[26ch]">
                Every piece you open appears right here in your recent trio.
              </span>
              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[#3C2415] border-b border-[#3C2415]/60 pb-0.5 group-hover:border-[#74764A] group-hover:text-[#74764A] transition-colors">
                Browse collection
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </a>
          ))}
      </div>
    </div>
  );
}

const SALE_RING_SLOTS = [
  'top-[2%] left-1/2 -translate-x-1/2 z-30',
  'top-[14%] right-[9%] z-20',
  'top-[40%] right-[1%] z-10',
  'bottom-[14%] right-[10%] z-20',
  'bottom-[2%] left-1/2 -translate-x-1/2 z-30',
  'bottom-[14%] left-[10%] z-20',
  'top-[40%] left-[1%] z-10',
  'top-[14%] left-[9%] z-20',
] as const;

function SaleOrbitalSlider({
  products,
  activeIdx,
  onChangeIdx,
}: {
  products: Product[];
  activeIdx: number;
  onChangeIdx: (next: number) => void;
}) {
  const { wishlist, toggleWishlist, recordRecent } = useStore();
  const dragStartX = useRef<number | null>(null);

  if (products.length === 0) return null;

  const safeIdx = ((activeIdx % products.length) + products.length) % products.length;
  const activeProduct = products[safeIdx];
  const ringProducts = products.slice(0, 8);
  const salePrice = activeProduct.salePrice && activeProduct.salePrice > 0 ? activeProduct.salePrice : null;
  const discountPct =
    salePrice && activeProduct.price > salePrice
      ? Math.round(((activeProduct.price - salePrice) / activeProduct.price) * 100)
      : null;

  const step = (dir: -1 | 1) => {
    onChangeIdx((safeIdx + dir + products.length) % products.length);
  };

  const handleWish = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(id);
  };

  return (
    <div
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Sale showcase"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          step(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          step(1);
        }
      }}
      onTouchStart={(e) => {
        dragStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (dragStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - dragStartX.current;
        if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
        dragStartX.current = null;
      }}
      className="relative rounded-2xl overflow-hidden bg-[#110F0D] border border-[#3C2415]/60 px-4 py-8 sm:px-8 sm:py-10 outline-none focus-visible:ring-2 focus-visible:ring-[#C6A989]"
    >
      {/* Ring Stage + Single Centered Horizontal Spotlight */}
      <div className="relative mx-auto w-full max-w-[780px] md:h-[520px] lg:h-[560px] flex items-center justify-center">
        {/* Static 8-card overlapping circular ring frame (no auto-movement) */}
        <div aria-hidden="false" className="hidden md:block absolute inset-0 pointer-events-none">
          {ringProducts.map((item, slotIdx) => {
            const isCurrent = slotIdx === safeIdx;
            const slotClass = SALE_RING_SLOTS[slotIdx];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeIdx(slotIdx)}
                aria-label={`View ${item.name}`}
                aria-pressed={isCurrent}
                className={`pointer-events-auto absolute w-[156px] lg:w-[178px] aspect-[5/4] rounded-[10px] overflow-hidden bg-[#292522] shadow-[0_14px_34px_rgba(0,0,0,0.65)] transition-all duration-300 cursor-pointer ${slotClass} ${
                  isCurrent
                    ? 'ring-2 ring-[#F5F0E8] opacity-95 scale-[1.03]'
                    : 'opacity-50 hover:opacity-90 ring-1 ring-[#F5F0E8]/15'
                }`}
              >
                <StoreImage
                  src={item.images[0]}
                  alt={item.name}
                  loading="lazy"
                  className={`w-full h-full object-cover ${getImgPositionClass(item.imagePosition)}`}
                />
              </button>
            );
          })}
        </div>

        {/* Center Single-Image Horizontal Slider + Flanking Left/Right Arrows */}
        <div className="relative z-40 flex items-center justify-center gap-3 sm:gap-5 w-full max-w-[420px]">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous sale item"
            className="shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#F5F0E8]/35 bg-[#1C1815]/90 backdrop-blur-xs text-[#F5F0E8] flex items-center justify-center hover:bg-[#F5F0E8] hover:text-[#292522] hover:border-[#F5F0E8] transition-colors cursor-pointer shadow-lg"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <div className="relative flex-1 max-w-[270px] sm:max-w-[290px] aspect-[4/5] rounded-2xl overflow-hidden bg-[#292522] ring-1 ring-[#F5F0E8]/30 shadow-[0_28px_64px_-12px_rgba(0,0,0,0.85)]">
            <div
              className="flex h-full transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${safeIdx * 100}%)` }}
            >
              {products.map((product) => {
                const isSaved = wishlist.includes(product.id);
                const pSale = product.salePrice && product.salePrice > 0 ? product.salePrice : null;
                const pPct =
                  pSale && product.price > pSale ? Math.round(((product.price - pSale) / product.price) * 100) : null;

                return (
                  <a
                    key={product.id}
                    href={`#/product/${encodeURIComponent(product.slug)}`}
                    onClick={() => recordRecent(product.slug)}
                    className="group relative w-full h-full shrink-0 block focus-visible:outline-none"
                  >
                    <StoreImage
                      src={product.images[0]}
                      alt={product.name}
                      className={`w-full h-full object-cover ${getImgPositionClass(product.imagePosition)} transition-transform duration-500 group-hover:scale-[1.03]`}
                    />

                    {pPct !== null && (
                      <span className="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded bg-[#3C2415] text-[#F5F0E8] text-[10px] font-bold tracking-wider uppercase tabular-nums shadow">
                        −{pPct}%
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => handleWish(e, product.id)}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                      className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-[#F5F0E8]/90 backdrop-blur-xs flex items-center justify-center text-[#292522] hover:bg-[#F5F0E8] transition-colors cursor-pointer"
                    >
                      <Heart
                        className="w-3.5 h-3.5"
                        strokeWidth={1.7}
                        fill={isSaved ? '#3C2415' : 'none'}
                        stroke={isSaved ? '#3C2415' : 'currentColor'}
                      />
                    </button>
                  </a>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next sale item"
            className="shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#F5F0E8]/35 bg-[#1C1815]/90 backdrop-blur-xs text-[#F5F0E8] flex items-center justify-center hover:bg-[#F5F0E8] hover:text-[#292522] hover:border-[#F5F0E8] transition-colors cursor-pointer shadow-lg"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* Active Item Editorial Footer */}
      <div className="mt-6 pt-5 border-t border-[#F5F0E8]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[#F5F0E8]">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.12em] text-[#C6A989]">
            <span className="font-mark italic text-sm text-[#F5F0E8] tabular-nums">
              {String(safeIdx + 1).padStart(2, '0')} / {String(products.length).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{activeProduct.categoryLabel}</span>
            {discountPct !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#F5F0E8] font-semibold tabular-nums">{discountPct}% off</span>
              </>
            )}
          </div>
          <h3 className="text-base sm:text-lg font-semibold leading-snug truncate">{activeProduct.name}</h3>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <span className="text-sm tabular-nums whitespace-nowrap">
            {salePrice ? (
              <>
                <span className="text-[#C6A989]/75 line-through mr-2">{formatMoney(activeProduct.price)}</span>
                <span className="text-[#F5F0E8] font-semibold">{formatMoney(salePrice)}</span>
              </>
            ) : (
              <span className="text-[#F5F0E8] font-semibold">{formatMoney(activeProduct.price)}</span>
            )}
          </span>
          <a
            href={`#/product/${encodeURIComponent(activeProduct.slug)}`}
            onClick={() => recordRecent(activeProduct.slug)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[10px] bg-[#F5F0E8] text-[#292522] text-xs font-bold uppercase tracking-[0.06em] hover:bg-[#DDD9CE] transition-colors"
          >
            View piece
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

const POSTER_THEMES = [
  { bg: '#2B5B63', word: '#7CC6BC', band: 'linear-gradient(180deg, rgba(24,62,68,0.88) 0%, rgba(24,62,68,0.36) 52%, rgba(24,62,68,0) 100%)' },
  { bg: '#A62121', word: '#F5E7DD', band: 'linear-gradient(180deg, rgba(166,33,33,0.9) 0%, rgba(166,33,33,0.35) 52%, rgba(166,33,33,0) 100%)' },
  { bg: '#134EB0', word: '#CFE4FF', band: 'linear-gradient(180deg, rgba(19,78,176,0.9) 0%, rgba(19,78,176,0.35) 52%, rgba(19,78,176,0) 100%)' },
  { bg: '#5A3A28', word: '#EBD7BE', band: 'linear-gradient(180deg, rgba(60,36,21,0.9) 0%, rgba(60,36,21,0.35) 52%, rgba(60,36,21,0) 100%)' },
  { bg: '#3E4A2E', word: '#DCE5C8', band: 'linear-gradient(180deg, rgba(48,58,34,0.9) 0%, rgba(48,58,34,0.35) 52%, rgba(48,58,34,0) 100%)' },
  { bg: '#5B2D48', word: '#F2D6E4', band: 'linear-gradient(180deg, rgba(91,45,72,0.9) 0%, rgba(91,45,72,0.35) 52%, rgba(91,45,72,0) 100%)' },
] as const;

function getPosterWord(product: Product): string {
  const cleaned = product.categoryLabel
    .replace(/^(Men's|Women's|Men|Women)\s+/i, '')
    .replace(/&/g, ' ')
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  const pick = words[words.length - 1] || 'NEW';
  return pick.toUpperCase().slice(0, 9);
}

const NEW_SLIDESHOW_MS = 3000;

function NewEditorialDeck({
  products,
  activeIdx,
  onChangeIdx,
}: {
  products: Product[];
  activeIdx: number;
  onChangeIdx: React.Dispatch<React.SetStateAction<number>>;
}) {
  const { wishlist, toggleWishlist, recordRecent } = useStore();
  const dragStartX = useRef<number | null>(null);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [manualPaused, setManualPaused] = useState(false);

  const count = products.length;
  const isAutoPaused = hoverPaused || manualPaused || count <= 1;

  useEffect(() => {
    if (isAutoPaused) return;
    const timer = window.setInterval(() => {
      onChangeIdx((prev) => (prev + 1) % count);
    }, NEW_SLIDESHOW_MS);
    return () => window.clearInterval(timer);
  }, [isAutoPaused, count, onChangeIdx]);

  if (count === 0) return null;

  const safeIdx = ((activeIdx % count) + count) % count;
  const prevIdx = (safeIdx - 1 + count) % count;
  const nextIdx = (safeIdx + 1) % count;

  const activeProduct = products[safeIdx];
  const prevProduct = products[prevIdx];
  const nextProduct = products[nextIdx];
  const activeSaved = wishlist.includes(activeProduct.id);

  const step = (dir: -1 | 1) => onChangeIdx((prev) => (((prev % count) + count) % count + dir + count) % count);

  const handleWish = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(id);
  };

  const renderPoster = (product: Product, role: 'prev' | 'active' | 'next', idx: number) => {
    const theme = POSTER_THEMES[idx % POSTER_THEMES.length];
    const word = getPosterWord(product);
    const isCenter = role === 'active';

    const positionClass = isCenter
      ? 'z-30 left-1/2 -translate-x-1/2 w-[235px] sm:w-[290px] lg:w-[320px] scale-100 opacity-100 shadow-[0_32px_70px_-14px_rgba(0,0,0,0.9)]'
      : role === 'prev'
        ? 'z-10 left-1/2 -translate-x-[108%] sm:-translate-x-[118%] lg:-translate-x-[126%] w-[185px] sm:w-[230px] lg:w-[255px] scale-[0.9] opacity-85 hover:opacity-100 shadow-[0_18px_40px_rgba(0,0,0,0.75)]'
        : 'z-10 left-1/2 translate-x-[8%] sm:translate-x-[18%] lg:translate-x-[26%] w-[185px] sm:w-[230px] lg:w-[255px] scale-[0.9] opacity-85 hover:opacity-100 shadow-[0_18px_40px_rgba(0,0,0,0.75)]';

    const inner = (
      <div
        className="relative w-full aspect-[3/4] rounded-[14px] overflow-hidden ring-1 ring-[#F5F0E8]/15"
        style={{ backgroundColor: theme.bg }}
      >
        <StoreImage
          src={product.images[0]}
          alt={product.name}
          loading={isCenter ? 'eager' : 'lazy'}
          className={`w-full h-full object-cover ${getImgPositionClass(product.imagePosition)} transition-transform duration-500 ease-out group-hover:scale-[1.04]`}
        />

        {/* Tinted top poster band behind bold display typography */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[44%] pointer-events-none"
          style={{ background: theme.band }}
        />

        {/* Oversized magazine-cover headline across the top */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-1.5 sm:top-2 px-1.5 text-center pointer-events-none select-none overflow-hidden"
        >
          <span
            className="block font-black uppercase tracking-[-0.04em] leading-[0.86] whitespace-nowrap"
            style={{
              color: theme.word,
              fontSize: isCenter ? 'clamp(36px, 5.4vw, 66px)' : 'clamp(28px, 3.8vw, 48px)',
              textShadow: '0 4px 20px rgba(0,0,0,0.28)',
            }}
          >
            {word}
          </span>
        </div>

        {/* Subtle bottom edge gradient */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
          style={{ background: 'linear-gradient(0deg, rgba(11,10,9,0.5) 0%, rgba(11,10,9,0) 100%)' }}
        />

        {isCenter && (
          <button
            type="button"
            onClick={(e) => handleWish(e, product.id)}
            aria-pressed={activeSaved}
            aria-label={activeSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className="absolute bottom-3 right-3 z-20 w-9 h-9 rounded-full bg-[#F5F0E8]/90 backdrop-blur-xs flex items-center justify-center text-[#292522] hover:bg-[#F5F0E8] transition-colors cursor-pointer"
          >
            <Heart
              className="w-4 h-4"
              strokeWidth={1.7}
              fill={activeSaved ? '#3C2415' : 'none'}
              stroke={activeSaved ? '#3C2415' : 'currentColor'}
            />
          </button>
        )}
      </div>
    );

    if (isCenter) {
      return (
        <a
          key={`${role}-${product.id}`}
          href={`#/product/${encodeURIComponent(product.slug)}`}
          onClick={() => recordRecent(product.slug)}
          className={`group absolute transition-all duration-500 ease-out focus-visible:outline-none ${positionClass}`}
        >
          {inner}
        </a>
      );
    }

    return (
      <button
        key={`${role}-${product.id}`}
        type="button"
        onClick={() => onChangeIdx(idx)}
        aria-label={`View ${product.name}`}
        className={`group absolute transition-all duration-500 ease-out cursor-pointer focus-visible:outline-none ${positionClass}`}
      >
        {inner}
      </button>
    );
  };

  return (
    <div
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="New arrivals poster deck"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          step(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          step(1);
        }
      }}
      onTouchStart={(e) => {
        setHoverPaused(true);
        dragStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (dragStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - dragStartX.current;
        if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
        dragStartX.current = null;
        setHoverPaused(false);
      }}
      className="relative rounded-2xl overflow-hidden bg-[#0B0A09] border border-[#3C2415]/60 px-4 py-8 sm:px-8 sm:py-10 outline-none focus-visible:ring-2 focus-visible:ring-[#C6A989]"
    >
      {/* 3-Card Overlapping Magazine-Cover Deck + Side Arrows */}
      <div className="relative mx-auto w-full max-w-[920px] h-[340px] sm:h-[420px] lg:h-[460px] flex items-center justify-center">
        {count > 1 && renderPoster(prevProduct, 'prev', prevIdx)}
        {renderPoster(activeProduct, 'active', safeIdx)}
        {count > 2 && renderPoster(nextProduct, 'next', nextIdx)}

        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous new arrival"
          className="absolute left-0 sm:left-2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#F5F0E8]/30 bg-[#1C1815]/85 backdrop-blur-xs text-[#F5F0E8] flex items-center justify-center hover:bg-[#F5F0E8] hover:text-[#292522] hover:border-[#F5F0E8] transition-colors cursor-pointer shadow-lg"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next new arrival"
          className="absolute right-0 sm:right-2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-[#F5F0E8]/30 bg-[#1C1815]/85 backdrop-blur-xs text-[#F5F0E8] flex items-center justify-center hover:bg-[#F5F0E8] hover:text-[#292522] hover:border-[#F5F0E8] transition-colors cursor-pointer shadow-lg"
        >
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>

      {/* Minimal Slide Indicator Dots */}
      <div className="mt-5 flex items-center justify-center gap-1.5">
        {products.map((p, idx) => {
          const active = idx === safeIdx;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onChangeIdx(idx)}
              aria-label={`Go to slide ${idx + 1}: ${p.name}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                active ? 'w-6 bg-[#F5F0E8]' : 'w-1.5 bg-[#F5F0E8]/30 hover:bg-[#F5F0E8]/60'
              }`}
            />
          );
        })}
      </div>

      {/* Active New Arrival Footer */}
      <div className="mt-4 pt-5 border-t border-[#F5F0E8]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[#F5F0E8]">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2.5 text-[11px] uppercase tracking-[0.12em] text-[#C6A989]">
            <span className="font-mark italic text-sm text-[#F5F0E8] tabular-nums">
              {String(safeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{activeProduct.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#F5F0E8] font-semibold">New arrival</span>
          </div>
          <h3 className="text-base sm:text-lg font-semibold leading-snug truncate">{activeProduct.name}</h3>
        </div>

        <div className="flex items-center gap-3.5 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => setManualPaused((prev) => !prev)}
            aria-label={manualPaused ? 'Play slideshow' : 'Pause slideshow'}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] border border-[#F5F0E8]/30 text-[#F5F0E8] text-[11px] font-semibold uppercase tracking-[0.06em] hover:border-[#F5F0E8] transition-colors cursor-pointer"
          >
            {manualPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            <span>{manualPaused ? 'Play' : 'Pause'}</span>
          </button>
          <span className="text-sm tabular-nums whitespace-nowrap font-semibold text-[#F5F0E8]">
            {formatMoney(activeProduct.price)}
          </span>
          <a
            href={`#/product/${encodeURIComponent(activeProduct.slug)}`}
            onClick={() => recordRecent(activeProduct.slug)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[10px] bg-[#F5F0E8] text-[#292522] text-xs font-bold uppercase tracking-[0.06em] hover:bg-[#DDD9CE] transition-colors"
          >
            View piece
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}

function CategoryMedallion({ cat, index }: { cat: CategoryItem; index: number }) {
  const { images, count } = useMemo(() => getCategoryPreviewImages(cat.id, cat.image), [cat.id, cat.image]);
  const [imgIdx, setImgIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isHovered || images.length <= 1) return;
    let intervalId: number | undefined;
    const startDelay = window.setTimeout(() => {
      setImgIdx((prev) => (prev + 1) % images.length);
      intervalId = window.setInterval(() => {
        setImgIdx((prev) => (prev + 1) % images.length);
      }, 3600 + index * 320);
    }, 1800 + index * 650);

    return () => {
      window.clearTimeout(startDelay);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, [images.length, index, isHovered]);

  const staggerClass = index % 2 === 1 ? 'lg:mt-6' : 'lg:mt-0';
  const currentImg = images[imgIdx] || cat.image;
  const isHeroWinter = imgIdx === 0 && cat.id === 'winter';

  return (
    <a
      href={`#/collection?cat=${encodeURIComponent(cat.id)}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group shrink-0 w-[124px] sm:w-[162px] text-center flex flex-col items-center transition-transform duration-500 ease-out hover:-translate-y-2.5 focus-visible:outline-none ${staggerClass}`}
    >
      <div className="relative w-[116px] h-[116px] sm:w-[154px] sm:h-[154px] mb-4">
        {/* Decorative warm offset shadow disc */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-[#C6A989]/25 translate-y-2 scale-[0.94] blur-md transition-all duration-500 group-hover:bg-[#74764A]/30 group-hover:translate-y-4 group-hover:scale-100"
        />
        {/* Outer tactile medallion ring + clipped circular frame */}
        <div className="relative w-full h-full rounded-full p-[4px] bg-[#F5F0E8] ring-1 ring-[#C6A989]/70 shadow-[0_12px_26px_-14px_rgba(60,36,21,0.32)] transition-all duration-500 ease-out group-hover:scale-[1.07] group-hover:ring-2 group-hover:ring-[#74764A] group-hover:shadow-[0_22px_38px_-14px_rgba(60,36,21,0.42)]">
          <div className="relative w-full h-full rounded-full overflow-hidden bg-[#DDD9CE]">
            {images.map((src, i) => {
              const active = src === currentImg;
              const zoomClass =
                i === 0
                  ? isHeroWinter || (i === 0 && cat.id === 'winter')
                    ? 'scale-[1.18] group-hover:scale-[1.25]'
                    : 'scale-[1.03] group-hover:scale-[1.11]'
                  : 'scale-[1.02] group-hover:scale-[1.1]';
              return (
                <StoreImage
                  key={src}
                  src={src}
                  alt={active ? cat.label : ''}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ease-out ${zoomClass} ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      <span className="text-sm sm:text-[15.5px] font-medium text-[#292522] leading-snug group-hover:text-[#74764A] transition-colors">
        {cat.label}
      </span>
      <span className="mt-0.5 text-[11px] uppercase tracking-[0.08em] text-[#6E5643]/85 group-hover:text-[#3C2415] transition-colors">
        {count} {count === 1 ? 'style' : 'styles'}
      </span>
      <span
        aria-hidden="true"
        className="mt-1.5 block h-[1.5px] w-0 bg-[#74764A] transition-all duration-300 group-hover:w-8"
      />
    </a>
  );
}

export function HomeView() {
  const { recent, wishlist } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [personalTab, setPersonalTab] = useState<'recent' | 'wish'>('recent');
  const [showcaseTab, setShowcaseTab] = useState<'new' | 'bestseller' | 'sale'>('new');
  const [newIdx, setNewIdx] = useState(0);
  const [saleIdx, setSaleIdx] = useState(0);

  const railPersonalRef = useRef<HTMLDivElement>(null);
  const railShowcaseRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, STORE_CONFIG.heroSeconds * 1000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const scrollRail = (ref: React.RefObject<HTMLDivElement | null>, dir: -1 | 1) => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: ref.current.clientWidth * 0.8 * dir, behavior: 'smooth' });
  };

  const [showcaseSeed] = useState(() => Math.floor(Math.random() * 1_000_000) + 1);

  const personalProducts =
    personalTab === 'recent'
      ? recent
          .slice(0, 3)
          .map((slug) => PRODUCTS.find((p) => p.slug === slug))
          .filter((p): p is NonNullable<typeof p> => Boolean(p))
      : wishlist.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const showcaseProducts = useMemo(
    () => getShowcaseProducts(showcaseTab, showcaseSeed),
    [showcaseTab, showcaseSeed]
  );
  const shopAllLabel =
    showcaseTab === 'new' ? 'Shop all new' : showcaseTab === 'bestseller' ? 'Shop all bestsellers' : 'Shop all sale';

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12">
      {/* 1. Hero Slider */}
      <section
        aria-roledescription="carousel"
        aria-label="Featured"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(dx) > 40) {
            setSlideIdx((prev) => (prev + (dx < 0 ? 1 : -1) + HERO_SLIDES.length) % HERO_SLIDES.length);
          }
          touchStartX.current = null;
        }}
        className="relative rounded-2xl overflow-hidden min-h-[290px] sm:min-h-[380px] lg:min-h-[440px] bg-[#DDD9CE]"
      >
        {HERO_SLIDES.map((slide, idx) => {
          const isOn = idx === slideIdx;
          return (
            <div
              key={slide.title}
              aria-hidden={!isOn}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isOn ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
              }`}
            >
              <StoreImage
                src={slide.image}
                alt={slide.title}
                loading={idx === 0 ? 'eager' : 'lazy'}
                className="w-full h-full object-cover object-center"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: 'linear-gradient(90deg, rgba(60,36,21,0.48), rgba(60,36,21,0) 60%)',
                }}
              />
              <div className="absolute left-5 sm:left-11 bottom-6 sm:bottom-11 z-10 max-w-[380px] text-[#F5F0E8] space-y-2.5">
                <p className="text-[13px] opacity-90">{slide.eyebrow}</p>
                <h1 className="text-[22px] sm:text-[30px] font-semibold uppercase leading-[1.2] tracking-normal text-balance">
                  {slide.title}
                </h1>
                <div className="pt-0.5">
                  <a
                    href={slide.link}
                    className="inline-flex items-center justify-center px-6 py-3 rounded-[10px] bg-[#DDD9CE] text-[#292522] text-xs font-bold uppercase tracking-[0.06em] hover:opacity-90 transition-opacity"
                  >
                    {slide.button}
                  </a>
                </div>
              </div>
            </div>
          );
        })}

        <button
          type="button"
          aria-label="Previous slide"
          onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          className="hidden sm:grid place-items-center absolute left-1 top-1/2 -translate-y-1/2 z-20 w-10 h-14 text-white/80 hover:text-white cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
          className="hidden sm:grid place-items-center absolute right-1 top-1/2 -translate-y-1/2 z-20 w-10 h-14 text-white/80 hover:text-white cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.title}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setSlideIdx(idx)}
              className={`w-2 h-2 rounded-full transition-colors cursor-pointer ${
                idx === slideIdx ? 'bg-white' : 'bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. Recently Viewed / Wishlist */}
      <section className="py-7">
        <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
          <div className="flex gap-5" role="tablist">
            {(
              [
                ['recent', 'Recently viewed'],
                ['wish', 'Wishlist'],
              ] as const
            ).map(([key, label]) => {
              const selected = personalTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setPersonalTab(key)}
                  className={`relative pb-1 text-xs uppercase tracking-[0.06em] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#74764A] after:origin-left after:transition-transform after:duration-200 ${
                    selected
                      ? 'text-[#292522] after:scale-x-100'
                      : 'text-[#6E5643] hover:text-[#74764A] after:scale-x-0'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3.5">
            {personalTab === 'recent' ? (
              <a
                href="#/collection"
                className="text-xs font-bold uppercase tracking-[0.06em] text-[#292522] border-b-[1.5px] border-[#292522] pb-0.5 hover:text-[#74764A] hover:border-[#74764A] transition-colors"
              >
                Explore all &rarr;
              </a>
            ) : (
              <>
                <a
                  href="#/account/wishlist"
                  className="text-xs font-bold uppercase tracking-[0.06em] text-[#292522] border-b-[1.5px] border-[#292522] pb-0.5 hover:text-[#74764A] hover:border-[#74764A] transition-colors"
                >
                  View all &rarr;
                </a>
                <div className="flex gap-2">
                  <button
                    type="button"
                    aria-label="Previous"
                    onClick={() => scrollRail(railPersonalRef, -1)}
                    className="w-[34px] h-[34px] rounded-full border border-[#C6A989] bg-[#F5F0E8] flex items-center justify-center hover:border-[#3C2415] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next"
                    onClick={() => scrollRail(railPersonalRef, 1)}
                    className="w-[34px] h-[34px] rounded-full border border-[#C6A989] bg-[#F5F0E8] flex items-center justify-center hover:border-[#3C2415] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {personalProducts.length > 0 ? (
          personalTab === 'recent' ? (
            <RecentlyViewedShowcase products={personalProducts} />
          ) : (
            <div
              ref={railPersonalRef}
              className="grid grid-flow-col auto-cols-[calc((100%-16px)/1.4)] sm:auto-cols-[calc((100%-28px)/2.4)] lg:auto-cols-[calc((100%-42px)/4)] gap-3.5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-1"
            >
              {personalProducts.map((product) => (
                <div key={product.id} className="snap-start">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="py-9 px-3 text-center flex flex-col items-center gap-2.5">
            <Heart className="w-10 h-10 text-[#C6A989]" strokeWidth={1.5} />
            <strong className="text-xs uppercase tracking-[0.06em] font-semibold text-[#292522]">
              {personalTab === 'wish'
                ? "You haven't added any favorites yet."
                : 'Products you look at will show up here.'}
            </strong>
            {personalTab === 'wish' && (
              <p className="text-[13px] text-[#6E5643] max-w-[36ch]">
                Start exploring our collection and save the pieces you love.
              </p>
            )}
            <a
              href="#/collection"
              className="mt-1 px-6 py-3.5 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em] hover:opacity-90 transition-opacity"
            >
              Start shopping
            </a>
          </div>
        )}
      </section>

      {/* 3. Shop by category */}
      <section className="py-10">
        <div className="text-center mb-9">
          <h2 className="font-mark italic font-medium text-[22px] sm:text-[26px] text-[#3C2415]">
            Shop by category
          </h2>
          <p className="mt-1 text-xs uppercase tracking-[0.12em] text-[#6E5643]">
            Hover to pause &amp; explore each edit
          </p>
        </div>
        <div className="flex gap-5 sm:gap-7 overflow-x-auto no-scrollbar pt-4 pb-6 px-2 lg:overflow-visible lg:justify-center lg:items-start">
          {CATEGORIES.map((cat, idx) => (
            <CategoryMedallion key={cat.id} cat={cat} index={idx} />
          ))}
        </div>
      </section>

      {/* 4. New / Bestsellers / Sale */}
      <section className="py-7">
        <div className="flex items-center justify-between gap-4 mb-4 flex-wrap">
          <div className="flex gap-5" role="tablist">
            {(
              [
                ['new', 'New'],
                ['bestseller', 'Bestsellers'],
                ['sale', 'Sale'],
              ] as const
            ).map(([key, label]) => {
              const selected = showcaseTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setShowcaseTab(key)}
                  className={`relative pb-1 text-xs uppercase tracking-[0.06em] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#74764A] after:origin-left after:transition-transform after:duration-200 ${
                    selected
                      ? 'text-[#292522] after:scale-x-100'
                      : 'text-[#6E5643] hover:text-[#74764A] after:scale-x-0'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3.5">
            <a
              href={`#/collection?tag=${showcaseTab}`}
              className="text-xs font-bold uppercase tracking-[0.06em] text-[#292522] border-b-[1.5px] border-[#292522] pb-0.5 hover:text-[#74764A] hover:border-[#74764A] transition-colors"
            >
              {shopAllLabel} &rarr;
            </a>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Previous"
                onClick={() =>
                  showcaseTab === 'new'
                    ? setNewIdx((prev) => (prev - 1 + showcaseProducts.length) % showcaseProducts.length)
                    : showcaseTab === 'sale'
                      ? setSaleIdx((prev) => (prev - 1 + showcaseProducts.length) % showcaseProducts.length)
                      : scrollRail(railShowcaseRef, -1)
                }
                className="w-[34px] h-[34px] rounded-full border border-[#C6A989] bg-[#F5F0E8] flex items-center justify-center hover:border-[#3C2415] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label="Next"
                onClick={() =>
                  showcaseTab === 'new'
                    ? setNewIdx((prev) => (prev + 1) % showcaseProducts.length)
                    : showcaseTab === 'sale'
                      ? setSaleIdx((prev) => (prev + 1) % showcaseProducts.length)
                      : scrollRail(railShowcaseRef, 1)
                }
                className="w-[34px] h-[34px] rounded-full border border-[#C6A989] bg-[#F5F0E8] flex items-center justify-center hover:border-[#3C2415] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {showcaseTab === 'new' ? (
          <NewEditorialDeck products={showcaseProducts} activeIdx={newIdx} onChangeIdx={setNewIdx} />
        ) : showcaseTab === 'sale' ? (
          <SaleOrbitalSlider products={showcaseProducts} activeIdx={saleIdx} onChangeIdx={setSaleIdx} />
        ) : (
          <div
            ref={railShowcaseRef}
            className="grid grid-flow-col auto-cols-[calc((100%-16px)/1.4)] sm:auto-cols-[calc((100%-28px)/2.4)] lg:auto-cols-[calc((100%-42px)/4)] gap-3.5 overflow-x-auto no-scrollbar scroll-smooth snap-x snap-mandatory pb-1"
          >
            {showcaseProducts.map((product) => (
              <div key={product.id} className="snap-start">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </section>

      <HomeEditorialSections />
    </div>
  );
}
