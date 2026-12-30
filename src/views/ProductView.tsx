import { useEffect, useRef, useState } from 'react';
import { Heart, Star } from '../components/Icons';
import { PRODUCTS, REVIEWS, STORE_CONFIG, formatMoney, getEffectivePrice } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { StoreImage } from '../components/StoreImage';

interface ProductViewProps {
  slug: string;
}

const SIZE_CHART = [
  ['S', '36', '28–30', '6'],
  ['M', '38', '30–32', '7'],
  ['L', '40', '32–34', '8'],
  ['XL', '42', '34–36', '9'],
];

export function ProductView({ slug }: ProductViewProps) {
  const product = PRODUCTS.find((p) => p.slug === slug);
  const { wishlist, toggleWishlist, addToCart, recordRecent } = useStore();

  const [colorIdx, setColorIdx] = useState(0);
  const [sizeIdx, setSizeIdx] = useState<number>(-1);
  const [sizeError, setSizeError] = useState('');
  const [showStickyBuy, setShowStickyBuy] = useState(false);
  const [lookSizes, setLookSizes] = useState<Record<string, string>>({});

  const addButtonRef = useRef<HTMLButtonElement>(null);
  const sizeGuideRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    setColorIdx(0);
    setSizeIdx(product && product.sizes.length === 1 ? 0 : -1);
    setSizeError('');
    if (product) {
      recordRecent(product.slug);
    }
  }, [slug, product, recordRecent]);

  useEffect(() => {
    const el = addButtonRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setShowStickyBuy(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-16 text-center space-y-4">
        <h1 className="text-2xl font-semibold text-[#292522]">We could not find that piece</h1>
        <p className="text-sm text-[#6E5643]">It may have been archived or moved to another collection.</p>
        <a
          href="#/collection"
          className="inline-flex px-6 py-3 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em]"
        >
          Back to shop
        </a>
      </div>
    );
  }

  const isSaved = wishlist.includes(product.id);
  const isSale = Boolean(product.salePrice && product.salePrice > 0);
  const selectedColor = product.colors[colorIdx]?.name || product.colors[0]?.name || 'Standard';
  const completeLookItems = PRODUCTS.filter((p) => p.category !== product.category).slice(0, 3);

  const handleAddToCart = () => {
    if (product.sizes.length > 0 && sizeIdx < 0) {
      setSizeError('Please select a size.');
      return;
    }
    setSizeError('');
    addToCart(product, selectedColor, product.sizes[sizeIdx] || '', 1);
  };

  const openSizeGuide = (e: React.MouseEvent) => {
    e.preventDefault();
    if (sizeGuideRef.current) {
      sizeGuideRef.current.open = true;
      sizeGuideRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 pb-20">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="py-3 text-xs text-[#6E5643] flex items-center gap-2">
        <a href="#/collection" className="hover:text-[#292522]">
          Shop
        </a>
        <span aria-hidden="true">/</span>
        <a href={`#/collection?cat=${encodeURIComponent(product.category)}`} className="hover:text-[#292522]">
          {product.categoryLabel}
        </a>
        <span aria-hidden="true">/</span>
        <span className="text-[#292522] font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-8 lg:gap-12 items-start pb-10">
        {/* Gallery */}
        <div className="space-y-3">
          {(product.images.length > 0 ? product.images : ['']).map((imgSrc, i) => (
            <div key={(imgSrc || 'empty') + i} className="aspect-[3/4] max-h-[760px] w-full rounded-2xl overflow-hidden bg-[#DDD9CE]">
              <StoreImage
                src={imgSrc}
                alt={`${product.name} view ${i + 1}`}
                loading={i === 0 ? 'eager' : 'lazy'}
                className={`w-full h-full object-cover ${
                  product.imagePosition === 'bottom'
                    ? 'object-bottom'
                    : product.imagePosition === 'center'
                      ? 'object-center'
                      : 'object-top'
                } mx-auto`}
              />
            </div>
          ))}
        </div>

        {/* Purchase Module */}
        <div className="lg:sticky lg:top-6 space-y-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.06em] text-[#6E5643] font-semibold mb-1">
              {product.categoryLabel}
            </p>
            <h1 className="text-2xl sm:text-[28px] font-semibold text-[#292522] leading-tight">{product.name}</h1>

            <div className="mt-2 text-lg tabular-nums">
              {isSale && product.salePrice ? (
                <>
                  <span className="text-[#6E5643] line-through mr-2">{formatMoney(product.price)}</span>
                  <span className="text-[#3C2415] font-semibold">{formatMoney(product.salePrice)}</span>
                </>
              ) : (
                <span className="font-semibold text-[#292522]">{formatMoney(product.price)}</span>
              )}
            </div>

            <div className="mt-2 flex items-center gap-1.5 text-xs text-[#6E5643]">
              <div className="flex text-[#3C2415]" aria-label="4.8 out of 5 stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <span className="tabular-nums">4.8 ({REVIEWS.length} reviews)</span>
            </div>
          </div>

          <p className="text-sm text-[#6E5643] leading-relaxed">{product.blurb}</p>

          {/* Colors */}
          <div>
            <span className="block text-xs uppercase tracking-[0.06em] font-semibold text-[#292522] mb-2">
              Color: <span className="font-normal text-[#6E5643]">{selectedColor}</span>
            </span>
            <div className="flex gap-2.5 flex-wrap">
              {product.colors.map((c, idx) => (
                <button
                  key={c.name}
                  type="button"
                  aria-label={c.name}
                  aria-pressed={idx === colorIdx}
                  onClick={() => setColorIdx(idx)}
                  className={`w-7 h-7 rounded-full border border-[#C6A989] cursor-pointer transition-shadow ${
                    idx === colorIdx ? 'ring-2 ring-[#292522] ring-offset-2 ring-offset-[#F5F0E8]' : ''
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          {/* Sizes */}
          {product.sizes.length > 0 && (
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-xs uppercase tracking-[0.06em] font-semibold text-[#292522]">Size</span>
                <a href="#size-guide" onClick={openSizeGuide} className="text-xs text-[#74764A] underline underline-offset-4">
                  Size guide
                </a>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s, idx) => {
                  const active = idx === sizeIdx;
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSizeIdx(idx);
                        setSizeError('');
                      }}
                      className={`min-w-[48px] px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'bg-[#DDD9CE] border-[#3C2415] text-[#292522] font-semibold'
                          : 'bg-[#F5F0E8] border-[#C6A989] text-[#292522] hover:border-[#3C2415]'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
              {sizeError && <p className="mt-1.5 text-xs font-medium text-[#3C2415]">{sizeError}</p>}
            </div>
          )}

          {/* Add to Bag + Save */}
          <div className="flex gap-2.5 pt-1">
            <button
              ref={addButtonRef}
              type="button"
              onClick={handleAddToCart}
              className="flex-1 py-3.5 px-6 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em] hover:opacity-90 transition-opacity cursor-pointer"
            >
              Add to bag
            </button>
            <button
              type="button"
              aria-pressed={isSaved}
              aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
              onClick={() => toggleWishlist(product.id)}
              className="w-12 rounded-[10px] border border-[#C6A989] bg-[#F5F0E8] flex items-center justify-center hover:border-[#3C2415] transition-colors cursor-pointer"
            >
              <Heart
                className="w-5 h-5"
                strokeWidth={1.7}
                fill={isSaved ? '#3C2415' : 'none'}
                stroke={isSaved ? '#3C2415' : 'currentColor'}
              />
            </button>
          </div>

          {/* Accordions */}
          <div className="divide-y divide-[#C6A989] border-y border-[#C6A989]">
            <details open className="group py-3.5">
              <summary className="flex items-center justify-between cursor-pointer list-none text-xs uppercase tracking-[0.06em] font-semibold">
                <span>Details and care</span>
                <span className="text-base font-normal group-open:hidden">+</span>
                <span className="text-base font-normal hidden group-open:inline">−</span>
              </summary>
              <ul className="mt-3 pl-4 list-disc space-y-1 text-sm text-[#6E5643]">
                {product.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </details>

            <details ref={sizeGuideRef} id="size-guide" className="group py-3.5">
              <summary className="flex items-center justify-between cursor-pointer list-none text-xs uppercase tracking-[0.06em] font-semibold">
                <span>Size guide</span>
                <span className="text-base font-normal group-open:hidden">+</span>
                <span className="text-base font-normal hidden group-open:inline">−</span>
              </summary>
              <div className="mt-3 text-sm text-[#6E5643]">
                <p>Pick the size that matches your usual tailored fit. If between sizes, choose the larger one.</p>
                <table className="w-full border-collapse mt-3 text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-[#C6A989] text-[#3C2415]">
                      <th className="py-2 text-left font-semibold">Size</th>
                      <th className="py-2 text-left font-semibold">Chest (in)</th>
                      <th className="py-2 text-left font-semibold">Waist (in)</th>
                      <th className="py-2 text-left font-semibold">Shoe (UK)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SIZE_CHART.map((row) => (
                      <tr key={row[0]} className="border-b border-[#C6A989]/50">
                        {row.map((cell) => (
                          <td key={cell} className="py-2 text-[#292522]">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>

            <details className="group py-3.5">
              <summary className="flex items-center justify-between cursor-pointer list-none text-xs uppercase tracking-[0.06em] font-semibold">
                <span>Shipping and returns</span>
                <span className="text-base font-normal group-open:hidden">+</span>
                <span className="text-base font-normal hidden group-open:inline">−</span>
              </summary>
              <p className="mt-3 text-sm text-[#6E5643]">
                Complimentary shipping on orders above {formatMoney(STORE_CONFIG.freeShippingAbove)}. Easy returns within 30 days of delivery.
              </p>
            </details>
          </div>

          {/* Complete the look */}
          <div className="pt-2">
            <h2 className="text-xs uppercase tracking-[0.06em] font-semibold text-[#292522] mb-3">Complete the look</h2>
            <div className="space-y-3">
              {completeLookItems.map((item) => {
                const chosenSize = lookSizes[item.id] ?? item.sizes[0] ?? '';
                return (
                  <div key={item.id} className="grid grid-cols-[72px_1fr] gap-3.5 items-start">
                    <a
                      href={`#/product/${encodeURIComponent(item.slug)}`}
                      className="aspect-[3/4] rounded-lg overflow-hidden bg-[#DDD9CE]"
                    >
                      <StoreImage src={item.images[0]} alt={item.name} />
                    </a>
                    <div>
                      <div className="flex justify-between gap-2 text-[13px] font-medium">
                        <a href={`#/product/${encodeURIComponent(item.slug)}`} className="hover:underline truncate">
                          {item.name}
                        </a>
                        <span className="tabular-nums shrink-0">{formatMoney(getEffectivePrice(item))}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        {item.sizes.length > 0 && (
                          <select
                            aria-label={`Size for ${item.name}`}
                            value={chosenSize}
                            onChange={(e) => setLookSizes((prev) => ({ ...prev, [item.id]: e.target.value }))}
                            className="border border-[#C6A989] bg-[#F5F0E8] rounded-md px-2 py-1 text-xs text-[#292522]"
                          >
                            {item.sizes.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        )}
                        <button
                          type="button"
                          onClick={() => addToCart(item, item.colors[0]?.name || 'Standard', chosenSize, 1)}
                          className="px-3.5 py-1.5 rounded-lg border border-[#292522] text-[11px] font-bold uppercase tracking-[0.06em] hover:bg-[#292522] hover:text-[#F5F0E8] transition-colors cursor-pointer"
                        >
                          Add to bag
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="pt-8 border-t border-[#C6A989]">
        <h2 className="text-xl font-semibold text-[#292522] mb-5">Verified reviews</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {REVIEWS.map((r) => (
            <div key={r.name} className="bg-[#F5F0E8] border border-[#C6A989] rounded-2xl p-5 space-y-2.5">
              <div className="flex text-[#3C2415]" aria-label={`${r.rating} out of 5 stars`}>
                {Array.from({ length: r.rating }).map((_, idx) => (
                  <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <p className="text-sm text-[#292522] leading-relaxed">{r.text}</p>
              <p className="text-xs text-[#6E5643]">
                {r.name} <span aria-hidden="true">·</span> Verified Buyer
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Sticky Add-to-Bag Bar */}
      <div
        className={`fixed left-0 right-0 bottom-0 z-30 bg-[#F5F0E8] border-t border-[#C6A989] transition-transform duration-300 ${
          showStickyBuy ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-3 flex items-center gap-4">
          <div className="min-w-0">
            <span className="font-semibold text-sm text-[#292522] truncate block">{product.name}</span>
            <span className="text-xs text-[#6E5643] tabular-nums">{formatMoney(getEffectivePrice(product))}</span>
          </div>

          <div className="hidden sm:flex gap-1.5">
            {product.sizes.map((s, idx) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSizeIdx(idx);
                  setSizeError('');
                }}
                className={`px-2.5 py-1 rounded-md border text-xs cursor-pointer tabular-nums ${
                  idx === sizeIdx ? 'bg-[#DDD9CE] border-[#3C2415] font-semibold' : 'border-[#C6A989]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            className="ml-auto px-6 py-2.5 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em] cursor-pointer whitespace-nowrap shrink-0"
          >
            Add to bag
          </button>
        </div>
      </div>
    </div>
  );
}
