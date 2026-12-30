import { useEffect, useState } from 'react';
import { Banknote, Check, CreditCard, ShieldCheck } from '../components/Icons';
import { formatMoney } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { ReturnRequest, StoreOrder } from '../types/store';
import { StoreImage } from '../components/StoreImage';
import { apiClient } from '../services/apiClient';

export function OrderView({ orderId }: { orderId: string }) {
  const { orders, isAuthenticated, markOrderSeen, showToast } = useStore();
  const localMatch = orders.find((o) => o.id === orderId) || null;
  const [order, setOrder] = useState<StoreOrder | null>(localMatch);
  const [orderReturns, setOrderReturns] = useState<ReturnRequest[]>([]);
  const [loading, setLoading] = useState<boolean>(!localMatch && isAuthenticated);

  useEffect(() => {
    if (localMatch) {
      setOrder(localMatch);
    }
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    let active = true;
    void apiClient.orders.getByNumber(orderId).then((res) => {
      if (!active) return;
      if (res.ok && res.data.order) {
        setOrder((prev) => ({ ...res.data.order, fresh: prev?.fresh }));
        setOrderReturns(res.data.returns || []);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [orderId, isAuthenticated, localMatch]);

  useEffect(() => {
    if (order?.fresh) {
      const timer = window.setTimeout(() => markOrderSeen(orderId), 1800);
      return () => window.clearTimeout(timer);
    }
  }, [orderId, order?.fresh, markOrderSeen]);

  if (loading) {
    return (
      <div className="max-w-[680px] mx-auto px-4 sm:px-8 py-16 text-center text-sm text-[#6E5643]">
        Loading order details...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-16 text-center space-y-4">
        <h1 className="text-2xl font-semibold">We could not find that order</h1>
        <a
          href="#/account/orders"
          className="inline-flex px-6 py-3 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em]"
        >
          View all orders
        </a>
      </div>
    );
  }

  const isOnlineUnpaid = order.payment?.mode === 'online' && order.payment.status !== 'paid';
  const statusFlow = ['placed', 'confirmed', 'processing', 'shipped', 'delivered'];
  const currentIdx = Math.max(0, statusFlow.indexOf((order.status || 'placed').toLowerCase()));

  const steps = isOnlineUnpaid
    ? [
        ['Awaiting payment', 'Pending confirmation', 'now'],
        ['Order placed', 'After payment succeeds', 'later'],
        ['Shipped', 'Within 24 hours of confirmation', 'later'],
        ['Delivered', '2 to 5 days', 'later'],
      ]
    : [
        ['Order placed', order.date, currentIdx >= 0 ? (currentIdx === 0 ? 'now' : 'done') : 'later'],
        ['Confirmed & packed', 'Preparing dispatch', currentIdx >= 2 ? 'done' : currentIdx === 1 ? 'now' : 'later'],
        ['Shipped', order.courierName || 'Standard insured courier', currentIdx >= 4 ? 'done' : currentIdx === 3 ? 'now' : 'later'],
        ['Delivered', '2 to 5 days', currentIdx >= 4 ? 'done' : 'later'],
      ];

  return (
    <div className="max-w-[680px] mx-auto px-4 sm:px-8 py-10 space-y-6">
      {order.fresh && !isOnlineUnpaid && (
        <div className="text-center py-6 space-y-3">
          <div className="w-14 h-14 rounded-full bg-[#DDD9CE] flex items-center justify-center mx-auto text-[#3C2415]">
            <Check className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-semibold uppercase">Order placed</h1>
          <p className="text-sm text-[#6E5643]">
            Thank you! Your order number is <strong className="text-[#292522]">{order.id}</strong>.
          </p>
        </div>
      )}

      <a href="#/account/orders" className="text-xs text-[#6E5643] hover:text-[#292522] inline-block">
        &larr; Back to orders
      </a>

      <h1 className="text-xl font-semibold uppercase">Order {order.id}</h1>

      <div className="border border-[#C6A989] rounded-2xl p-6 space-y-4">
        <h2 className="text-xs uppercase tracking-[0.06em] font-semibold">Delivery status</h2>
        <ul className="space-y-4">
          {steps.map(([label, meta, state], idx) => (
            <li key={label} className="relative pl-7 text-sm">
              <span
                className={`absolute left-0 top-1.5 w-3 h-3 rounded-full border ${
                  state === 'done'
                    ? 'bg-[#292522] border-[#292522]'
                    : state === 'now'
                      ? 'bg-[#3C2415] border-[#3C2415]'
                      : 'bg-[#F5F0E8] border-[#C6A989]'
                }`}
              />
              {idx < steps.length - 1 && (
                <span className="absolute left-[5px] top-5 bottom-[-14px] w-px bg-[#C6A989]" />
              )}
              <strong className="block font-medium text-[#292522]">{label}</strong>
              <span className="text-xs text-[#6E5643]">{meta}</span>
            </li>
          ))}
        </ul>

        {order.trackingNumber && (
          <div className="bg-[#DDD9CE] rounded-xl p-4 flex items-center justify-between gap-4 flex-wrap text-sm">
            <div>
              <span className="text-xs text-[#6E5643] block">
                {order.courierName || 'Courier'} tracking number
              </span>
              <strong className="tabular-nums">{order.trackingNumber}</strong>
            </div>
            <button
              type="button"
              onClick={() => {
                try {
                  navigator.clipboard.writeText(order.trackingNumber!);
                } catch {
                  // ignore clipboard restrictions
                }
                showToast('Tracking number copied');
              }}
              className="px-4 py-2 rounded-lg border border-[#292522] text-xs font-bold uppercase tracking-[0.06em] cursor-pointer"
            >
              Copy
            </button>
          </div>
        )}
      </div>

      {/* Payment */}
      <div className="border border-[#C6A989] rounded-2xl p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <h2 className="text-xs uppercase tracking-[0.06em] font-semibold">Payment</h2>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
              order.payment?.status === 'paid' ? 'text-[#74764A]' : 'text-[#6E5643]'
            }`}
          >
            {order.payment?.status === 'paid' ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Paid online</span>
              </>
            ) : (
              <>
                <Banknote className="w-3.5 h-3.5" />
                <span>Cash on Delivery</span>
              </>
            )}
          </span>
        </div>

        <div className="flex items-start justify-between gap-4 flex-wrap text-sm">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#DDD9CE] flex items-center justify-center text-[#3C2415] shrink-0">
              {order.payment?.mode === 'online' ? <CreditCard className="w-4 h-4" /> : <Banknote className="w-4 h-4" />}
            </div>
            <div>
              <strong className="block font-medium text-[#292522]">
                {order.payment?.label || 'Cash on Delivery'}
              </strong>
              <span className="block text-xs text-[#6E5643]">
                {order.payment?.detail || 'Pay via cash or UPI at your doorstep'}
              </span>
              {order.payment?.reference && (
                <span className="block text-[11px] text-[#6E5643] tabular-nums mt-0.5">
                  Ref: {order.payment.reference}
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <span className="block text-[11px] uppercase tracking-[0.06em] text-[#6E5643]">Total</span>
            <strong className="text-base font-bold tabular-nums text-[#292522]">{formatMoney(order.total)}</strong>
          </div>
        </div>

        {(order.subtotal !== undefined || order.discount || order.shippingFee !== undefined) && (
          <div className="pt-3 border-t border-[#C6A989]/60 space-y-1 text-xs text-[#6E5643]">
            {order.subtotal !== undefined && (
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatMoney(order.subtotal)}</span>
              </div>
            )}
            {order.discount ? (
              <div className="flex justify-between text-[#3C2415]">
                <span>Discount {order.promoCode ? `(${order.promoCode})` : ''}</span>
                <span className="tabular-nums">−{formatMoney(order.discount)}</span>
              </div>
            ) : null}
            {order.shippingFee !== undefined && (
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="tabular-nums">{order.shippingFee ? formatMoney(order.shippingFee) : 'Free'}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {order.address && (
        <div className="border border-[#C6A989] rounded-2xl p-6 space-y-1 text-sm">
          <h2 className="text-xs uppercase tracking-[0.06em] font-semibold mb-2">Delivery address</h2>
          <div className="font-medium">{order.address.name}</div>
          <div className="text-[#6E5643]">{order.address.line1}</div>
          {order.address.line2 && <div className="text-[#6E5643]">{order.address.line2}</div>}
          <div className="text-[#6E5643]">
            {order.address.city}
            {order.address.state ? `, ${order.address.state}` : ''}
            {order.address.pincode ? ` ${order.address.pincode}` : ''}
          </div>
          <div className="text-[#6E5643]">{order.address.phone}</div>
        </div>
      )}

      <div className="border border-[#C6A989] rounded-2xl p-6 space-y-4">
        <h2 className="text-xs uppercase tracking-[0.06em] font-semibold">Items</h2>
        <div className="space-y-3">
          {order.items.map((it, idx) => (
            <div key={idx} className="grid grid-cols-[52px_1fr_auto] gap-3 items-center text-sm">
              <div className="relative aspect-[3/4] rounded-lg bg-[#DDD9CE]">
                <div className="w-full h-full rounded-lg overflow-hidden">
                  <StoreImage src={it.image} alt={it.name} />
                </div>
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#3C2415] text-[#F5F0E8] text-[10px] flex items-center justify-center tabular-nums">
                  {it.qty}
                </span>
              </div>
              <div>
                <strong className="block font-medium">{it.name}</strong>
                <span className="text-xs text-[#6E5643]">
                  {it.color}
                  {it.size ? ` / ${it.size}` : ''}
                </span>
              </div>
              <span className="tabular-nums font-medium">{formatMoney(it.price * it.qty)}</span>
            </div>
          ))}
        </div>
      </div>

      {orderReturns.length > 0 && (
        <div className="border border-[#C6A989] rounded-2xl p-6 space-y-2">
          <h2 className="text-xs uppercase tracking-[0.06em] font-semibold">Return requests</h2>
          {orderReturns.map((ret) => (
            <div key={ret.id} className="flex items-center justify-between text-sm py-1">
              <span>
                <strong className="font-medium">{ret.id}</strong> · {ret.reason}
              </span>
              <span className="text-xs text-[#6E5643] capitalize">{ret.status}</span>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <a
          href={`#/return/${encodeURIComponent(order.id)}`}
          className="px-6 py-3 rounded-[10px] border border-[#292522] text-xs font-bold uppercase tracking-[0.06em]"
        >
          Start a return
        </a>
        <a
          href="#/collection"
          className="px-6 py-3 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em]"
        >
          Continue shopping
        </a>
      </div>
    </div>
  );
}

export function ReturnView({ orderId }: { orderId: string }) {
  const { isAuthenticated, refreshAccountData, showToast } = useStore();
  const [order, setOrder] = useState<StoreOrder | null>(null);
  const [loading, setLoading] = useState<boolean>(isAuthenticated);
  const [step, setStep] = useState(1);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [reason, setReason] = useState("Doesn't fit");
  const [method, setMethod] = useState('Drop off at a store');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdReturn, setCreatedReturn] = useState<ReturnRequest | null>(null);
  const [emailSentMessage, setEmailSentMessage] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    let active = true;
    void apiClient.orders.getByNumber(orderId).then((res) => {
      if (!active) return;
      if (res.ok && res.data.order) {
        setOrder(res.data.order);
        const ids = res.data.order.items
          .map((it) => it.orderItemId)
          .filter((n): n is number => typeof n === 'number' && n > 0);
        setSelectedIds(ids);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [orderId, isAuthenticated]);

  if (loading) {
    return (
      <div className="max-w-[680px] mx-auto px-4 sm:px-8 py-16 text-center text-sm text-[#6E5643]">
        Loading order...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-16 text-center space-y-4">
        <h1 className="text-2xl font-semibold">We could not find that order</h1>
        <a
          href="#/account/orders"
          className="inline-flex px-6 py-3 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em]"
        >
          Back to orders
        </a>
      </div>
    );
  }

  const chosen = order.items.filter((it) => it.orderItemId && selectedIds.includes(it.orderItemId));
  const refund = chosen.reduce((sum, item) => sum + item.price * item.qty, 0);

  if (createdReturn) {
    return (
      <div className="max-w-[480px] mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#DDD9CE] flex items-center justify-center mx-auto text-[#3C2415]">
          <Check className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-semibold uppercase">Return requested</h1>
        <p className="text-sm text-[#6E5643]">
          Your return code is <strong className="text-[#292522]">{createdReturn.id}</strong>. Estimated refund:{' '}
          <span className="tabular-nums">{formatMoney(createdReturn.refundAmount)}</span> (5 to 7 days after inspection).
        </p>
        {emailSentMessage && <p className="text-xs text-[#6E5643]">{emailSentMessage}</p>}
        <div className="pt-2">
          <a
            href={`#/order/${encodeURIComponent(order.id)}`}
            className="inline-flex px-6 py-3 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em]"
          >
            Back to order
          </a>
        </div>
      </div>
    );
  }

  const stepNames = ['Items', 'Reason', 'Method', 'Confirmation'];

  const handleAdvance = () => {
    if (step < 3) {
      setStep((s) => s + 1);
      return;
    }
    setError('');
    setSubmitting(true);
    void (async () => {
      const res = await apiClient.returns.create({
        orderNumber: order.id,
        orderItemIds: selectedIds,
        reason,
        method,
      });
      setSubmitting(false);
      if (res.ok && res.data.returnRequest) {
        setCreatedReturn(res.data.returnRequest);
        if (res.data.emailAlert?.sent) {
          setEmailSentMessage(res.data.emailAlert.message);
          showToast(res.data.emailAlert.message);
        }
        await refreshAccountData();
      } else {
        setError(res.data.message || 'Could not submit return request.');
      }
    })();
  };

  return (
    <div className="max-w-[780px] mx-auto px-4 sm:px-8 py-10 space-y-6">
      <div>
        <a href={`#/order/${encodeURIComponent(order.id)}`} className="text-xs text-[#6E5643] hover:text-[#292522]">
          &larr; Back to order
        </a>
        <h1 className="text-2xl font-semibold uppercase mt-2">Start a return</h1>
      </div>

      <div className="flex flex-wrap gap-5 text-xs uppercase tracking-[0.06em] font-semibold">
        {stepNames.map((name, idx) => {
          const active = idx + 1 <= step;
          return (
            <span key={name} className={`flex items-center gap-2 ${active ? 'text-[#292522]' : 'text-[#6E5643]'}`}>
              <b
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${
                  active ? 'bg-[#3C2415] text-[#F5F0E8]' : 'bg-[#C6A989] text-[#292522]'
                }`}
              >
                {idx + 1}
              </b>
              {name}
            </span>
          );
        })}
      </div>

      {step === 1 && (
        <div className="border border-[#C6A989] rounded-2xl p-6 space-y-3">
          <h2 className="text-xs uppercase tracking-[0.06em] font-semibold">Select items to return</h2>
          <div className="divide-y divide-[#C6A989]">
            {order.items.map((it, idx) => {
              const id = it.orderItemId;
              const checked = typeof id === 'number' && selectedIds.includes(id);
              return (
                <label key={id ?? idx} className="py-3 grid grid-cols-[20px_56px_1fr_auto] gap-3.5 items-center text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      if (typeof id !== 'number') return;
                      setSelectedIds((prev) =>
                        e.target.checked ? Array.from(new Set([...prev, id])) : prev.filter((x) => x !== id)
                      );
                    }}
                    className="accent-[#3C2415]"
                  />
                  <div className="aspect-[3/4] rounded-lg overflow-hidden bg-[#DDD9CE]">
                    <StoreImage src={it.image} alt={it.name} />
                  </div>
                  <div>
                    <strong className="block font-medium">{it.name}</strong>
                    <span className="text-xs text-[#6E5643]">
                      {it.color}
                      {it.size ? ` / ${it.size}` : ''} · Qty {it.qty}
                    </span>
                  </div>
                  <span className="tabular-nums font-medium">{formatMoney(it.price * it.qty)}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="border border-[#C6A989] rounded-2xl p-6 space-y-3">
          <h2 className="text-xs uppercase tracking-[0.06em] font-semibold">Why are you returning?</h2>
          {["Doesn't fit", 'Not what I expected', 'Changed my mind', 'Arrived damaged'].map((opt) => (
            <label key={opt} className="flex items-center gap-3 p-3.5 border border-[#C6A989] rounded-xl text-sm cursor-pointer">
              <input
                type="radio"
                name="return-reason"
                checked={reason === opt}
                onChange={() => setReason(opt)}
                className="accent-[#3C2415]"
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>
      )}

      {step === 3 && (
        <div className="border border-[#C6A989] rounded-2xl p-6 space-y-3">
          <h2 className="text-xs uppercase tracking-[0.06em] font-semibold">Return method</h2>
          {['Drop off at a store', 'Courier pickup'].map((opt) => (
            <label
              key={opt}
              className="flex items-center justify-between gap-3 p-3.5 border border-[#C6A989] rounded-xl text-sm cursor-pointer"
            >
              <span className="flex items-center gap-3">
                <input
                  type="radio"
                  name="return-method"
                  checked={method === opt}
                  onChange={() => setMethod(opt)}
                  className="accent-[#3C2415]"
                />
                <span>{opt}</span>
              </span>
              <span className="text-xs text-[#6E5643]">Free</span>
            </label>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs font-medium text-[#3C2415]">
          {error}
        </p>
      )}

      <div className="border border-[#C6A989] rounded-2xl p-6 space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-[#6E5643]">Items selected</span>
          <span className="tabular-nums">
            {chosen.length} of {order.items.length}
          </span>
        </div>
        <div className="flex justify-between text-base font-bold border-t border-[#C6A989] pt-3">
          <span>Estimated refund</span>
          <span className="tabular-nums">{formatMoney(refund)}</span>
        </div>
        <button
          type="button"
          disabled={chosen.length === 0 || submitting}
          onClick={handleAdvance}
          className="w-full py-3.5 px-6 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em] disabled:opacity-45 cursor-pointer"
        >
          {submitting ? 'Submitting...' : step === 3 ? 'Confirm return' : 'Continue'}
        </button>
      </div>
    </div>
  );
}
