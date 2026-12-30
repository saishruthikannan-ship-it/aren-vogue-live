import React, { useEffect, useState } from 'react';
import { Banknote, Building2, CreditCard, Heart, Plus, ShieldCheck, Smartphone, Wallet } from '../components/Icons';
import { PRODUCTS, formatMoney } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { signInWithGoogle } from '../lib/firebase';
import type { Address, SavedPaymentMethod, UserProfile } from '../types/store';
import { ProductCard } from '../components/ProductCard';

export function LoginView() {
  const { isAuthenticated, userEmail, showToast } = useStore();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && userEmail) {
      window.location.hash = '#/account';
    }
  }, [isAuthenticated, userEmail]);

  const handleGoogleSignIn = async () => {
    setError('');
    setSubmitting(true);
    try {
      await signInWithGoogle();
      showToast('Signed in successfully');
      window.location.hash = '#/account';
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setError('Sign-in was cancelled. Please try again.');
      } else {
        setError('Unable to sign in with Google right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[440px] mx-auto px-4 py-14">
      <div className="border border-[#C6A989] rounded-2xl p-8 bg-[#F5F0E8] space-y-6">
        <div className="space-y-2">
          <a href="#/" className="text-xs text-[#6E5643] hover:text-[#292522] inline-block">
            &larr; Back to shop
          </a>
          <h1 className="text-2xl font-semibold uppercase text-[#292522]">Sign in</h1>
          <p className="text-sm text-[#6E5643]">
            Sign in with Google to save your bag, wishlist, delivery addresses, orders, and returns across devices.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleGoogleSignIn()}
          disabled={submitting}
          className="w-full py-3.5 px-6 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em] hover:opacity-90 disabled:opacity-55 transition-opacity flex items-center justify-center gap-3 cursor-pointer"
        >
          <span className="inline-flex w-5 h-5 rounded-full bg-[#F5F0E8] text-[#3C2415] items-center justify-center font-bold text-[11px]">
            G
          </span>
          <span>{submitting ? 'Signing in...' : 'Continue with Google'}</span>
        </button>

        {error && (
          <p role="alert" className="text-xs text-[#3C2415] font-medium">
            {error}
          </p>
        )}

        <p className="text-xs text-[#6E5643] leading-relaxed">
          Your shopping bag is automatically kept when you sign in. We never store raw card numbers or CVVs.
        </p>
      </div>
    </div>
  );
}

const ACCOUNT_TABS = [
  ['overview', 'Overview'],
  ['orders', 'Orders'],
  ['wishlist', 'Wishlist'],
  ['addresses', 'Addresses'],
  ['payment', 'Payment methods'],
  ['details', 'Account details'],
] as const;

const SAVED_BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra',
  'IndusInd Bank',
  'Bank of Baroda',
  'Punjab National Bank',
  'Canara Bank',
  'IDFC First Bank',
];
const SAVED_WALLETS = ['Paytm Wallet', 'Amazon Pay', 'PhonePe Wallet', 'MobiKwik'];

function formatCardInput(raw: string): string {
  return raw
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim();
}

function formatExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function detectNetwork(digits: string): string {
  if (digits.startsWith('4')) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Card';
}

function PaymentTypeIcon({ type }: { type: SavedPaymentMethod['type'] }) {
  if (type === 'upi') return <Smartphone className="w-4 h-4" />;
  if (type === 'card') return <CreditCard className="w-4 h-4" />;
  if (type === 'netbanking') return <Building2 className="w-4 h-4" />;
  if (type === 'wallet') return <Wallet className="w-4 h-4" />;
  return <Banknote className="w-4 h-4" />;
}

function PaymentMethodsPanel() {
  const { savedPayments, savePaymentMethod, deletePaymentMethod, setDefaultPaymentMethod, showToast } = useStore();
  const [adding, setAdding] = useState(false);
  const [methodType, setMethodType] = useState<SavedPaymentMethod['type']>('upi');
  const [upiId, setUpiId] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [bank, setBank] = useState(SAVED_BANKS[0]);
  const [walletApp, setWalletApp] = useState(SAVED_WALLETS[0]);
  const [makeDefault, setMakeDefault] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const resetForm = () => {
    setUpiId('');
    setCardName('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setBank(SAVED_BANKS[0]);
    setWalletApp(SAVED_WALLETS[0]);
    setMakeDefault(true);
    setError('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    let entry: SavedPaymentMethod | null = null;

    if (methodType === 'upi') {
      const trimmed = upiId.trim();
      if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(trimmed)) {
        setError('Enter a valid UPI ID (for example, name@okhdfcbank).');
        return;
      }
      entry = {
        id: `pm-${Date.now()}`,
        type: 'upi',
        label: 'UPI ID',
        detail: trimmed,
        isDefault: makeDefault,
      };
    } else if (methodType === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      const cvvDigits = cardCvv.replace(/\D/g, '');
      if (!cardName.trim()) {
        setError('Enter the cardholder name.');
        return;
      }
      if (digits.length < 13 || digits.length > 16) {
        setError('Enter a valid card number.');
        return;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardExpiry.trim())) {
        setError('Enter expiry in MM/YY format.');
        return;
      }
      if (cvvDigits.length < 3 || cvvDigits.length > 4) {
        setError('Enter a valid 3 or 4 digit CVV.');
        return;
      }
      const network = detectNetwork(digits);
      entry = {
        id: `pm-${Date.now()}`,
        type: 'card',
        label: `${network} Card`,
        detail: `Ending in ${digits.slice(-4)} · Exp ${cardExpiry.trim()}`,
        holderName: cardName.trim(),
        isDefault: makeDefault,
      };
    } else if (methodType === 'netbanking') {
      entry = {
        id: `pm-${Date.now()}`,
        type: 'netbanking',
        label: 'Net Banking',
        detail: bank,
        isDefault: makeDefault,
      };
    } else if (methodType === 'wallet') {
      entry = {
        id: `pm-${Date.now()}`,
        type: 'wallet',
        label: 'Digital Wallet',
        detail: walletApp,
        isDefault: makeDefault,
      };
    } else {
      entry = {
        id: `pm-${Date.now()}`,
        type: 'cod',
        label: 'Cash on Delivery',
        detail: 'Pay via cash or UPI at your doorstep',
        isDefault: makeDefault,
      };
    }

    setSaving(true);
    const result = await savePaymentMethod(entry);
    setSaving(false);
    if (!result.ok) {
      setError(result.message || 'Could not save payment method.');
      return;
    }

    resetForm();
    setAdding(false);
    showToast('Payment method saved');
  };

  const detectedNetwork = cardNumber.replace(/\D/g, '').length >= 2 ? detectNetwork(cardNumber.replace(/\D/g, '')) : '';

  return (
    <>
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold uppercase">Payment methods</h2>
          <p className="text-sm text-[#6E5643] mt-1">
            Manage your preferred UPI, card, bank, wallet, or Cash on Delivery options.
          </p>
        </div>
        {!adding && (
          <button
            type="button"
            onClick={() => {
              resetForm();
              setAdding(true);
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em] hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add payment method</span>
          </button>
        )}
      </div>

      <div className="flex items-start gap-2.5 rounded-xl bg-[#EFE9DF]/75 border border-[#C6A989]/70 px-4 py-3 text-xs text-[#6E5643]">
        <ShieldCheck className="w-4 h-4 text-[#74764A] shrink-0 mt-0.5" />
        <span>
          Full card numbers and CVVs are never stored — only masked details are saved. Online orders are only placed
          after verified payment confirmation, and Cash on Delivery is always available.
        </span>
      </div>

      {adding && (
        <form onSubmit={(e) => void handleSave(e)} noValidate className="border border-[#C6A989] rounded-2xl p-6 space-y-4 bg-[#F5F0E8]">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['upi', 'UPI ID'],
                ['card', 'Card'],
                ['netbanking', 'Net Banking'],
                ['wallet', 'Wallet'],
                ['cod', 'Cash on Delivery'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setMethodType(key);
                  setError('');
                }}
                className={`px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  methodType === key
                    ? 'bg-[#3C2415] text-[#F5F0E8] border-[#3C2415]'
                    : 'bg-[#F5F0E8] text-[#292522] border-[#C6A989] hover:border-[#3C2415]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {methodType === 'upi' && (
            <label className="grid gap-1.5 text-xs font-semibold">
              UPI ID
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="yourname@okhdfcbank"
                className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2.5 text-sm font-normal outline-none focus:border-[#3C2415]"
              />
            </label>
          )}

          {methodType === 'card' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="sm:col-span-2 grid gap-1 text-xs font-semibold">
                Name on card
                <input
                  type="text"
                  autoComplete="cc-name"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="Full name as printed on card"
                  className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2.5 text-sm font-normal outline-none focus:border-[#3C2415]"
                />
              </label>
              <label className="sm:col-span-2 grid gap-1 text-xs font-semibold">
                <span className="flex items-center justify-between">
                  <span>Card number</span>
                  {detectedNetwork && (
                    <span className="text-[11px] uppercase tracking-wider text-[#74764A] font-semibold">
                      {detectedNetwork}
                    </span>
                  )}
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                  placeholder="4111 2222 3333 4444"
                  className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2.5 text-sm font-normal tabular-nums outline-none focus:border-[#3C2415]"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold">
                Expiry (MM/YY)
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                  placeholder="08/29"
                  className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2.5 text-sm font-normal tabular-nums outline-none focus:border-[#3C2415]"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold">
                CVV (validated only, never saved)
                <input
                  type="password"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  maxLength={4}
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="123"
                  className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2.5 text-sm font-normal tabular-nums outline-none focus:border-[#3C2415]"
                />
              </label>
            </div>
          )}

          {methodType === 'netbanking' && (
            <label className="grid gap-1.5 text-xs font-semibold">
              Preferred bank
              <select
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2.5 text-sm font-normal outline-none focus:border-[#3C2415]"
              >
                {SAVED_BANKS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>
          )}

          {methodType === 'wallet' && (
            <div className="grid grid-cols-2 gap-2.5">
              {SAVED_WALLETS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWalletApp(w)}
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                    walletApp === w
                      ? 'border-[#3C2415] bg-[#DDD9CE]/60 text-[#3C2415] ring-1 ring-[#3C2415]'
                      : 'border-[#C6A989] bg-[#F5F0E8] text-[#292522] hover:border-[#3C2415]'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          )}

          {methodType === 'cod' && (
            <p className="text-xs text-[#6E5643]">
              Save Cash on Delivery as a quick preference to pay in cash or courier UPI QR when your order arrives.
            </p>
          )}

          <label className="flex items-center gap-2 text-xs text-[#292522] cursor-pointer">
            <input
              type="checkbox"
              checked={makeDefault}
              onChange={(e) => setMakeDefault(e.target.checked)}
              className="accent-[#3C2415]"
            />
            <span>Set as default payment method</span>
          </label>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#3C2415]">
              {error}
            </p>
          )}

          <div className="flex gap-2.5">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em] disabled:opacity-55 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save method'}
            </button>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setAdding(false);
              }}
              className="px-5 py-2.5 rounded-[10px] border border-[#292522] text-xs font-bold uppercase tracking-[0.06em] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {savedPayments.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          {savedPayments.map((pm) => (
            <div key={pm.id} className="border border-[#C6A989] rounded-xl p-5 space-y-2 text-sm bg-[#F5F0E8]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#DDD9CE] flex items-center justify-center text-[#3C2415] shrink-0">
                    <PaymentTypeIcon type={pm.type} />
                  </div>
                  <div className="min-w-0">
                    <strong className="block text-sm font-semibold text-[#292522] truncate">{pm.label}</strong>
                    <span className="block text-xs text-[#6E5643] truncate">{pm.detail}</span>
                    {pm.holderName && <span className="block text-[11px] text-[#6E5643] truncate">{pm.holderName}</span>}
                  </div>
                </div>
                {pm.isDefault && (
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#74764A] shrink-0">
                    Default
                  </span>
                )}
              </div>

              <div className="flex gap-3 pt-2 text-xs">
                {!pm.isDefault && (
                  <button
                    type="button"
                    onClick={() => {
                      void setDefaultPaymentMethod(pm.id);
                      showToast('Default payment method updated');
                    }}
                    className="underline text-[#6E5643] hover:text-[#292522] cursor-pointer"
                  >
                    Set as default
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    void deletePaymentMethod(pm.id);
                    showToast('Payment method removed');
                  }}
                  className="underline text-[#6E5643] hover:text-[#292522] cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        !adding && (
          <div className="py-12 text-center border border-dashed border-[#C6A989] rounded-2xl space-y-2.5">
            <CreditCard className="w-8 h-8 text-[#C6A989] mx-auto" />
            <p className="text-xs uppercase tracking-[0.06em] font-semibold text-[#292522]">
              No saved payment methods yet
            </p>
            <p className="text-xs text-[#6E5643] max-w-[36ch] mx-auto">
              Add a UPI ID, card, bank, wallet, or Cash on Delivery preference for quicker setup.
            </p>
          </div>
        )
      )}
    </>
  );
}

function AccountDetailsPanel() {
  const { profile, userEmail, isAuthenticated, updateProfile, showToast } = useStore();
  const [draft, setDraft] = useState<UserProfile>(() => ({
    ...profile,
    email: profile.email || userEmail,
  }));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft({
      fullName: profile.fullName,
      email: profile.email || userEmail,
      phone: profile.phone,
      dateOfBirth: profile.dateOfBirth,
      orderUpdatesEmail: profile.orderUpdatesEmail,
      orderUpdatesSms: profile.orderUpdatesSms,
      marketingEmails: profile.marketingEmails,
    });
  }, [profile, userEmail]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = draft.fullName.trim();
    const trimmedEmail = draft.email.trim();
    const trimmedPhone = draft.phone.trim();
    if (isAuthenticated && !trimmedName) {
      setError('Full name is required.');
      return;
    }
    if (trimmedEmail && !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setError('Enter a valid email address.');
      return;
    }
    setError('');
    setSaving(true);
    const result = await updateProfile({
      ...draft,
      fullName: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
    });
    setSaving(false);
    if (!result.ok) {
      setError(result.message || 'Could not save account details.');
      return;
    }
    showToast('Account details saved');
  };

  return (
    <>
      <div>
        <h2 className="text-xl font-semibold uppercase">Account details</h2>
        <p className="text-sm text-[#6E5643] mt-1">
          Update your contact details and notification preferences. Saved details pre-fill checkout automatically.
        </p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-5">
        <div className="border border-[#C6A989] rounded-2xl p-6 space-y-4">
          <h3 className="text-xs uppercase tracking-[0.06em] font-semibold text-[#292522]">Personal information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="grid gap-1 text-xs font-semibold">
              Full name
              <input
                type="text"
                value={draft.fullName}
                onChange={(e) => setDraft((p) => ({ ...p, fullName: e.target.value }))}
                placeholder="Your full name"
                className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2.5 text-sm font-normal outline-none focus:border-[#3C2415]"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold">
              Email address
              <input
                type="email"
                value={draft.email}
                readOnly={isAuthenticated}
                onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
                placeholder="name@example.com"
                className={`border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2.5 text-sm font-normal outline-none focus:border-[#3C2415] ${
                  isAuthenticated ? 'opacity-75' : ''
                }`}
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold">
              Phone number
              <input
                type="tel"
                value={draft.phone}
                onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+91 98765 43210"
                className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2.5 text-sm font-normal outline-none focus:border-[#3C2415]"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold">
              Date of birth (optional)
              <input
                type="date"
                value={draft.dateOfBirth}
                onChange={(e) => setDraft((p) => ({ ...p, dateOfBirth: e.target.value }))}
                className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2.5 text-sm font-normal outline-none focus:border-[#3C2415]"
              />
            </label>
          </div>
          <p className="text-[11px] text-[#6E5643]">Region &amp; currency: India · INR (₹)</p>
        </div>

        <div className="border border-[#C6A989] rounded-2xl p-6 space-y-3">
          <h3 className="text-xs uppercase tracking-[0.06em] font-semibold text-[#292522]">Notifications</h3>
          <label className="flex items-start gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={draft.orderUpdatesEmail}
              onChange={(e) => setDraft((p) => ({ ...p, orderUpdatesEmail: e.target.checked }))}
              className="mt-1 accent-[#3C2415]"
            />
            <span>
              <strong className="block text-sm font-medium text-[#292522]">Order updates via email</strong>
              <span className="text-xs text-[#6E5643]">Receipts, shipping confirmations, and return statuses.</span>
            </span>
          </label>
          <label className="flex items-start gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={draft.orderUpdatesSms}
              onChange={(e) => setDraft((p) => ({ ...p, orderUpdatesSms: e.target.checked }))}
              className="mt-1 accent-[#3C2415]"
            />
            <span>
              <strong className="block text-sm font-medium text-[#292522]">Delivery alerts via SMS</strong>
              <span className="text-xs text-[#6E5643]">Courier dispatch and out-for-delivery updates.</span>
            </span>
          </label>
          <label className="flex items-start gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={draft.marketingEmails}
              onChange={(e) => setDraft((p) => ({ ...p, marketingEmails: e.target.checked }))}
              className="mt-1 accent-[#3C2415]"
            />
            <span>
              <strong className="block text-sm font-medium text-[#292522]">New edits &amp; sale invitations</strong>
              <span className="text-xs text-[#6E5643]">Occasional updates on seasonal drops and private sales.</span>
            </span>
          </label>
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-[#3C2415]">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em] hover:opacity-90 disabled:opacity-55 transition-opacity cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save details'}
          </button>
        </div>
      </form>
    </>
  );
}

export function AccountView({ tab = 'overview' }: { tab?: string }) {
  const {
    userEmail,
    profile,
    savedPayments,
    loginNotice,
    orders,
    wishlist,
    addresses,
    isAuthenticated,
    saveAddress,
    deleteAddress,
    setDefaultAddress,
    showToast,
    logout,
  } = useStore();
  const [editingAddr, setEditingAddr] = useState<Address | null>(null);
  const [addrError, setAddrError] = useState('');
  const [savingAddr, setSavingAddr] = useState(false);

  const wishProducts = wishlist
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleAddrSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAddr) return;
    if (!editingAddr.name.trim() || !editingAddr.line1.trim() || !editingAddr.city.trim() || !editingAddr.phone.trim()) {
      setAddrError('Name, address, city, and phone are required.');
      return;
    }
    setAddrError('');
    setSavingAddr(true);
    const result = await saveAddress({
      ...editingAddr,
      label: editingAddr.label.trim() || 'Home',
      name: editingAddr.name.trim(),
      line1: editingAddr.line1.trim(),
      line2: editingAddr.line2?.trim() || '',
      city: editingAddr.city.trim(),
      state: editingAddr.state?.trim() || '',
      pincode: editingAddr.pincode?.trim() || '',
      country: editingAddr.country.trim() || 'India',
      phone: editingAddr.phone.trim(),
    });
    setSavingAddr(false);
    if (!result.ok) {
      setAddrError(result.message || 'Unable to save address.');
      return;
    }
    setEditingAddr(null);
    showToast('Address saved');
  };

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 pb-20">
      <div className="pt-6 pb-4 flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-2xl sm:text-3xl font-semibold uppercase text-[#292522]">My account</h1>
        {!isAuthenticated && (
          <a
            href="#/login"
            className="px-5 py-2.5 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em]"
          >
            Sign in with Google
          </a>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-10 items-start pt-2">
        <nav aria-label="Account" className="flex lg:flex-col gap-4 lg:gap-3 overflow-x-auto pb-2">
          {ACCOUNT_TABS.map(([key, label]) => {
            const active = tab === key;
            return (
              <a
                key={key}
                href={`#/account/${key}`}
                aria-current={active ? 'page' : undefined}
                className={`text-xs uppercase tracking-[0.06em] whitespace-nowrap pb-1 lg:pb-0 lg:pl-3 border-b-2 lg:border-b-0 lg:border-l-2 transition-colors ${
                  active ? 'border-[#292522] font-bold text-[#292522]' : 'border-transparent font-medium text-[#6E5643] hover:text-[#292522]'
                }`}
              >
                {label}
              </a>
            );
          })}
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => {
                void logout().then(() => {
                  window.location.hash = '#/login';
                });
              }}
              className="text-left text-xs uppercase tracking-[0.06em] font-medium text-[#6E5643] hover:text-[#292522] whitespace-nowrap lg:pl-3 lg:mt-4 cursor-pointer"
            >
              Sign out
            </button>
          ) : (
            <a
              href="#/login"
              className="text-xs uppercase tracking-[0.06em] font-medium text-[#6E5643] hover:text-[#292522] whitespace-nowrap lg:pl-3 lg:mt-4"
            >
              Sign in
            </a>
          )}
        </nav>

        <section className="space-y-4">
          {tab === 'overview' && (
            <>
              <h2 className="text-xl font-semibold uppercase">Overview</h2>
              <p className="text-sm text-[#6E5643]">
                {profile.fullName
                  ? `Welcome back, ${profile.fullName}${userEmail ? ` (${userEmail})` : ''}.`
                  : userEmail
                    ? `Signed in as ${userEmail}.`
                    : 'Sign in with Google to keep your bag, orders, and addresses saved across devices.'}
              </p>
              {loginNotice && (
                <p
                  role="status"
                  className={`rounded-xl border px-4 py-3 text-xs font-medium ${
                    loginNotice.sent
                      ? 'border-[#74764A]/60 bg-[#74764A]/10 text-[#292522]'
                      : 'border-[#C6A989] bg-[#EFE9DF]/80 text-[#6E5643]'
                  }`}
                >
                  {loginNotice.message}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                <a href="#/account/orders" className="border border-[#C6A989] rounded-xl p-5 hover:border-[#3C2415] transition-colors">
                  <strong className="block text-sm font-semibold">Orders</strong>
                  <span className="text-xs text-[#6E5643] tabular-nums">{orders.length} orders</span>
                </a>
                <a href="#/account/wishlist" className="border border-[#C6A989] rounded-xl p-5 hover:border-[#3C2415] transition-colors">
                  <strong className="block text-sm font-semibold">Wishlist</strong>
                  <span className="text-xs text-[#6E5643] tabular-nums">{wishProducts.length} saved</span>
                </a>
                <a href="#/account/addresses" className="border border-[#C6A989] rounded-xl p-5 hover:border-[#3C2415] transition-colors">
                  <strong className="block text-sm font-semibold">Addresses</strong>
                  <span className="text-xs text-[#6E5643] tabular-nums">{addresses.length} saved</span>
                </a>
                <a href="#/account/payment" className="border border-[#C6A989] rounded-xl p-5 hover:border-[#3C2415] transition-colors">
                  <strong className="block text-sm font-semibold">Payment methods</strong>
                  <span className="text-xs text-[#6E5643] tabular-nums">
                    {savedPayments.length} {savedPayments.length === 1 ? 'method' : 'methods'} saved
                  </span>
                </a>
                <a href="#/account/details" className="border border-[#C6A989] rounded-xl p-5 hover:border-[#3C2415] transition-colors">
                  <strong className="block text-sm font-semibold">Account details</strong>
                  <span className="text-xs text-[#6E5643] truncate block">
                    {profile.email || userEmail || 'Add your contact details'}
                  </span>
                </a>
              </div>
            </>
          )}

          {tab === 'orders' && (
            <>
              <h2 className="text-xl font-semibold uppercase">Orders</h2>
              {orders.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-[#C6A989] rounded-2xl space-y-3">
                  <p className="text-xs uppercase tracking-[0.06em] font-semibold">No orders placed yet.</p>
                  <a
                    href="#/collection"
                    className="inline-flex px-6 py-3 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em]"
                  >
                    Start shopping
                  </a>
                </div>
              ) : (
                <div className="divide-y divide-[#C6A989] border-t border-[#C6A989]">
                  {orders.map((o) => {
                    const statusLabel =
                      o.payment?.mode === 'online'
                        ? o.payment.status === 'paid'
                          ? 'Paid online'
                          : 'Payment pending'
                        : 'Cash on Delivery';
                    return (
                      <div key={o.id} className="py-4 flex items-center justify-between gap-4 flex-wrap">
                        <div>
                          <strong className="block text-sm font-semibold">{o.id}</strong>
                          <span className="text-xs text-[#6E5643]">
                            {o.date} · {o.status || 'placed'} · {statusLabel} · {formatMoney(o.total)}
                          </span>
                        </div>
                        <div className="flex gap-2.5">
                          <a
                            href={`#/order/${encodeURIComponent(o.id)}`}
                            className="px-4 py-2 rounded-lg border border-[#292522] text-xs font-bold uppercase tracking-[0.06em]"
                          >
                            Track
                          </a>
                          <a
                            href={`#/return/${encodeURIComponent(o.id)}`}
                            className="px-4 py-2 rounded-lg border border-[#292522] text-xs font-bold uppercase tracking-[0.06em]"
                          >
                            Return
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {tab === 'wishlist' && (
            <>
              <h2 className="text-xl font-semibold uppercase">Wishlist</h2>
              {wishProducts.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
                  {wishProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center border border-dashed border-[#C6A989] rounded-2xl space-y-3">
                  <Heart className="w-8 h-8 text-[#C6A989] mx-auto" />
                  <p className="text-xs uppercase tracking-[0.06em] font-semibold">You haven't added any favorites yet.</p>
                  <a
                    href="#/collection"
                    className="inline-flex px-6 py-3 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em]"
                  >
                    Start shopping
                  </a>
                </div>
              )}
            </>
          )}

          {tab === 'addresses' && (
            <>
              <h2 className="text-xl font-semibold uppercase">Addresses</h2>
              <p className="text-sm text-[#6E5643]">Save delivery addresses for faster checkout.</p>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setAddrError('');
                    setEditingAddr({
                      id: `a-${Date.now()}`,
                      label: 'Home',
                      isDefault: addresses.length === 0,
                      name: profile.fullName || '',
                      line1: '',
                      line2: '',
                      city: '',
                      state: '',
                      pincode: '',
                      country: 'India',
                      phone: profile.phone || '',
                    });
                  }}
                  className="px-5 py-2.5 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em] cursor-pointer"
                >
                  Add new address
                </button>
              </div>

              {editingAddr && (
                <form onSubmit={(e) => void handleAddrSubmit(e)} className="border border-[#C6A989] rounded-2xl p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="grid gap-1 text-xs font-semibold">
                      Label (Home, Work)
                      <input
                        required
                        value={editingAddr.label}
                        onChange={(e) => setEditingAddr({ ...editingAddr, label: e.target.value })}
                        className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2 text-sm font-normal outline-none focus:border-[#3C2415]"
                      />
                    </label>
                    <label className="grid gap-1 text-xs font-semibold">
                      Full name
                      <input
                        required
                        value={editingAddr.name}
                        onChange={(e) => setEditingAddr({ ...editingAddr, name: e.target.value })}
                        className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2 text-sm font-normal outline-none focus:border-[#3C2415]"
                      />
                    </label>
                    <label className="sm:col-span-2 grid gap-1 text-xs font-semibold">
                      Address line 1
                      <input
                        required
                        value={editingAddr.line1}
                        onChange={(e) => setEditingAddr({ ...editingAddr, line1: e.target.value })}
                        className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2 text-sm font-normal outline-none focus:border-[#3C2415]"
                      />
                    </label>
                    <label className="sm:col-span-2 grid gap-1 text-xs font-semibold">
                      Address line 2 (optional)
                      <input
                        value={editingAddr.line2 || ''}
                        onChange={(e) => setEditingAddr({ ...editingAddr, line2: e.target.value })}
                        className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2 text-sm font-normal outline-none focus:border-[#3C2415]"
                      />
                    </label>
                    <label className="grid gap-1 text-xs font-semibold">
                      City
                      <input
                        required
                        value={editingAddr.city}
                        onChange={(e) => setEditingAddr({ ...editingAddr, city: e.target.value })}
                        className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2 text-sm font-normal outline-none focus:border-[#3C2415]"
                      />
                    </label>
                    <label className="grid gap-1 text-xs font-semibold">
                      State
                      <input
                        value={editingAddr.state || ''}
                        onChange={(e) => setEditingAddr({ ...editingAddr, state: e.target.value })}
                        className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2 text-sm font-normal outline-none focus:border-[#3C2415]"
                      />
                    </label>
                    <label className="grid gap-1 text-xs font-semibold">
                      PIN code
                      <input
                        value={editingAddr.pincode || ''}
                        onChange={(e) => setEditingAddr({ ...editingAddr, pincode: e.target.value })}
                        className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2 text-sm font-normal outline-none focus:border-[#3C2415]"
                      />
                    </label>
                    <label className="grid gap-1 text-xs font-semibold">
                      Country
                      <input
                        required
                        value={editingAddr.country}
                        onChange={(e) => setEditingAddr({ ...editingAddr, country: e.target.value })}
                        className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2 text-sm font-normal outline-none focus:border-[#3C2415]"
                      />
                    </label>
                    <label className="sm:col-span-2 grid gap-1 text-xs font-semibold">
                      Phone
                      <input
                        required
                        value={editingAddr.phone}
                        onChange={(e) => setEditingAddr({ ...editingAddr, phone: e.target.value })}
                        className="border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2 text-sm font-normal outline-none focus:border-[#3C2415]"
                      />
                    </label>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-[#292522] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingAddr.isDefault}
                      onChange={(e) => setEditingAddr({ ...editingAddr, isDefault: e.target.checked })}
                      className="accent-[#3C2415]"
                    />
                    <span>Set as default delivery address</span>
                  </label>
                  {addrError && <p role="alert" className="text-xs font-medium text-[#3C2415]">{addrError}</p>}
                  <div className="flex gap-2.5">
                    <button
                      type="submit"
                      disabled={savingAddr}
                      className="px-5 py-2.5 rounded-[10px] bg-[#3C2415] text-[#F5F0E8] text-xs font-bold uppercase tracking-[0.06em] disabled:opacity-55 cursor-pointer"
                    >
                      {savingAddr ? 'Saving...' : 'Save address'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingAddr(null)}
                      className="px-5 py-2.5 rounded-[10px] border border-[#292522] text-xs font-bold uppercase tracking-[0.06em] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {addresses.map((a) => (
                  <div key={a.id} className="border border-[#C6A989] rounded-xl p-5 space-y-1 text-sm">
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.06em] mb-2">
                      <span>{a.label}</span>
                      {a.isDefault && <span className="text-[#74764A] font-medium normal-case">Default</span>}
                    </div>
                    <div>{a.name}</div>
                    <div className="text-[#6E5643]">{a.line1}</div>
                    {a.line2 && <div className="text-[#6E5643]">{a.line2}</div>}
                    <div className="text-[#6E5643]">
                      {a.city}
                      {a.state ? `, ${a.state}` : ''}
                      {a.pincode ? ` ${a.pincode}` : ''}
                    </div>
                    <div className="text-[#6E5643]">{a.country}</div>
                    <div className="text-[#6E5643]">{a.phone}</div>
                    <div className="flex gap-3 pt-3 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setAddrError('');
                          setEditingAddr(a);
                        }}
                        className="underline text-[#6E5643] hover:text-[#292522] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void deleteAddress(a.id).then(() => showToast('Address removed'));
                        }}
                        className="underline text-[#6E5643] hover:text-[#292522] cursor-pointer"
                      >
                        Remove
                      </button>
                      {!a.isDefault && (
                        <button
                          type="button"
                          onClick={() => {
                            void setDefaultAddress(a.id).then(() => showToast('Default address updated'));
                          }}
                          className="underline text-[#6E5643] hover:text-[#292522] cursor-pointer"
                        >
                          Set as default
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'payment' && <PaymentMethodsPanel />}

          {tab === 'details' && <AccountDetailsPanel />}
        </section>
      </div>
    </div>
  );
}
