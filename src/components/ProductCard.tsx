import React from 'react';
import { Heart } from './Icons';
import { useStore } from '../context/StoreContext';
import { formatMoney } from '../data/catalog';
import type { Product } from '../types/store';
import { StoreImage } from './StoreImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { wishlist, toggleWishlist, recordRecent } = useStore();
  const isSaved = wishlist.includes(product.id);
  const isSale = Boolean(product.salePrice && product.salePrice > 0);
  const isNew = product.tags.includes('new');
  const imgPositionClass =
    product.imagePosition === 'bottom'
      ? 'object-bottom origin-bottom'
      : product.imagePosition === 'center'
        ? 'object-center'
        : 'object-top';

  const handleWish = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <a
      href={`#/product/${encodeURIComponent(product.slug)}`}
      onClick={() => recordRecent(product.slug)}
      className="group block text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none"
    >
      <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-[#DDD9CE] mb-3">
        <StoreImage
          src={product.images[0]}
          alt={product.name}
          className={`w-full h-full object-cover ${imgPositionClass} transition-transform duration-500 ease-out group-hover:scale-[1.04]`}
        />

        {(isSale || isNew) && (
          <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded bg-[#3C2415] text-[#F5F0E8] text-[10px] font-bold tracking-wider uppercase">
            {isSale ? 'Sale' : 'New'}
          </span>
        )}

        <button
          type="button"
          onClick={handleWish}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-2 right-2 z-10 w-9 h-9 rounded-full bg-[#F5F0E8]/90 backdrop-blur-xs flex items-center justify-center text-[#292522] hover:bg-[#F5F0E8] transition-colors cursor-pointer"
        >
          <Heart
            className="w-4 h-4 transition-colors"
            strokeWidth={1.7}
            fill={isSaved ? '#3C2415' : 'none'}
            stroke={isSaved ? '#3C2415' : 'currentColor'}
          />
        </button>
      </div>

      <div className="flex items-baseline justify-between gap-3 text-[13px]">
        <span className="font-medium text-[#292522] truncate">{product.name}</span>
        <span className="tabular-nums shrink-0 whitespace-nowrap">
          {isSale && product.salePrice ? (
            <>
              <span className="text-[#6E5643] line-through mr-1.5">{formatMoney(product.price)}</span>
              <span className="text-[#3C2415] font-semibold">{formatMoney(product.salePrice)}</span>
            </>
          ) : (
            <span className="text-[#292522] font-medium">{formatMoney(product.price)}</span>
          )}
        </span>
      </div>

      <div className="flex items-center gap-1.5 mt-1.5">
        {product.colors.map((c) => (
          <span
            key={c.name}
            title={c.name}
            className="w-3 h-3 rounded-full border border-[#C6A989]"
            style={{ backgroundColor: c.hex }}
          />
        ))}
        <span className="text-[11px] text-[#6E5643] ml-1 truncate">{product.categoryLabel}</span>
      </div>
    </a>
  );
}
