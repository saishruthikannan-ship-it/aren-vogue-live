import { apiClient } from './apiClient';
import type { OrderPayment, StoreOrder } from '../types/store';

export interface RazorpaySuccessPayload {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutInstance {
  open: () => void;
  on: (event: string, handler: (resp: { error?: { description?: string } }) => void) => void;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: { color?: string };
  modal?: { ondismiss?: () => void };
  handler: (response: RazorpaySuccessPayload) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayCheckoutInstance;
  }
}

export interface PaymentVerificationRequest {
  amount: number;
  currency?: string;
  draftPayment: OrderPayment;
  customerEmail?: string;
  orderId?: string;
}

export type PaymentVerificationResult =
  | { ok: true; payment: OrderPayment }
  | { ok: false; status: 'unconfigured' | 'failed' | 'cancelled' | 'pending'; message: string };

let razorpayScriptPromise: Promise<boolean> | null = null;

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise<boolean>((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      razorpayScriptPromise = null;
      resolve(false);
    };
    document.head.appendChild(script);
  });
  return razorpayScriptPromise;
}

export type RazorpayCheckoutResult =
  | { ok: true; order: StoreOrder }
  | { ok: false; status: 'unconfigured' | 'cancelled' | 'failed'; message: string };

export async function payWithRazorpay(params: {
  items: { id: string; color: string; size: string; qty: number }[];
  promoCode?: string;
  address: {
    name: string;
    email: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    pincode?: string;
    country?: string;
  };
}): Promise<RazorpayCheckoutResult> {
  const createRes = await apiClient.payments.createRazorpayOrder({
    items: params.items,
    promoCode: params.promoCode,
  });

  if (!createRes.ok) {
    if (createRes.status === 503 || createRes.data.code === 'PAYMENT_NOT_CONFIGURED') {
      return {
        ok: false,
        status: 'unconfigured',
        message:
          createRes.data.message ||
          'Online payments are not active yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings -> Secrets, or choose Cash on Delivery.',
      };
    }
    return {
      ok: false,
      status: 'failed',
      message: createRes.data.message || 'Could not start online payment. Please try again.',
    };
  }

  const { orderId, amount, currency, keyId } = createRes.data;
  if (!orderId || !keyId || !amount) {
    return {
      ok: false,
      status: 'failed',
      message: 'Payment gateway returned an invalid session. No payment was made.',
    };
  }

  const sdkReady = await loadRazorpayCheckoutScript();
  if (!sdkReady || !window.Razorpay) {
    return {
      ok: false,
      status: 'failed',
      message: 'Could not load the payment checkout window. Check your connection and try again.',
    };
  }

  const signedPayload = await new Promise<
    { ok: true; payload: RazorpaySuccessPayload } | { ok: false; status: 'cancelled' | 'failed'; message: string }
  >((resolve) => {
    let settled = false;
    const finish = (
      result:
        | { ok: true; payload: RazorpaySuccessPayload }
        | { ok: false; status: 'cancelled' | 'failed'; message: string }
    ) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const rzp = new window.Razorpay!({
      key: keyId,
      amount,
      currency: currency || 'INR',
      name: 'Aren Vogue',
      description: 'Secure Order Payment',
      order_id: orderId,
      prefill: {
        name: params.address.name,
        email: params.address.email,
        contact: params.address.phone,
      },
      theme: { color: '#3C2415' },
      modal: {
        ondismiss: () =>
          finish({
            ok: false,
            status: 'cancelled',
            message: 'Payment window was closed before completing payment. Your order was not placed.',
          }),
      },
      handler: (response: RazorpaySuccessPayload) => {
        finish({ ok: true, payload: response });
      },
    });

    rzp.on('payment.failed', (resp) => {
      finish({
        ok: false,
        status: 'failed',
        message: resp.error?.description || 'Payment failed or was declined. Your order was not placed.',
      });
    });

    rzp.open();
  });

  if (!signedPayload.ok) {
    return signedPayload;
  }

  const verifyRes = await apiClient.payments.verifyRazorpayOrder({
    razorpayOrderId: signedPayload.payload.razorpay_order_id,
    razorpayPaymentId: signedPayload.payload.razorpay_payment_id,
    razorpaySignature: signedPayload.payload.razorpay_signature,
    address: params.address,
  });

  if (!verifyRes.ok || !verifyRes.data.order) {
    return {
      ok: false,
      status: 'failed',
      message: verifyRes.data.message || 'Payment verification failed. Contact support if any amount was deducted.',
    };
  }

  return { ok: true, order: verifyRes.data.order };
}

export async function processOnlinePayment(
  _request: PaymentVerificationRequest
): Promise<PaymentVerificationResult> {
  return {
    ok: false,
    status: 'unconfigured',
    message:
      'Online payments must be completed through the secure Razorpay checkout window. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings -> Secrets, or choose Cash on Delivery.',
  };
}
