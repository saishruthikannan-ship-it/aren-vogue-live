import { authFetch } from '../lib/firebase';
import type {
  Address,
  CartItem,
  CategoryItem,
  OrderPayment,
  Product,
  ReturnRequest,
  SavedPaymentMethod,
  StoreOrder,
  UserProfile,
} from '../types/store';

export interface ApiResponse<T = Record<string, unknown>> {
  ok: boolean;
  status: number;
  data: T & { success?: boolean; message?: string };
}

export interface AuthUserProfile extends UserProfile {
  id: number;
  uid: string;
  role: string;
}

async function request<T>(
  path: string,
  options: { method?: string; body?: unknown; auth?: boolean } = {}
): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  try {
    const fetcher = options.auth ? authFetch : fetch;
    const res = await fetcher(`/api${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
    const text = await res.text();
    let parsed: Record<string, unknown> = {};
    if (text) {
      try {
        parsed = JSON.parse(text) as Record<string, unknown>;
      } catch {
        parsed = { message: 'Unexpected response from server.' };
      }
    }
    return {
      ok: res.ok,
      status: res.status,
      data: parsed as T & { success?: boolean; message?: string },
    };
  } catch {
    return {
      ok: false,
      status: 0,
      data: {
        success: false,
        message: 'Could not reach the server. Please check your connection.',
      } as T & { success?: boolean; message?: string },
    };
  }
}

export const apiClient = {
  config: {
    status: () =>
      request<{ emailConfigured: boolean; paymentsConfigured: boolean; paymentProvider: 'razorpay' | null }>(
        '/config/status'
      ),
  },

  categories: {
    list: () => request<{ categories: CategoryItem[] }>('/categories'),
  },

  products: {
    list: (params?: { category?: string; search?: string; tag?: string }) => {
      const qs = new URLSearchParams();
      if (params?.category) qs.set('category', params.category);
      if (params?.search) qs.set('search', params.search);
      if (params?.tag) qs.set('tag', params.tag);
      const query = qs.toString() ? `?${qs.toString()}` : '';
      return request<{ products: Product[] }>(`/products${query}`);
    },
    getBySlug: (slug: string) =>
      request<{ product: Product; variants: { id: number; color: string; size: string; stockQuantity: number }[] }>(
        `/products/${encodeURIComponent(slug)}`
      ),
  },

  auth: {
    sync: (sendAlert = false) =>
      request<{
        isNew: boolean;
        user: AuthUserProfile;
        emailAlert?: { sent: boolean; configured: boolean; message: string };
      }>('/auth/sync', { method: 'POST', body: { sendAlert }, auth: true }),
  },

  profile: {
    get: () => request<{ profile: AuthUserProfile }>('/profile', { auth: true }),
    update: (payload: UserProfile) =>
      request<{ profile: AuthUserProfile }>('/profile', { method: 'PUT', body: payload, auth: true }),
  },

  addresses: {
    list: () => request<{ addresses: Address[] }>('/addresses', { auth: true }),
    create: (payload: Omit<Address, 'id' | 'dbId'>) =>
      request<{ address: Address }>('/addresses', { method: 'POST', body: payload, auth: true }),
    update: (id: number, payload: Omit<Address, 'id' | 'dbId'>) =>
      request<{ address: Address }>(`/addresses/${encodeURIComponent(String(id))}`, {
        method: 'PUT',
        body: payload,
        auth: true,
      }),
    setDefault: (id: number) =>
      request<{ addresses: Address[] }>(`/addresses/${encodeURIComponent(String(id))}/default`, {
        method: 'PATCH',
        auth: true,
      }),
    remove: (id: number) =>
      request<{ addresses: Address[] }>(`/addresses/${encodeURIComponent(String(id))}`, {
        method: 'DELETE',
        auth: true,
      }),
  },

  paymentMethods: {
    list: () => request<{ methods: SavedPaymentMethod[] }>('/payment-methods', { auth: true }),
    create: (payload: Omit<SavedPaymentMethod, 'id' | 'dbId'>) =>
      request<{ method: SavedPaymentMethod }>('/payment-methods', { method: 'POST', body: payload, auth: true }),
    setDefault: (id: number) =>
      request<{ methods: SavedPaymentMethod[] }>(`/payment-methods/${encodeURIComponent(String(id))}/default`, {
        method: 'PATCH',
        auth: true,
      }),
    remove: (id: number) =>
      request<{ methods: SavedPaymentMethod[] }>(`/payment-methods/${encodeURIComponent(String(id))}`, {
        method: 'DELETE',
        auth: true,
      }),
  },

  cart: {
    get: () => request<{ items: CartItem[] }>('/cart', { auth: true }),
    add: (payload: { id: string; color: string; size: string; qty: number }) =>
      request<{ items: CartItem[] }>('/cart', { method: 'POST', body: payload, auth: true }),
    update: (cartItemId: number, payload: { qty: number; size?: string }) =>
      request<{ items: CartItem[] }>(`/cart/${encodeURIComponent(String(cartItemId))}`, {
        method: 'PATCH',
        body: payload,
        auth: true,
      }),
    remove: (cartItemId: number) =>
      request<{ items: CartItem[] }>(`/cart/${encodeURIComponent(String(cartItemId))}`, {
        method: 'DELETE',
        auth: true,
      }),
    clear: () => request<{ items: CartItem[] }>('/cart', { method: 'DELETE', auth: true }),
  },

  wishlist: {
    get: () => request<{ wishlist: string[] }>('/wishlist', { auth: true }),
    toggle: (id: string) =>
      request<{ added: boolean; wishlist: string[] }>('/wishlist/toggle', {
        method: 'POST',
        body: { id },
        auth: true,
      }),
  },

  orders: {
    list: () => request<{ orders: StoreOrder[] }>('/orders', { auth: true }),
    getByNumber: (orderNumber: string) =>
      request<{ order: StoreOrder; returns: ReturnRequest[] }>(`/orders/${encodeURIComponent(orderNumber)}`, {
        auth: true,
      }),
    create: (payload: {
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
      items: { id: string; color: string; size: string; qty: number }[];
      promoCode?: string;
      payment: OrderPayment;
    }) =>
      request<{ order: StoreOrder; emailAlert?: { sent: boolean; configured: boolean; message: string } }>(
        '/orders',
        { method: 'POST', body: payload, auth: true }
      ),
  },

  payments: {
    config: () => request<{ configured: boolean; provider: 'razorpay' | null }>('/payments/config'),
    createRazorpayOrder: (payload: {
      items: { id: string; color: string; size: string; qty: number }[];
      promoCode?: string;
    }) =>
      request<{ orderId: string; amount: number; currency: string; keyId: string; code?: string }>(
        '/payments/razorpay/create-order',
        { method: 'POST', body: payload, auth: true }
      ),
    verifyRazorpayOrder: (payload: {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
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
    }) =>
      request<{ order: StoreOrder; emailAlert?: { sent: boolean; configured: boolean; message: string } }>(
        '/payments/razorpay/verify-and-order',
        {
          method: 'POST',
          body: payload,
          auth: true,
        }
      ),
  },

  returns: {
    list: () => request<{ returns: ReturnRequest[] }>('/returns', { auth: true }),
    create: (payload: { orderNumber: string; orderItemIds: number[]; reason: string; method: string }) =>
      request<{
        returnRequest: ReturnRequest;
        emailAlert?: { sent: boolean; configured: boolean; message: string };
      }>('/returns', { method: 'POST', body: payload, auth: true }),
  },
};
