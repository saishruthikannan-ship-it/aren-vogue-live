import { CATEGORIES, filterProducts } from '../data/catalog';
import { ProductCard } from '../components/ProductCard';

interface CollectionViewProps {
  query: Record<string, string>;
}

const FRIENDLY_TITLES: Record<string, string> = {
  men: 'Menswear',
  women: 'Womenswear',
  '3piece': 'Three-Piece Suits',
  'men-suits': 'Blazers & Suits',
  'men-blazers': 'Men Blazers',
  'men-3-piece-suits': '3-Piece Suits',
  'men-waist-coats': 'Waist Coats',
  'men-wedding-blazers': 'Wedding Blazers',
  'men-formal-shirts': 'Formal Shirts',
  'men-casual-shirts': 'Casual Shirts',
  'men-formal-trousers': 'Formal Trousers',
  'men-jeans': 'Jeans',
  'men-belt': 'Belts',
  'men-wallets': 'Wallets',
  'men-sun-glasses': 'Sun Glasses',
  'men-polo': 'Polo Shirts',
  'men-pocket-squares': 'Pocket Squares',
  'men-sneakers': 'Sneakers',
  'men-shorts': 'Shorts',
  'men-ties': 'Ties',
  'men-formals': 'Formal Footwear',
  'men-casual-trousers': 'Casual Trousers',
  'women-jeans': 'Women Jeans',
  'women-skirts': 'Women Skirts',
  'women-trench-coats': 'Trench Coats',
  'women-vests': 'Women Vests',
  'women-boots': 'Women Boots',
  'women-casual-shirts': 'Women Casual Shirts',
  'women-sun-glasses': 'Women Sun Glasses',
  'women-sneakers': 'Women Sneakers',
  'women-flats': 'Women Flats',
  'women-heels': 'Women Heels',
  'women-formal-shirts': 'Women Formal Shirts',
  'women-hand-bags': 'Women Hand Bags',
  'women-totes': 'Women Totes',
  'women-blazers': 'Women Blazers',
  'women-suits': 'Women Suits',
  'women-3-piece-suits': 'Women 3-Piece Suits',
  'women-belt': 'Women Belts',
  'women-wallets': 'Women Wallets',
  winter: 'Winter Collection',
  footwear: 'Footwear',
  accessories: 'Accessories',
  'accessories-belt': 'Belt',
  'accessories-sun-glasses': 'Sun Glasses',
  'accessories-wallets': 'Wallets',
  'accessories-shoes': 'Shoes',
  'accessories-handbags': 'Handbags',
  'accessories-totes': 'Totes',
  'accessories-ties': 'Ties',
  'accessories-pocket-squares': 'Pocket Squares',
  sale: 'Seasonal Sale',
};

const MEN_FILTER_CHIPS = [
  { id: 'men-suits', label: 'Blazers & Suits' },
  { id: 'men-3-piece-suits', label: '3-Piece Suits' },
  { id: 'men-waist-coats', label: 'Waist Coats' },
  { id: 'men-wedding-blazers', label: 'Wedding Blazers' },
  { id: 'men-formal-shirts', label: 'Formal Shirts' },
  { id: 'men-casual-shirts', label: 'Casual Shirts' },
  { id: 'men-formal-trousers', label: 'Formal Trousers' },
  { id: 'men-jeans', label: 'Jeans' },
  { id: 'men-belt', label: 'Belt' },
  { id: 'men-wallets', label: 'Wallets' },
  { id: 'men-sun-glasses', label: 'Sun Glasses' },
  { id: 'men-polo', label: 'Polo Shirts' },
  { id: 'men-pocket-squares', label: 'Pocket Squares' },
  { id: 'men-sneakers', label: 'Sneakers' },
  { id: 'men-shorts', label: 'Shorts' },
  { id: 'men-ties', label: 'Ties' },
  { id: 'men-formals', label: 'Formals' },
  { id: 'men-casual-trousers', label: 'Casual Trousers' },
];

const WOMEN_FILTER_CHIPS = [
  { id: 'women-trench-coats', label: 'Trench Coats' },
  { id: 'women-vests', label: 'Vests' },
  { id: 'women-skirts', label: 'Skirts' },
  { id: 'women-jeans', label: 'Jeans' },
  { id: 'women-boots', label: 'Boots' },
  { id: 'women-casual-shirts', label: 'Casual Shirts' },
  { id: 'women-sun-glasses', label: 'Sun Glasses' },
  { id: 'women-sneakers', label: 'Sneakers' },
  { id: 'women-flats', label: 'Flats' },
  { id: 'women-heels', label: 'Heels' },
  { id: 'women-formal-shirts', label: 'Formal Shirts' },
  { id: 'women-hand-bags', label: 'Hand Bags' },
  { id: 'women-totes', label: 'Totes' },
  { id: 'women-blazers', label: 'Blazers' },
  { id: 'women-suits', label: 'Suits' },
  { id: 'women-belt', label: 'Belt' },
  { id: 'women-wallets', label: 'Wallets' },
];

const ACCESSORIES_FILTER_CHIPS = [
  { id: 'accessories-belt', label: 'Belt' },
  { id: 'accessories-sun-glasses', label: 'Sun Glasses' },
  { id: 'accessories-wallets', label: 'Wallets' },
  { id: 'accessories-handbags', label: 'Handbags' },
  { id: 'accessories-totes', label: 'Totes' },
  { id: 'accessories-ties', label: 'Ties' },
  { id: 'accessories-pocket-squares', label: 'Pocket Squares' },
  { id: 'accessories-shoes', label: 'Shoes' },
];

const GENERAL_FILTER_CHIPS = [
  { id: 'men', label: 'Men' },
  { id: 'women', label: 'Women' },
  ...CATEGORIES,
];

export function CollectionView({ query }: CollectionViewProps) {
  const activeCat = query.cat || '';
  const activeTag = query.tag || '';
  const activeSearch = query.search || '';
  const activeSort = query.sort || '';

  const isMenScope = activeCat === 'men' || activeCat.startsWith('men-') || activeCat === '3piece';
  const isWomenScope = activeCat === 'women' || activeCat.startsWith('women-');
  const isAccessoriesScope = activeCat === 'accessories' || activeCat.startsWith('accessories-');

  const activeChips = isMenScope
    ? MEN_FILTER_CHIPS
    : isWomenScope
      ? WOMEN_FILTER_CHIPS
      : isAccessoriesScope
        ? ACCESSORIES_FILTER_CHIPS
        : GENERAL_FILTER_CHIPS;
  const allCatId = isMenScope ? 'men' : isWomenScope ? 'women' : isAccessoriesScope ? 'accessories' : '';
  const isAllActive = activeCat === allCatId;

  const products = filterProducts({
    category: activeCat,
    tag: activeTag,
    search: activeSearch,
    sort: activeSort,
  });

  const menProducts = products.filter((p) => p.category.startsWith('men') && p.images.length > 0);
  const womenProducts = products.filter((p) => p.category.startsWith('women') && p.images.length > 0);
  const shouldSplit = !isMenScope && !isWomenScope && menProducts.length > 0 && womenProducts.length > 0;
  const displayedCount = shouldSplit ? menProducts.length + womenProducts.length : products.length;

  const catObj = activeChips.find((c) => c.id === activeCat);
  let title = 'Shop all';
  if (activeSearch) title = `Results for "${activeSearch}"`;
  else if (activeCat && FRIENDLY_TITLES[activeCat]) title = FRIENDLY_TITLES[activeCat];
  else if (catObj) title = catObj.label;
  else if (activeCat) {
    title = activeCat
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  } else if (activeTag === 'new') title = 'New arrivals';
  else if (activeTag === 'bestseller') title = 'Best sellers';
  else if (activeTag === 'sale') title = 'Seasonal sale';

  const buildHref = (overrides: Record<string, string>) => {
    const merged: Record<string, string> = { ...query, ...overrides };
    const qs = Object.entries(merged)
      .filter(([, val]) => Boolean(val))
      .map(([k, val]) => `${k}=${encodeURIComponent(val)}`)
      .join('&');
    return `#/collection${qs ? `?${qs}` : ''}`;
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 pb-16">
      <div className="pt-6 pb-2 flex items-baseline justify-between gap-4 flex-wrap">
        <h1 className="text-2xl sm:text-3xl font-semibold uppercase tracking-tight text-[#292522]">{title}</h1>
        {(activeTag || activeSearch || activeCat) && (
          <a href="#/collection" className="text-xs font-medium text-[#6E5643] underline underline-offset-4 hover:text-[#292522]">
            Clear all filters
          </a>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 py-4 mb-4">
        <div className="flex flex-wrap gap-2">
          <a
            href={buildHref({ cat: allCatId })}
            aria-current={isAllActive ? 'true' : undefined}
            className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              isAllActive
                ? 'bg-[#3C2415] text-[#F5F0E8] border-[#3C2415]'
                : 'bg-[#F5F0E8] text-[#292522] border-[#C6A989] hover:border-[#3C2415]'
            }`}
          >
            All
          </a>
          {activeChips.map((cat) => {
            const isCurrent = activeCat === cat.id;
            return (
              <a
                key={cat.id}
                href={buildHref({ cat: cat.id })}
                aria-current={isCurrent ? 'true' : undefined}
                className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  isCurrent
                    ? 'bg-[#3C2415] text-[#F5F0E8] border-[#3C2415]'
                    : 'bg-[#F5F0E8] text-[#292522] border-[#C6A989] hover:border-[#3C2415]'
                }`}
              >
                {cat.label}
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#6E5643] tabular-nums" aria-live="polite">
            {displayedCount} {displayedCount === 1 ? 'item' : 'items'}
          </span>
          <label htmlFor="collection-sort" className="sr-only">
            Sort products
          </label>
          <select
            id="collection-sort"
            value={activeSort}
            onChange={(e) => {
              window.location.hash = buildHref({ sort: e.target.value });
            }}
            className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2 text-xs font-medium text-[#292522] outline-none focus:border-[#3C2415]"
          >
            <option value="">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>
      </div>

      {products.length > 0 ? (
        !shouldSplit ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-7">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="space-y-14">
              <section id="shop-all-men" aria-labelledby="heading-men">
                <div className="flex items-baseline justify-between gap-4 pb-3 mb-6 border-b border-[#C6A989]">
                  <div className="flex items-baseline gap-3">
                    <h2
                      id="heading-men"
                      className="text-xl sm:text-2xl font-semibold uppercase tracking-[0.08em] text-[#3C2415]"
                    >
                      Men
                    </h2>
                    <span className="text-xs text-[#6E5643] tabular-nums">
                      {menProducts.length} {menProducts.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => document.getElementById('shop-all-women')?.scrollIntoView({ behavior: 'smooth' })}
                    className="text-xs font-medium text-[#6E5643] underline underline-offset-4 hover:text-[#3C2415] transition-colors cursor-pointer"
                  >
                    Jump to Women &darr;
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-7">
                  {menProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </section>

              <section id="shop-all-women" aria-labelledby="heading-women">
                <div className="flex items-baseline justify-between gap-4 pb-3 mb-6 border-b border-[#C6A989]">
                  <div className="flex items-baseline gap-3">
                    <h2
                      id="heading-women"
                      className="text-xl sm:text-2xl font-semibold uppercase tracking-[0.08em] text-[#3C2415]"
                    >
                      Women
                    </h2>
                    <span className="text-xs text-[#6E5643] tabular-nums">
                      {womenProducts.length} {womenProducts.length === 1 ? 'item' : 'items'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => document.getElementById('shop-all-men')?.scrollIntoView({ behavior: 'smooth' })}
                    className="text-xs font-medium text-[#6E5643] underline underline-offset-4 hover:text-[#3C2415] transition-colors cursor-pointer"
                  >
                    Back to Men &uarr;
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-7">
                  {womenProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </section>
            </div>
        )
      ) : (
        <div className="py-16 text-center space-y-3 border border-dashed border-[#C6A989] rounded-2xl">
          <h2 className="text-lg font-semibold text-[#292522]">No matching pieces found</h2>
          <p className="text-sm text-[#6E5643]">Try clearing your search or choosing another category.</p>
          <div className="pt-2">
            <a
              href="#/collection"
              className="inline-flex px-6 py-3 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em]"
            >
              Reset filters
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
