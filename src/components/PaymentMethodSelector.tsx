import { useState } from 'react';
import {
  Banknote,
  Building2,
  CalendarClock,
  CreditCard,
  QrCode,
  ShieldCheck,
  Smartphone,
  Wallet,
} from './Icons';
import { formatMoney } from '../data/catalog';
import type { OrderPayment, OrderPaymentMethod } from '../types/store';

export interface PaymentSelectionState {
  mode: 'online' | 'cod';
  method: Exclude<OrderPaymentMethod, 'cod'>;
  upiMode: 'app' | 'id' | 'qr';
  upiApp: string;
  upiId: string;
  cardName: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  bank: string;
  walletApp: string;
  emiMonths: number;
}

export function createDefaultPaymentState(): PaymentSelectionState {
  return {
    mode: 'online',
    method: 'upi',
    upiMode: 'app',
    upiApp: 'Google Pay',
    upiId: '',
    cardName: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    bank: 'HDFC Bank',
    walletApp: 'Paytm Wallet',
    emiMonths: 3,
  };
}

const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM'];
const POPULAR_BANKS = ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra', 'IndusInd Bank'];
const OTHER_BANKS = ['Bank of Baroda', 'Punjab National Bank', 'Canara Bank', 'Yes Bank', 'IDFC First Bank'];
const WALLETS = ['Paytm Wallet', 'Amazon Pay', 'PhonePe Wallet', 'MobiKwik'];
const EMI_PLANS = [
  { months: 3, rate: 0, note: 'No-cost EMI' },
  { months: 6, rate: 0, note: 'No-cost EMI' },
  { months: 9, rate: 12, note: '12% p.a.' },
  { months: 12, rate: 14, note: '14% p.a.' },
];

function formatCardDigits(raw: string): string {
  return raw
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim();
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function detectCardNetwork(digits: string): string {
  if (digits.startsWith('4')) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Card';
}

function monthlyEmi(principal: number, months: number, annualRate: number): number {
  if (annualRate === 0) return Math.round(principal / months);
  const r = annualRate / 12 / 100;
  return Math.round((principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1));
}

export function validateAndBuildPayment(
  state: PaymentSelectionState,
  totalAmount: number
): { payment?: OrderPayment; error?: string } {
  if (state.mode === 'cod') {
    return {
      payment: {
        mode: 'cod',
        method: 'cod',
        label: 'Cash on Delivery',
        detail: 'Pay via cash or UPI at your doorstep',
        status: 'pending_cod',
      },
    };
  }

  if (state.method === 'upi') {
    if (state.upiMode === 'id') {
      const trimmed = state.upiId.trim();
      if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(trimmed)) {
        return { error: 'Enter a valid UPI ID (for example, name@okhdfcbank).' };
      }
      return {
        payment: {
          mode: 'online',
          method: 'upi',
          label: 'UPI Payment',
          detail: trimmed,
          status: 'pending_online',
        },
      };
    }
    if (state.upiMode === 'qr') {
      return {
        payment: {
          mode: 'online',
          method: 'upi',
          label: 'UPI QR Scan',
          detail: 'Pay via scanned QR',
          status: 'pending_online',
        },
      };
    }
    return {
      payment: {
        mode: 'online',
        method: 'upi',
        label: `UPI (${state.upiApp})`,
        detail: 'Instant UPI verification',
        status: 'pending_online',
      },
    };
  }

  if (state.method === 'card') {
    const digits = state.cardNumber.replace(/\D/g, '');
    if (!state.cardName.trim()) {
      return { error: 'Enter the cardholder name.' };
    }
    if (digits.length < 13 || digits.length > 16) {
      return { error: 'Enter a valid card number.' };
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(state.cardExpiry.trim())) {
      return { error: 'Enter card expiry in MM/YY format.' };
    }
    const cvvDigits = state.cardCvv.replace(/\D/g, '');
    if (cvvDigits.length < 3 || cvvDigits.length > 4) {
      return { error: 'Enter a valid 3 or 4 digit CVV.' };
    }
    const network = detectCardNetwork(digits);
    const last4 = digits.slice(-4);
    // Never persist raw card numbers or CVV anywhere—store only the masked summary.
    return {
      payment: {
        mode: 'online',
        method: 'card',
        label: `${network} Card`,
        detail: `Ending in ${last4}`,
        status: 'pending_online',
      },
    };
  }

  if (state.method === 'netbanking') {
    return {
      payment: {
        mode: 'online',
        method: 'netbanking',
        label: 'Net Banking',
        detail: state.bank,
        status: 'pending_online',
      },
    };
  }

  if (state.method === 'wallet') {
    return {
      payment: {
        mode: 'online',
        method: 'wallet',
        label: 'Digital Wallet',
        detail: state.walletApp,
        status: 'pending_online',
      },
    };
  }

  const plan = EMI_PLANS.find((p) => p.months === state.emiMonths) || EMI_PLANS[0];
  const perMonth = monthlyEmi(totalAmount, plan.months, plan.rate);
  return {
    payment: {
      mode: 'online',
      method: 'emi',
      label: `EMI (${plan.months} months)`,
      detail: `${formatMoney(perMonth)}/mo · ${plan.note}`,
      status: 'pending_online',
    },
  };
}

function SampleUpiQr() {
  // Deterministic decorative QR matrix for instant visual scan preview (no external images).
  const size = 21;
  const isFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  const finderCell = (lr: number, lc: number) => {
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  const cells: { r: number; c: number }[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let on = false;
      if (r < 7 && c < 7) on = finderCell(r, c);
      else if (r < 7 && c >= size - 7) on = finderCell(r, c - (size - 7));
      else if (r >= size - 7 && c < 7) on = finderCell(r - (size - 7), c);
      else if (!isFinder(r, c)) {
        const hash = (r * 31 + c * 17 + r * c * 7) % 11;
        on = hash === 0 || hash === 2 || hash === 3 || hash === 6 || hash === 8;
      }
      if (on) cells.push({ r, c });
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-32 h-32 rounded-lg bg-[#F5F0E8] p-2 border border-[#C6A989]"
      role="img"
      aria-label="Sample UPI QR code"
    >
      {cells.map(({ r, c }) => (
        <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#3C2415" />
      ))}
    </svg>
  );
}

interface PaymentMethodSelectorProps {
  value: PaymentSelectionState;
  onChange: (next: PaymentSelectionState) => void;
  totalAmount: number;
  allowCod?: boolean;
}

export function PaymentMethodSelector({
  value,
  onChange,
  totalAmount,
  allowCod = true,
}: PaymentMethodSelectorProps) {
  const [showOtherBanks, setShowOtherBanks] = useState(false);

  const patch = (partial: Partial<PaymentSelectionState>) => onChange({ ...value, ...partial });

  const onlineTabs: {
    id: Exclude<OrderPaymentMethod, 'cod'>;
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'upi', label: 'UPI', icon: <Smartphone className="w-4 h-4" /> },
    { id: 'card', label: 'Card', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'netbanking', label: 'Net Banking', icon: <Building2 className="w-4 h-4" /> },
    { id: 'wallet', label: 'Wallets', icon: <Wallet className="w-4 h-4" /> },
    { id: 'emi', label: 'EMI', icon: <CalendarClock className="w-4 h-4" /> },
  ];

  const cardDigits = value.cardNumber.replace(/\D/g, '');
  const detectedNetwork = cardDigits.length >= 2 ? detectCardNetwork(cardDigits) : '';

  return (
    <div className="space-y-4">
      {/* Top-level choice: Online Payment vs Cash on Delivery */}
      <div className={`grid gap-3 ${allowCod ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
        <button
          type="button"
          onClick={() => patch({ mode: 'online' })}
          aria-pressed={value.mode === 'online'}
          className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer ${
            value.mode === 'online'
              ? 'border-[#3C2415] bg-[#DDD9CE]/55 ring-1 ring-[#3C2415]'
              : 'border-[#C6A989] bg-[#F5F0E8] hover:border-[#3C2415]'
          }`}
        >
          <span
            className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
              value.mode === 'online' ? 'border-[#3C2415]' : 'border-[#C6A989]'
            }`}
          >
            {value.mode === 'online' && <span className="w-2 h-2 rounded-full bg-[#3C2415]" />}
          </span>
          <div>
            <strong className="block text-sm font-semibold text-[#292522]">Online payment</strong>
            <span className="text-xs text-[#6E5643]">UPI, Cards, Net Banking, Wallets &amp; EMI</span>
          </div>
        </button>

        {allowCod && (
          <button
            type="button"
            onClick={() => patch({ mode: 'cod' })}
            aria-pressed={value.mode === 'cod'}
            className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer ${
              value.mode === 'cod'
                ? 'border-[#3C2415] bg-[#DDD9CE]/55 ring-1 ring-[#3C2415]'
                : 'border-[#C6A989] bg-[#F5F0E8] hover:border-[#3C2415]'
            }`}
          >
            <span
              className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                value.mode === 'cod' ? 'border-[#3C2415]' : 'border-[#C6A989]'
              }`}
            >
              {value.mode === 'cod' && <span className="w-2 h-2 rounded-full bg-[#3C2415]" />}
            </span>
            <div>
              <strong className="block text-sm font-semibold text-[#292522]">Cash on Delivery</strong>
              <span className="text-xs text-[#6E5643]">Pay with cash or UPI when your order arrives</span>
            </div>
          </button>
        )}
      </div>

      {/* Online Payment Channels */}
      {value.mode === 'online' ? (
        <div className="border border-[#C6A989]/80 rounded-xl overflow-hidden bg-[#F5F0E8]">
          <div className="flex flex-wrap border-b border-[#C6A989]/70 bg-[#DDD9CE]/35" role="tablist">
            {onlineTabs.map((tab) => {
              const active = value.method === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => patch({ method: tab.id })}
                  className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap border-b-2 ${
                    active
                      ? 'border-[#3C2415] text-[#3C2415] bg-[#F5F0E8]'
                      : 'border-transparent text-[#6E5643] hover:text-[#292522]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-4 sm:p-5 space-y-4">
            {/* UPI */}
            {value.method === 'upi' && (
              <div className="space-y-4">
                <div className="flex gap-2 text-xs">
                  {(
                    [
                      ['app', 'UPI App'],
                      ['id', 'Enter UPI ID'],
                      ['qr', 'Scan QR'],
                    ] as const
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => patch({ upiMode: mode })}
                      className={`px-3 py-1.5 rounded-lg border font-medium cursor-pointer transition-colors ${
                        value.upiMode === mode
                          ? 'bg-[#3C2415] text-[#F5F0E8] border-[#3C2415]'
                          : 'bg-[#F5F0E8] text-[#292522] border-[#C6A989] hover:border-[#3C2415]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {value.upiMode === 'app' && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {UPI_APPS.map((app) => {
                      const active = value.upiApp === app;
                      return (
                        <button
                          key={app}
                          type="button"
                          onClick={() => patch({ upiApp: app })}
                          className={`px-3 py-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? 'border-[#3C2415] bg-[#DDD9CE]/60 text-[#3C2415] ring-1 ring-[#3C2415]'
                              : 'border-[#C6A989] bg-[#F5F0E8] text-[#292522] hover:border-[#3C2415]'
                          }`}
                        >
                          {app}
                        </button>
                      );
                    })}
                  </div>
                )}

                {value.upiMode === 'id' && (
                  <label className="grid gap-1.5 text-xs font-semibold text-[#292522]">
                    UPI ID
                    <input
                      type="text"
                      value={value.upiId}
                      onChange={(e) => patch({ upiId: e.target.value })}
                      placeholder="yourname@okhdfcbank"
                      className="border border-[#C6A989] rounded-lg px-3 py-2.5 text-sm font-normal bg-[#F5F0E8] outline-none focus:border-[#3C2415]"
                    />
                    <span className="text-[11px] font-normal text-[#6E5643]">
                      Supports @okaxis, @okhdfcbank, @okicici, @ybl, @paytm and all UPI handles.
                    </span>
                  </label>
                )}

                {value.upiMode === 'qr' && (
                  <div className="flex flex-col sm:flex-row items-center gap-4 p-3 rounded-xl bg-[#DDD9CE]/40 border border-[#C6A989]/60">
                    <SampleUpiQr />
                    <div className="space-y-1 text-center sm:text-left">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3C2415]">
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Scan with any UPI app</span>
                      </div>
                      <p className="text-xs text-[#6E5643] max-w-[30ch]">
                        Open Google Pay, PhonePe, Paytm, or BHIM to complete your payment of{' '}
                        <strong className="text-[#292522] tabular-nums">{formatMoney(totalAmount)}</strong>.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Card */}
            {value.method === 'card' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="sm:col-span-2 grid gap-1 text-xs font-semibold">
                  Name on card
                  <input
                    type="text"
                    autoComplete="cc-name"
                    value={value.cardName}
                    onChange={(e) => patch({ cardName: e.target.value })}
                    placeholder="Full name as printed on card"
                    className="border border-[#C6A989] rounded-lg px-3 py-2.5 text-sm font-normal bg-[#F5F0E8] outline-none focus:border-[#3C2415]"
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
                    value={value.cardNumber}
                    onChange={(e) => patch({ cardNumber: formatCardDigits(e.target.value) })}
                    placeholder="4111 2222 3333 4444"
                    className="border border-[#C6A989] rounded-lg px-3 py-2.5 text-sm font-normal tabular-nums bg-[#F5F0E8] outline-none focus:border-[#3C2415]"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold">
                  Expiry (MM/YY)
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    value={value.cardExpiry}
                    onChange={(e) => patch({ cardExpiry: formatExpiry(e.target.value) })}
                    placeholder="08/29"
                    className="border border-[#C6A989] rounded-lg px-3 py-2.5 text-sm font-normal tabular-nums bg-[#F5F0E8] outline-none focus:border-[#3C2415]"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold">
                  CVV
                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    maxLength={4}
                    value={value.cardCvv}
                    onChange={(e) => patch({ cardCvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                    placeholder="123"
                    className="border border-[#C6A989] rounded-lg px-3 py-2.5 text-sm font-normal tabular-nums bg-[#F5F0E8] outline-none focus:border-[#3C2415]"
                  />
                </label>
                <p className="sm:col-span-2 text-[11px] text-[#6E5643]">
                  Card details are validated locally for this demo and are never saved.
                </p>
              </div>
            )}

            {/* Net Banking */}
            {value.method === 'netbanking' && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#292522]">Popular banks</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {POPULAR_BANKS.map((bank) => {
                    const active = value.bank === bank;
                    return (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => patch({ bank })}
                        className={`px-3 py-2.5 rounded-xl border text-xs font-medium text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#3C2415] bg-[#DDD9CE]/60 text-[#3C2415] font-semibold ring-1 ring-[#3C2415]'
                            : 'border-[#C6A989] bg-[#F5F0E8] text-[#292522] hover:border-[#3C2415]'
                        }`}
                      >
                        {bank}
                      </button>
                    );
                  })}
                </div>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowOtherBanks((prev) => !prev)}
                    className="text-xs font-medium text-[#6E5643] underline underline-offset-4 hover:text-[#292522] cursor-pointer"
                  >
                    {showOtherBanks ? 'Hide other banks' : 'Choose another bank'}
                  </button>
                  {showOtherBanks && (
                    <select
                      value={value.bank}
                      onChange={(e) => patch({ bank: e.target.value })}
                      className="mt-2 w-full border border-[#C6A989] bg-[#F5F0E8] rounded-lg px-3 py-2.5 text-sm text-[#292522] outline-none focus:border-[#3C2415]"
                    >
                      {[...POPULAR_BANKS, ...OTHER_BANKS].map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            )}

            {/* Wallets */}
            {value.method === 'wallet' && (
              <div className="grid grid-cols-2 gap-2.5">
                {WALLETS.map((wallet) => {
                  const active = value.walletApp === wallet;
                  return (
                    <button
                      key={wallet}
                      type="button"
                      onClick={() => patch({ walletApp: wallet })}
                      className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'border-[#3C2415] bg-[#DDD9CE]/60 text-[#3C2415] ring-1 ring-[#3C2415]'
                          : 'border-[#C6A989] bg-[#F5F0E8] text-[#292522] hover:border-[#3C2415]'
                      }`}
                    >
                      <Wallet className="w-4 h-4 shrink-0" />
                      <span>{wallet}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* EMI */}
            {value.method === 'emi' && (
              <div className="space-y-2.5">
                {EMI_PLANS.map((plan) => {
                  const active = value.emiMonths === plan.months;
                  const emiAmount = monthlyEmi(totalAmount, plan.months, plan.rate);
                  return (
                    <button
                      key={plan.months}
                      type="button"
                      onClick={() => patch({ emiMonths: plan.months })}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#3C2415] bg-[#DDD9CE]/60 ring-1 ring-[#3C2415]'
                          : 'border-[#C6A989] bg-[#F5F0E8] hover:border-[#3C2415]'
                      }`}
                    >
                      <div>
                        <strong className="block text-sm font-semibold text-[#292522]">
                          {plan.months} monthly installments
                        </strong>
                        <span className="text-xs text-[#6E5643]">{plan.note}</span>
                      </div>
                      <span className="text-sm font-semibold text-[#3C2415] tabular-nums">
                        {formatMoney(emiAmount)}/mo
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="pt-2 border-t border-[#C6A989]/60 flex items-center gap-2 text-[11px] text-[#6E5643]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#74764A] shrink-0" />
              <span>
                Online orders are only placed after verified Razorpay payment confirmation. Otherwise choose Cash on
                Delivery.
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-[#DDD9CE]/45 border border-[#C6A989]/80 text-sm">
          <Banknote className="w-5 h-5 text-[#3C2415] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="block text-xs uppercase tracking-[0.06em] font-semibold text-[#292522]">
              No extra COD fee
            </strong>
            <p className="text-xs text-[#6E5643]">
              Pay <strong className="text-[#292522] tabular-nums">{formatMoney(totalAmount)}</strong> in cash or by
              scanning the courier&apos;s UPI QR when your package arrives. You can also switch to online payment from
              your order page anytime.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
