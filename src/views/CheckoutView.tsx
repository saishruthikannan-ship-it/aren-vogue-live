import React, { useEffect, useState } from 'react';
import { Banknote, Building2, CalendarClock, CreditCard, Lock, ShieldCheck, Smartphone, Wallet, X } from '../components/Icons';
import { STORE_CONFIG, formatMoney } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { signInWithGoogle } from '../lib/firebase';
import { StoreImage } from '../components/StoreImage';
import { apiClient } from '../services/apiClient';
import { payWithRazorpay } from '../services/paymentService';

export function CheckoutView() {
  const {
    cart,
    totals,
    promoOn,
    profile,
    userEmail,
    addresses,
    isAuthenticated,
    applyPromo,
    removePromo,
    placeOrder,
    recordPlacedOrder,
    showToast,
  } = useStore();
  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];

  const [form, setForm] = useState(() => ({
    email: profile.email || userEmail || '',
    phone: defaultAddr?.phone || profile.phone || '',
    name: defaultAddr?.name || profile.fullName || '',
    address: defaultAddr ? [defaultAddr.line1, defaultAddr.line2].filter(Boolean).join(', ') : '',
    city: defaultAddr?.city || '',
    state: defaultAddr?.state || '',
    pin: defaultAddr?.pincode || '',
  }));
  const [invalidFields, setInvalidFields] = useState<Record<string, boolean>>({});
  const [formError, setFormError] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [paymentMode, setPaymentMode] = useState<'online' | 'cod'>('online');
  const [onlineReady, setOnlineReady] = useState<boolean | null>(null);
  const [paymentError, setPaymentError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    void apiClient.payments.config().then((res) => {
      if (active) {
        setOnlineReady(Boolean(res.ok && res.data.configured));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const addr = addresses.find((a) => a.isDefault) || addresses[0];
    setForm((prev) => ({
      email: prev.email || profile.email || userEmail || '',
      phone: prev.phone || addr?.phone || profile.phone || '',
      name: prev.name || addr?.name || profile.fullName || '',
      address: prev.address || (addr ? [addr.line1, addr.line2].filter(Boolean).join(', ') : ''),
      city: prev.city || addr?.city || '',
      state: prev.state || addr?.state || '',
      pin: prev.pin || addr?.pincode || '',
    }));
  }, [addresses, profile, userEmail]);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (applyPromo(promoInput)) {
      setPromoError('');
      setPromoInput('');
    } else {
      setPromoError('Try WELCOME10 for 10% off.');
    }
  };

  const handleInlineGoogleSignIn = async () => {
    setFormError('');
    try {
      await signInWithGoogle();
      showToast('Signed in successfully');
    } catch {
      setFormError('Could not complete Google sign-in. Please try again.');
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const bad: Record<string, boolean> = {};
    (['email', 'phone', 'name', 'address', 'city', 'pin'] as const).forEach((key) => {
      const val = form[key].trim();
      const valid = Boolean(val) && (key !== 'email' || /^\S+@\S+\.\S+$/.test(val));
      if (!valid) bad[key] = true;
    });

    if (Object.keys(bad).length > 0) {
      setInvalidFields(bad);
      setFormError('Please check the highlighted fields and try again.');
      return;
    }

    setInvalidFields({});
    setFormError('');
    setPaymentError('');

    const addressPayload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      line1: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pin.trim(),
      country: 'India',
    };

    if (!isAuthenticated) {
      setPaymentError('Please sign in with Google above before placing your order.');
      return;
    }

    if (paymentMode === 'cod') {
      setSubmitting(true);
      void (async () => {
        const res = await placeOrder(
          {
            mode: 'cod',
            method: 'cod',
            label: 'Cash on Delivery',
            detail: 'Pay via cash or UPI at your doorstep',
            status: 'pending_cod',
          },
          addressPayload
        );
        setSubmitting(false);
        if (res.ok) {
          window.location.hash = `#/order/${encodeURIComponent(res.order.id)}`;
        } else {
          setPaymentError(res.message);
        }
      })();
      return;
    }

    // Real online payment via official Razorpay Checkout modal + server-side HMAC verification.
    setSubmitting(true);
    void (async () => {
      const result = await payWithRazorpay({
        items: cart.map((it) => ({
          id: it.id,
          color: it.color,
          size: it.size,
          qty: it.qty,
        })),
        promoCode: promoOn ? STORE_CONFIG.promo.code : undefined,
        address: addressPayload,
      });
      setSubmitting(false);

      if (result.ok) {
        recordPlacedOrder(result.order);
        window.location.hash = `#/order/${encodeURIComponent(result.order.id)}`;
      } else {
        setPaymentError(result.message);
      }
    })();
  };

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <header className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-5 flex items-center justify-between border-b border-[#C6A989]/60">
        <a href="#/bag" className="font-mark italic text-2xl sm:text-[28px] text-[#292522]">
          {STORE_CONFIG.brandName}
        </a>
        <div className="flex items-center gap-1.5 text-xs text-[#6E5643]">
          <Lock className="w-3.5 h-3.5" />
          <span>Secure checkout</span>
        </div>
      </header>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-8">
        {cart.length === 0 ? (
          <div className="py-16 text-center space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.06em]">Your bag is empty.</p>
            <a
              href="#/collection"
              className="inline-flex px-6 py-3 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em]"
            >
              Continue shopping
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-10 items-start">
            <form onSubmit={handlePlaceOrder} noValidate className="space-y-5">
              {!isAuthenticated && (
                <div className="border border-[#C6A989] rounded-2xl p-5 flex items-center justify-between gap-4 flex-wrap bg-[#EFE9DF]/70">
                  <p className="text-xs text-[#292522]">
                    Sign in with Google so your order receipt, tracking, and returns are saved to your account.
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleInlineGoogleSignIn()}
                    className="px-4 py-2.5 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em] cursor-pointer"
                  >
                    Sign in with Google
                  </button>
                </div>
              )}

              {/* Contact */}
              <div className="border border-[#C6A989] rounded-2xl p-6 space-y-4">
                <h2 className="text-xs uppercase tracking-[0.06em] font-semibold">Contact</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="sm:col-span-2 grid gap-1 text-xs font-semibold">
                    Email
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      aria-invalid={invalidFields.email ? 'true' : 'false'}
                      placeholder="name@example.com"
                      className={`border rounded-lg px-3 py-2.5 text-sm font-normal bg-[#F5F0E8] outline-none ${
                        invalidFields.email ? 'border-[#3C2415] ring-1 ring-[#3C2415]' : 'border-[#C6A989] focus:border-[#3C2415]'
                      }`}
                    />
                  </label>
                  <label className="sm:col-span-2 grid gap-1 text-xs font-semibold">
                    Phone number
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                      aria-invalid={invalidFields.phone ? 'true' : 'false'}
                      placeholder="+91 98765 43210"
                      className={`border rounded-lg px-3 py-2.5 text-sm font-normal bg-[#F5F0E8] outline-none ${
                        invalidFields.phone ? 'border-[#3C2415] ring-1 ring-[#3C2415]' : 'border-[#C6A989] focus:border-[#3C2415]'
                      }`}
                    />
                  </label>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="border border-[#C6A989] rounded-2xl p-6 space-y-4">
                <h2 className="text-xs uppercase tracking-[0.06em] font-semibold">Delivery address</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="sm:col-span-2 grid gap-1 text-xs font-semibold">
                    Full name
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      aria-invalid={invalidFields.name ? 'true' : 'false'}
                      className={`border rounded-lg px-3 py-2.5 text-sm font-normal bg-[#F5F0E8] outline-none ${
                        invalidFields.name ? 'border-[#3C2415] ring-1 ring-[#3C2415]' : 'border-[#C6A989] focus:border-[#3C2415]'
                      }`}
                    />
                  </label>
                  <label className="sm:col-span-2 grid gap-1 text-xs font-semibold">
                    Address
                    <input
                      type="text"
                      value={form.address}
                      onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                      aria-invalid={invalidFields.address ? 'true' : 'false'}
                      className={`border rounded-lg px-3 py-2.5 text-sm font-normal bg-[#F5F0E8] outline-none ${
                        invalidFields.address ? 'border-[#3C2415] ring-1 ring-[#3C2415]' : 'border-[#C6A989] focus:border-[#3C2415]'
                      }`}
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold">
                    City
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                      aria-invalid={invalidFields.city ? 'true' : 'false'}
                      className={`border rounded-lg px-3 py-2.5 text-sm font-normal bg-[#F5F0E8] outline-none ${
                        invalidFields.city ? 'border-[#3C2415] ring-1 ring-[#3C2415]' : 'border-[#C6A989] focus:border-[#3C2415]'
                      }`}
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold">
                    State (optional)
                    <input
                      type="text"
                      value={form.state}
                      onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                      className="border border-[#C6A989] rounded-lg px-3 py-2.5 text-sm font-normal bg-[#F5F0E8] outline-none focus:border-[#3C2415]"
                    />
                  </label>
                  <label className="sm:col-span-2 grid gap-1 text-xs font-semibold">
                    PIN code
                    <input
                      type="text"
                      value={form.pin}
                      onChange={(e) => setForm((f) => ({ ...f, pin: e.target.value }))}
                      aria-invalid={invalidFields.pin ? 'true' : 'false'}
                      className={`border rounded-lg px-3 py-2.5 text-sm font-normal bg-[#F5F0E8] outline-none ${
                        invalidFields.pin ? 'border-[#3C2415] ring-1 ring-[#3C2415]' : 'border-[#C6A989] focus:border-[#3C2415]'
                      }`}
                    />
                  </label>
                </div>
              </div>

              {/* Shipping method */}
              <div className="border border-[#C6A989] rounded-2xl p-6 space-y-3">
                <h2 className="text-xs uppercase tracking-[0.06em] font-semibold">Shipping method</h2>
                <div className="flex items-center justify-between gap-3 p-3.5 border border-[#C6A989] rounded-xl text-sm">
                  <label className="flex items-center gap-2.5">
                    <input type="radio" name="shipping" defaultChecked className="accent-[#3C2415]" />
                    <span>Standard insured courier (2 to 5 days)</span>
                  </label>
                  <span className="tabular-nums font-medium">{totals.ship ? formatMoney(totals.ship) : 'Free'}</span>
                </div>
              </div>

              {/* Payment */}
              <div className="border border-[#C6A989] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-xs uppercase tracking-[0.06em] font-semibold">Payment</h2>
                  <span className="text-xs text-[#6E5643] tabular-nums">Total {formatMoney(totals.total)}</span>
                </div>

                <div className="space-y-2.5">
                  <label
                    className={`block rounded-xl border p-4 cursor-pointer transition-colors ${
                      paymentMode === 'online'
                        ? 'border-[#3C2415] bg-[#EFE9DF]/70 ring-1 ring-[#3C2415]'
                        : 'border-[#C6A989] hover:border-[#3C2415]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="payment-mode"
                        checked={paymentMode === 'online'}
                        onChange={() => {
                          setPaymentMode('online');
                          setPaymentError('');
                        }}
                        className="mt-1 accent-[#3C2415]"
                      />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <strong className="text-sm font-semibold text-[#292522]">
                            Pay Online (Razorpay Secure)
                          </strong>
                          <span className="text-[11px] font-medium text-[#74764A]">
                            {onlineReady ? 'Live' : 'Setup required'}
                          </span>
                        </div>
                        <p className="text-xs text-[#6E5643]">
                          UPI (Google Pay, PhonePe, Paytm, QR), Credit &amp; Debit Cards, Net Banking, Wallets, and EMI.
                        </p>
                        <div className="flex flex-wrap gap-3 pt-1 text-[#6E5643]">
                          <span className="inline-flex items-center gap-1 text-[11px]">
                            <Smartphone className="w-3.5 h-3.5" /> UPI
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px]">
                            <CreditCard className="w-3.5 h-3.5" /> Cards
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px]">
                            <Building2 className="w-3.5 h-3.5" /> Net Banking
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px]">
                            <Wallet className="w-3.5 h-3.5" /> Wallets
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px]">
                            <CalendarClock className="w-3.5 h-3.5" /> EMI
                          </span>
                        </div>
                      </div>
                    </div>
                  </label>

                  <label
                    className={`block rounded-xl border p-4 cursor-pointer transition-colors ${
                      paymentMode === 'cod'
                        ? 'border-[#3C2415] bg-[#EFE9DF]/70 ring-1 ring-[#3C2415]'
                        : 'border-[#C6A989] hover:border-[#3C2415]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="payment-mode"
                        checked={paymentMode === 'cod'}
                        onChange={() => {
                          setPaymentMode('cod');
                          setPaymentError('');
                        }}
                        className="mt-1 accent-[#3C2415]"
                      />
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <Banknote className="w-4 h-4 text-[#3C2415]" />
                          <strong className="text-sm font-semibold text-[#292522]">Cash on Delivery</strong>
                        </div>
                        <p className="text-xs text-[#6E5643]">
                          Pay via cash or UPI QR when your order arrives at your doorstep.
                        </p>
                      </div>
                    </div>
                  </label>
                </div>

                {paymentMode === 'online' && onlineReady === true && (
                  <div className="flex items-start gap-2.5 rounded-xl bg-[#EFE9DF]/75 border border-[#C6A989]/70 px-3.5 py-2.5 text-xs text-[#6E5643]">
                    <ShieldCheck className="w-4 h-4 text-[#74764A] shrink-0 mt-0.5" />
                    <span>
                      Your payment details are collected directly inside Razorpay&apos;s encrypted checkout window. Your
                      order is placed only after server verification succeeds.
                    </span>
                  </div>
                )}

                {paymentMode === 'online' && onlineReady === false && (
                  <div className="rounded-xl bg-[#EFE9DF]/75 border border-[#C6A989] px-3.5 py-2.5 text-xs text-[#6E5643]">
                    Online payments are not active yet. Add <strong>RAZORPAY_KEY_ID</strong> and{' '}
                    <strong>RAZORPAY_KEY_SECRET</strong> in <strong>Settings &rarr; Secrets</strong> to activate live
                    Razorpay checkout, or select Cash on Delivery.
                  </div>
                )}

                {(formError || paymentError) && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#3C2415]/40 bg-[#DDD9CE]/60 px-3.5 py-2.5 text-xs font-medium text-[#3C2415]"
                  >
                    {formError || paymentError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em] hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
                >
                  {submitting
                    ? paymentMode === 'online'
                      ? 'Opening secure payment...'
                      : 'Placing order...'
                    : paymentMode === 'online'
                      ? `Pay ${formatMoney(totals.total)} securely`
                      : 'Place order (Cash on Delivery)'}
                </button>
              </div>
            </form>

            {/* Summary Sidebar */}
            <aside className="border border-[#C6A989] rounded-2xl p-6 space-y-4">
              <h2 className="text-xs uppercase tracking-[0.06em] font-semibold">Order summary</h2>

              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={`${item.id}-${item.color}-${item.size}`}
                    className="grid grid-cols-[52px_1fr_auto] gap-3 items-center text-sm"
                  >
                    <div className="relative aspect-[3/4] rounded-lg bg-[#DDD9CE]">
                      <div className="w-full h-full rounded-lg overflow-hidden">
                        <StoreImage src={item.image} alt={item.name} />
                      </div>
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#3C2415] text-[#F5F0E8] text-[10px] flex items-center justify-center tabular-nums">
                        {item.qty}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <strong className="block text-sm font-medium truncate">{item.name}</strong>
                      <span className="text-xs text-[#6E5643]">
                        {item.color}
                        {item.size ? ` / ${item.size}` : ''}
                      </span>
                    </div>
                    <span className="tabular-nums font-medium">{formatMoney(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-[#C6A989]/60">
                {promoOn ? (
                  <div className="inline-flex items-center gap-2 bg-[#3C2415] text-[#F5F0E8] rounded-full px-3 py-1 text-xs font-semibold">
                    <span>{STORE_CONFIG.promo.code}</span>
                    <button type="button" onClick={removePromo} aria-label="Remove promo code" className="cursor-pointer">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div>
                    <form onSubmit={handlePromoSubmit} className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Discount code (WELCOME10)"
                        className="flex-1 border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#3C2415]"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg border border-[#292522] text-xs font-bold uppercase tracking-[0.06em] cursor-pointer"
                      >
                        Apply
                      </button>
                    </form>
                    {promoError && <p className="mt-1.5 text-xs text-[#3C2415]">{promoError}</p>}
                  </div>
                )}
              </div>

              <div className="space-y-2 text-sm pt-2 border-t border-[#C6A989]/60">
                <div className="flex justify-between">
                  <span className="text-[#6E5643]">Subtotal ({totals.count} items)</span>
                  <span className="tabular-nums">{formatMoney(totals.sub)}</span>
                </div>
                {promoOn && (
                  <div className="flex justify-between text-[#3C2415]">
                    <span>Discount ({STORE_CONFIG.promo.percentOff}%)</span>
                    <span className="tabular-nums">−{formatMoney(totals.disc)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#6E5643]">Shipping</span>
                  <span className="tabular-nums">{totals.ship ? formatMoney(totals.ship) : 'Free'}</span>
                </div>
                <div className="flex justify-between text-base font-bold border-t border-[#C6A989] pt-3">
                  <span>Total</span>
                  <span className="tabular-nums">{formatMoney(totals.total)}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
