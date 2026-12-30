import { PRODUCTS, STORE_CONFIG, formatMoney } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { StoreImage } from '../components/StoreImage';

export function BagView() {
  const { cart, totals, updateCartQty, updateCartSize, removeFromCart } = useStore();

  if (cart.length === 0) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-12">
        <h1 className="text-2xl font-semibold uppercase text-[#292522] mb-6">Your bag</h1>
        <div className="py-16 text-center border border-dashed border-[#C6A989] rounded-2xl space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.06em] text-[#292522]">Your bag is empty.</p>
          <a
            href="#/collection"
            className="inline-flex px-6 py-3 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em]"
          >
            Continue shopping
          </a>
        </div>
      </div>
    );
  }

  const remainingForFreeShip = Math.max(0, STORE_CONFIG.freeShippingAbove - totals.sub);
  const progressPct = Math.min(100, Math.round((totals.sub / STORE_CONFIG.freeShippingAbove) * 100));

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 pb-20">
      <div className="pt-6 pb-4 flex items-center gap-3">
        <h1 className="text-2xl font-semibold uppercase text-[#292522]">Your bag</h1>
        <span className="w-6 h-6 rounded-full bg-[#DDD9CE] text-xs font-semibold flex items-center justify-center tabular-nums">
          {totals.count}
        </span>
      </div>

      {/* Free Shipping Bar */}
      <div className="mb-6 space-y-2 text-xs text-[#292522]">
        <p>
          {remainingForFreeShip > 0
            ? `Add ${formatMoney(remainingForFreeShip)} more to unlock complimentary shipping.`
            : "Nice! You've unlocked complimentary shipping."}
        </p>
        <div className="h-1.5 w-full bg-[#DDD9CE] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#3C2415] rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-10 items-start">
        {/* Line items */}
        <div className="divide-y divide-[#C6A989] border-t border-[#C6A989]">
          {cart.map((item, idx) => {
            const prod = PRODUCTS.find((p) => p.id === item.id);
            const sizes = prod?.sizes || [];
            return (
              <div key={`${item.id}-${item.color}-${item.size}`} className="py-5 grid grid-cols-[96px_1fr] sm:grid-cols-[112px_1fr] gap-4">
                <a
                  href={`#/product/${encodeURIComponent(item.slug)}`}
                  className="aspect-[3/4] rounded-xl overflow-hidden bg-[#DDD9CE]"
                >
                  <StoreImage src={item.image} alt={item.name} />
                </a>

                <div className="flex flex-col justify-between">
                  <div className="flex justify-between gap-3">
                    <div>
                      <a href={`#/product/${encodeURIComponent(item.slug)}`} className="font-semibold text-[#292522] hover:underline">
                        {item.name}
                      </a>
                      <div className="text-sm text-[#292522] tabular-nums mt-0.5">{formatMoney(item.price)}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(idx)}
                      className="text-xs text-[#6E5643] underline underline-offset-4 hover:text-[#292522] self-start cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 mt-4 text-xs text-[#6E5643]">
                    <span>Color: {item.color}</span>

                    {sizes.length > 0 && (
                      <label className="flex items-center gap-1.5">
                        <span>Size</span>
                        <select
                          value={item.size}
                          onChange={(e) => updateCartSize(idx, e.target.value)}
                          className="border border-[#C6A989] bg-[#F5F0E8] rounded-md px-2 py-1 text-xs text-[#292522]"
                        >
                          {sizes.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}

                    <div className="inline-flex items-center border border-[#C6A989] rounded-lg bg-[#F5F0E8]">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateCartQty(idx, -1)}
                        className="w-8 h-8 flex items-center justify-center text-base text-[#292522] cursor-pointer"
                      >
                        −
                      </button>
                      <output className="w-7 text-center font-semibold text-[#292522] tabular-nums">{item.qty}</output>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateCartQty(idx, 1)}
                        className="w-8 h-8 flex items-center justify-center text-base text-[#292522] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <aside className="bg-[#F5F0E8] border border-[#C6A989] rounded-2xl p-6 space-y-4">
          <h2 className="text-xs uppercase tracking-[0.06em] font-semibold text-[#292522]">Order summary</h2>
          <div className="flex justify-between text-sm">
            <span className="text-[#6E5643]">Subtotal</span>
            <span className="tabular-nums font-medium">{formatMoney(totals.sub)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#6E5643]">Shipping</span>
            <span className="tabular-nums">{totals.ship ? formatMoney(totals.ship) : 'Free'}</span>
          </div>
          <div className="flex justify-between text-base font-bold border-t border-[#C6A989] pt-3">
            <span>Total</span>
            <span className="tabular-nums">{formatMoney(totals.total)}</span>
          </div>
          <a
            href="#/checkout"
            className="block w-full text-center py-3.5 px-6 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em] hover:opacity-90 transition-opacity"
          >
            Checkout
          </a>
        </aside>
      </div>
    </div>
  );
}
