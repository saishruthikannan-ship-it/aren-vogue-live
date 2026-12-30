import crypto from 'node:crypto';
import type { OrderPaymentMethod } from '../../src/types/store.ts';

function getRazorpayCredentials(): { keyId: string; keySecret: string } | null {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
  if (!keyId || !keySecret) return null;
  return { keyId, keySecret };
}

export function isRazorpayConfigured(): boolean {
  return Boolean(getRazorpayCredentials());
}

export function getRazorpayPublicKeyId(): string | null {
  return getRazorpayCredentials()?.keyId ?? null;
}

export interface RazorpayCreatedOrder {
  id: string;
  amount: number;
  currency: string;
  receipt?: string;
}

export async function createRazorpayOrder(params: {
  amountPaise: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayCreatedOrder> {
  const creds = getRazorpayCredentials();
  if (!creds) {
    throw new Error('Online payment gateway is not configured yet.');
  }

  const basicAuth = Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString('base64');
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: params.amountPaise,
      currency: 'INR',
      receipt: params.receipt.slice(0, 40),
      notes: params.notes || {},
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    console.error('[Razorpay] order creation failed:', response.status, errText);
    throw new Error('Could not initialize online payment with the gateway.');
  }

  const data = (await response.json()) as { id?: string; amount?: number; currency?: string; receipt?: string };
  if (!data.id || typeof data.amount !== 'number') {
    throw new Error('Payment gateway returned an invalid order response.');
  }
  return {
    id: data.id,
    amount: data.amount,
    currency: data.currency || 'INR',
    receipt: data.receipt,
  };
}

export function verifyRazorpaySignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const creds = getRazorpayCredentials();
  if (!creds) return false;
  if (!params.orderId || !params.paymentId || !params.signature) return false;

  const expectedHex = crypto
    .createHmac('sha256', creds.keySecret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedHex, 'utf8');
  const actualBuf = Buffer.from(params.signature.trim(), 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export interface RazorpayVerifiedPayment {
  id: string;
  orderId: string;
  amount: number;
  currency: string;
  status: string;
  method: OrderPaymentMethod;
  label: string;
  detail: string;
}

function mapRazorpayMethod(raw: Record<string, unknown>): {
  method: OrderPaymentMethod;
  label: string;
  detail: string;
} {
  const rawMethod = typeof raw.method === 'string' ? raw.method.toLowerCase() : '';
  if (rawMethod === 'upi') {
    const vpa = typeof raw.vpa === 'string' ? raw.vpa : '';
    return { method: 'upi', label: 'UPI', detail: vpa || 'Verified UPI payment' };
  }
  if (rawMethod === 'card') {
    const card = (raw.card as Record<string, unknown> | undefined) || {};
    const network = typeof card.network === 'string' ? card.network : 'Card';
    const last4 = typeof card.last4 === 'string' ? card.last4 : '';
    return {
      method: 'card',
      label: `${network} Card`,
      detail: last4 ? `Ending in ${last4}` : 'Verified card payment',
    };
  }
  if (rawMethod === 'netbanking') {
    const bank = typeof raw.bank === 'string' ? raw.bank : '';
    return { method: 'netbanking', label: 'Net Banking', detail: bank || 'Verified bank transfer' };
  }
  if (rawMethod === 'wallet') {
    const wallet = typeof raw.wallet === 'string' ? raw.wallet : '';
    return { method: 'wallet', label: 'Digital Wallet', detail: wallet || 'Verified wallet payment' };
  }
  if (rawMethod === 'emi') {
    return { method: 'emi', label: 'EMI', detail: 'Verified EMI payment' };
  }
  return { method: 'card', label: 'Online Payment', detail: 'Verified via Razorpay' };
}

export async function fetchAndVerifyRazorpayPayment(params: {
  paymentId: string;
  expectedOrderId: string;
  expectedAmountPaise: number;
}): Promise<RazorpayVerifiedPayment> {
  const creds = getRazorpayCredentials();
  if (!creds) {
    throw new Error('Online payment gateway is not configured yet.');
  }

  const basicAuth = Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString('base64');
  const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(params.paymentId)}`, {
    method: 'GET',
    headers: {
      Authorization: `Basic ${basicAuth}`,
    },
  });

  if (!response.ok) {
    console.error('[Razorpay] payment fetch failed:', response.status);
    throw new Error('Could not verify payment status with the gateway.');
  }

  const data = (await response.json()) as Record<string, unknown>;
  const status = typeof data.status === 'string' ? data.status.toLowerCase() : '';
  const orderId = typeof data.order_id === 'string' ? data.order_id : '';
  const amount = typeof data.amount === 'number' ? data.amount : -1;
  const currency = typeof data.currency === 'string' ? data.currency.toUpperCase() : '';

  if (orderId !== params.expectedOrderId) {
    throw new Error('Payment does not match the order being placed.');
  }
  if (currency !== 'INR' || amount !== params.expectedAmountPaise) {
    throw new Error('Paid amount does not match the order total.');
  }
  if (status !== 'captured' && status !== 'authorized') {
    throw new Error(`Payment is not completed (status: ${status || 'unknown'}).`);
  }

  const mapped = mapRazorpayMethod(data);
  return {
    id: params.paymentId,
    orderId,
    amount,
    currency,
    status,
    ...mapped,
  };
}
