import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from '@firebase/auth';
import { DEMO_ADDRESSES, PRODUCTS, STORE_CONFIG, getEffectivePrice } from '../data/catalog';
import { auth, signOutFromFirebase } from '../lib/firebase';
import { apiClient, type AuthUserProfile } from '../services/apiClient';
import type {
  Address,
  CartItem,
  OrderPayment,
  Product,
  ReturnRequest,
  SavedPaymentMethod,
  StoreOrder,
  UserProfile,
} from '../types/store';

interface StoreTotals {
  sub: number;
  disc: number;
  ship: number;
  total: number;
  count: number;
}

interface CheckoutAddressInput {
  name: string;
  email: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  pincode?: string;
  country?: string;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  recent: string[];
  addresses: Address[];
  orders: StoreOrder[];
  returns: ReturnRequest[];
  promoOn: boolean;
  userEmail: string;
  profile: UserProfile;
  savedPayments: SavedPaymentMethod[];
  loginNotice: { sent: boolean; message: string } | null;
  toastMessage: string | null;
  totals: StoreTotals;
  authUser: AuthUserProfile | null;
  authLoading: boolean;
  isAuthenticated: boolean;
  refreshAccountData: () => Promise<void>;
  showToast: (msg: string) => void;
  addToCart: (product: Product, color: string, size: string, qty: number) => void;
  updateCartQty: (index: number, delta: number) => void;
  updateCartSize: (index: number, size: string) => void;
  removeFromCart: (index: number) => void;
  toggleWishlist: (id: string) => boolean;
  recordRecent: (slug: string) => void;
  applyPromo: (code: string) => boolean;
  removePromo: () => void;
  placeOrder: (payment: OrderPayment, address: CheckoutAddressInput) => Promise<{ ok: true; order: StoreOrder } | { ok: false; message: string }>;
  recordPlacedOrder: (order: StoreOrder) => void;
  updateOrderPayment: (orderId: string, payment: OrderPayment) => void;
  markOrderSeen: (orderId: string) => void;
  saveAddress: (addr: Address) => Promise<{ ok: boolean; message?: string }>;
  deleteAddress: (id: string) => Promise<void>;
  setDefaultAddress: (id: string) => Promise<void>;
  savePaymentMethod: (method: SavedPaymentMethod) => Promise<{ ok: boolean; message?: string }>;
  deletePaymentMethod: (id: string) => Promise<void>;
  setDefaultPaymentMethod: (id: string) => Promise<void>;
  updateProfile: (next: UserProfile) => Promise<{ ok: boolean; message?: string }>;
  setLoginNotice: (notice: { sent: boolean; message: string } | null) => void;
  logout: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

const EMPTY_PROFILE: UserProfile = {
  fullName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  orderUpdatesEmail: true,
  orderUpdatesSms: true,
  marketingEmails: false,
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => loadStorage('store.cart', []));
  const [wishlist, setWishlist] = useState<string[]>(() => loadStorage('store.wish', []));
  const [recent, setRecent] = useState<string[]>(() => loadStorage<string[]>('store.recent', []).slice(0, 3));
  const [addresses, setAddresses] = useState<Address[]>(() => loadStorage('store.addr', DEMO_ADDRESSES));
  const [orders, setOrders] = useState<StoreOrder[]>(() => loadStorage('store.orders', []));
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [promoOn, setPromoOn] = useState<boolean>(() => loadStorage('store.promo', false));
  const [savedPayments, setSavedPayments] = useState<SavedPaymentMethod[]>(() =>
    loadStorage<SavedPaymentMethod[]>('store.payments', [])
  );
  const [profile, setProfile] = useState<UserProfile>(() =>
    loadStorage<UserProfile>('store.profile', EMPTY_PROFILE)
  );
  const [loginNotice, setLoginNotice] = useState<{ sent: boolean; message: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  const isAuthenticated = Boolean(authUser);
  const cartRef = useRef(cart);
  const syncedUidRef = useRef<string | null>(null);
  cartRef.current = cart;

  const refreshAccountData = useCallback(async () => {
    const [profRes, addrRes, pmRes, cartRes, wishRes, ordRes, retRes] = await Promise.all([
      apiClient.profile.get(),
      apiClient.addresses.list(),
      apiClient.paymentMethods.list(),
      apiClient.cart.get(),
      apiClient.wishlist.get(),
      apiClient.orders.list(),
      apiClient.returns.list(),
    ]);

    if (profRes.ok && profRes.data.profile) {
      const p = profRes.data.profile;
      setAuthUser(p);
      setProfile({
        fullName: p.fullName || '',
        email: p.email || '',
        phone: p.phone || '',
        dateOfBirth: p.dateOfBirth || '',
        orderUpdatesEmail: Boolean(p.orderUpdatesEmail),
        orderUpdatesSms: Boolean(p.orderUpdatesSms),
        marketingEmails: Boolean(p.marketingEmails),
      });
    }
    if (addrRes.ok && Array.isArray(addrRes.data.addresses)) {
      setAddresses(addrRes.data.addresses);
    }
    if (pmRes.ok && Array.isArray(pmRes.data.methods)) {
      setSavedPayments(pmRes.data.methods);
    }
    if (cartRes.ok && Array.isArray(cartRes.data.items)) {
      setCart(cartRes.data.items);
    }
    if (wishRes.ok && Array.isArray(wishRes.data.wishlist)) {
      setWishlist(wishRes.data.wishlist);
    }
    if (ordRes.ok && Array.isArray(ordRes.data.orders)) {
      setOrders(ordRes.data.orders);
    }
    if (retRes.ok && Array.isArray(retRes.data.returns)) {
      setReturns(retRes.data.returns);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
      if (!fbUser) {
        syncedUidRef.current = null;
        setAuthUser(null);
        setReturns([]);
        setAuthLoading(false);
        return;
      }

      if (syncedUidRef.current === fbUser.uid) {
        setAuthLoading(false);
        return;
      }

      syncedUidRef.current = fbUser.uid;
      setAuthLoading(true);
      try {
        const guestItems = cartRef.current.filter((item) => !item.cartItemId);
        const shouldSendAlert = sessionStorage.getItem('av.loginAlertSent') !== fbUser.uid;
        const syncRes = await apiClient.auth.sync(shouldSendAlert);

        if (syncRes.ok && syncRes.data.user) {
          if (shouldSendAlert) {
            try {
              sessionStorage.setItem('av.loginAlertSent', fbUser.uid);
            } catch {
              // ignore storage errors
            }
          }
          if (syncRes.data.emailAlert?.sent) {
            setLoginNotice({ sent: true, message: syncRes.data.emailAlert.message });
            setToastMessage('Sign-in confirmation email sent');
          } else if (syncRes.data.emailAlert?.configured) {
            setLoginNotice({ sent: false, message: syncRes.data.emailAlert.message });
          } else {
            setLoginNotice(null);
          }

          setAuthUser(syncRes.data.user);

          if (guestItems.length > 0) {
            await Promise.all(
              guestItems.map((it) =>
                apiClient.cart.add({
                  id: it.id,
                  color: it.color,
                  size: it.size,
                  qty: it.qty,
                })
              )
            );
          }

          await refreshAccountData();
        }
      } catch {
        // Keep user browsing gracefully if network hiccups occur.
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, [refreshAccountData]);

  // Persist guest preferences locally; authenticated state is persisted in PostgreSQL.
  useEffect(() => {
    if (!isAuthenticated) saveStorage('store.cart', cart);
  }, [cart, isAuthenticated]);
  useEffect(() => {
    if (!isAuthenticated) saveStorage('store.wish', wishlist);
  }, [wishlist, isAuthenticated]);
  useEffect(() => saveStorage('store.recent', recent), [recent]);
  useEffect(() => {
    if (!isAuthenticated) saveStorage('store.addr', addresses);
  }, [addresses, isAuthenticated]);
  useEffect(() => {
    if (!isAuthenticated) saveStorage('store.orders', orders);
  }, [orders, isAuthenticated]);
  useEffect(() => saveStorage('store.promo', promoOn), [promoOn]);
  useEffect(() => {
    if (!isAuthenticated) saveStorage('store.payments', savedPayments);
  }, [savedPayments, isAuthenticated]);
  useEffect(() => {
    if (!isAuthenticated) saveStorage('store.profile', profile);
  }, [profile, isAuthenticated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const totals = useMemo<StoreTotals>(() => {
    const sub = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const disc = promoOn ? Math.round((sub * STORE_CONFIG.promo.percentOff) / 100) : 0;
    const ship = cart.length === 0 || sub >= STORE_CONFIG.freeShippingAbove ? 0 : STORE_CONFIG.shippingFee;
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    return {
      sub,
      disc,
      ship,
      total: Math.max(0, sub - disc + ship),
      count,
    };
  }, [cart, promoOn]);

  const addToCart = useCallback(
    (product: Product, color: string, size: string, qty: number) => {
      if (isAuthenticated) {
        void (async () => {
          const res = await apiClient.cart.add({ id: product.id, color, size, qty });
          if (res.ok && Array.isArray(res.data.items)) {
            setCart(res.data.items);
            showToast('Added to your bag');
          } else {
            showToast(res.data.message || 'Could not update your bag.');
          }
        })();
        return;
      }

      setCart((prev) => {
        const idx = prev.findIndex((item) => item.id === product.id && item.color === color && item.size === size);
        if (idx > -1) {
          const next = prev.slice();
          next[idx] = { ...next[idx], qty: Math.min(10, next[idx].qty + qty) };
          return next;
        }
        return [
          ...prev,
          {
            id: product.id,
            slug: product.slug,
            name: product.name,
            price: getEffectivePrice(product),
            image: product.images[0] || '',
            color,
            size,
            qty,
          },
        ];
      });
      showToast('Added to your bag');
    },
    [isAuthenticated, showToast]
  );

  const updateCartQty = useCallback(
    (index: number, delta: number) => {
      const target = cartRef.current[index];
      if (!target) return;
      const newQty = target.qty + delta;

      if (isAuthenticated && target.cartItemId) {
        void (async () => {
          const res =
            newQty < 1
              ? await apiClient.cart.remove(target.cartItemId!)
              : await apiClient.cart.update(target.cartItemId!, { qty: Math.min(10, newQty) });
          if (res.ok && Array.isArray(res.data.items)) {
            setCart(res.data.items);
          }
        })();
        return;
      }

      setCart((prev) => {
        const next = prev.slice();
        const item = next[index];
        if (!item) return prev;
        if (newQty < 1) {
          next.splice(index, 1);
        } else {
          next[index] = { ...item, qty: Math.min(10, newQty) };
        }
        return next;
      });
    },
    [isAuthenticated]
  );

  const updateCartSize = useCallback(
    (index: number, size: string) => {
      const target = cartRef.current[index];
      if (!target) return;

      if (isAuthenticated && target.cartItemId) {
        void (async () => {
          const res = await apiClient.cart.update(target.cartItemId!, { qty: target.qty, size });
          if (res.ok && Array.isArray(res.data.items)) {
            setCart(res.data.items);
          }
        })();
        return;
      }

      setCart((prev) => {
        const next = prev.slice();
        if (!next[index]) return prev;
        next[index] = { ...next[index], size };
        return next;
      });
    },
    [isAuthenticated]
  );

  const removeFromCart = useCallback(
    (index: number) => {
      const target = cartRef.current[index];
      if (!target) return;

      if (isAuthenticated && target.cartItemId) {
        void (async () => {
          const res = await apiClient.cart.remove(target.cartItemId!);
          if (res.ok && Array.isArray(res.data.items)) {
            setCart(res.data.items);
          }
        })();
        return;
      }

      setCart((prev) => prev.filter((_, i) => i !== index));
    },
    [isAuthenticated]
  );

  const toggleWishlist = useCallback(
    (id: string) => {
      const willAdd = !wishlist.includes(id);
      const product = PRODUCTS.find((p) => p.id === id);

      if (isAuthenticated) {
        void (async () => {
          const res = await apiClient.wishlist.toggle(id);
          if (res.ok && Array.isArray(res.data.wishlist)) {
            setWishlist(res.data.wishlist);
            showToast(res.data.added ? `Saved ${product?.name || 'item'} to wishlist` : 'Removed from wishlist');
          }
        })();
        return willAdd;
      }

      setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
      showToast(willAdd ? `Saved ${product?.name || 'item'} to wishlist` : 'Removed from wishlist');
      return willAdd;
    },
    [isAuthenticated, showToast, wishlist]
  );

  const recordRecent = useCallback((slug: string) => {
    setRecent((prev) => [slug, ...prev.filter((s) => s !== slug)].slice(0, 3));
  }, []);

  const applyPromo = useCallback((code: string) => {
    if (code.trim().toUpperCase() === STORE_CONFIG.promo.code) {
      setPromoOn(true);
      return true;
    }
    return false;
  }, []);

  const removePromo = useCallback(() => {
    setPromoOn(false);
  }, []);

  const placeOrder = useCallback(
    async (
      payment: OrderPayment,
      address: CheckoutAddressInput
    ): Promise<{ ok: true; order: StoreOrder } | { ok: false; message: string }> => {
      if (!isAuthenticated) {
        return {
          ok: false,
          message: 'Please sign in with Google to place your order and save it to your account.',
        };
      }

      const res = await apiClient.orders.create({
        address,
        items: cartRef.current.map((it) => ({
          id: it.id,
          color: it.color,
          size: it.size,
          qty: it.qty,
        })),
        promoCode: promoOn ? STORE_CONFIG.promo.code : undefined,
        payment,
      });

      if (!res.ok || !res.data.order) {
        return { ok: false, message: res.data.message || 'Could not place your order. Please try again.' };
      }

      const placed: StoreOrder = { ...res.data.order, fresh: true };
      setOrders((prev) => [placed, ...prev.filter((o) => o.id !== placed.id)]);
      setCart([]);
      setPromoOn(false);
      if (res.data.emailAlert?.sent) {
        setToastMessage(res.data.emailAlert.message);
      }
      return { ok: true, order: placed };
    },
    [isAuthenticated, promoOn]
  );

  const recordPlacedOrder = useCallback((order: StoreOrder) => {
    const placed: StoreOrder = { ...order, fresh: true };
    setOrders((prev) => [placed, ...prev.filter((o) => o.id !== placed.id)]);
    setCart([]);
    setPromoOn(false);
  }, []);

  const updateOrderPayment = useCallback((orderId: string, payment: OrderPayment) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, payment } : o)));
  }, []);

  const markOrderSeen = useCallback((orderId: string) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId && o.fresh ? { ...o, fresh: false } : o)));
  }, []);

  const saveAddress = useCallback(
    async (addr: Address): Promise<{ ok: boolean; message?: string }> => {
      if (isAuthenticated) {
        const payload = {
          label: addr.label || 'Home',
          isDefault: addr.isDefault,
          name: addr.name,
          line1: addr.line1,
          line2: addr.line2 || '',
          city: addr.city,
          state: addr.state || '',
          pincode: addr.pincode || '',
          country: addr.country || 'India',
          phone: addr.phone,
        };
        const res = addr.dbId
          ? await apiClient.addresses.update(addr.dbId, payload)
          : await apiClient.addresses.create(payload);
        if (!res.ok) return { ok: false, message: res.data.message || 'Could not save address.' };
        const listRes = await apiClient.addresses.list();
        if (listRes.ok && Array.isArray(listRes.data.addresses)) setAddresses(listRes.data.addresses);
        return { ok: true };
      }

      setAddresses((prev) => {
        const exists = prev.some((a) => a.id === addr.id);
        let next = exists ? prev.map((a) => (a.id === addr.id ? addr : a)) : [...prev, addr];
        if (addr.isDefault || next.length === 1) {
          next = next.map((a) => ({ ...a, isDefault: a.id === addr.id }));
        }
        return next;
      });
      return { ok: true };
    },
    [isAuthenticated]
  );

  const deleteAddress = useCallback(
    async (id: string) => {
      const target = addresses.find((a) => a.id === id);
      if (isAuthenticated && target?.dbId) {
        const res = await apiClient.addresses.remove(target.dbId);
        if (res.ok && Array.isArray(res.data.addresses)) {
          setAddresses(res.data.addresses);
        }
        return;
      }
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    },
    [addresses, isAuthenticated]
  );

  const setDefaultAddress = useCallback(
    async (id: string) => {
      const target = addresses.find((a) => a.id === id);
      if (isAuthenticated && target?.dbId) {
        const res = await apiClient.addresses.setDefault(target.dbId);
        if (res.ok && Array.isArray(res.data.addresses)) {
          setAddresses(res.data.addresses);
        }
        return;
      }
      setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    },
    [addresses, isAuthenticated]
  );

  const savePaymentMethod = useCallback(
    async (method: SavedPaymentMethod): Promise<{ ok: boolean; message?: string }> => {
      if (isAuthenticated) {
        const res = await apiClient.paymentMethods.create({
          type: method.type,
          label: method.label,
          detail: method.detail,
          holderName: method.holderName,
          isDefault: method.isDefault,
        });
        if (!res.ok) return { ok: false, message: res.data.message || 'Could not save payment method.' };
        const listRes = await apiClient.paymentMethods.list();
        if (listRes.ok && Array.isArray(listRes.data.methods)) setSavedPayments(listRes.data.methods);
        return { ok: true };
      }

      setSavedPayments((prev) => {
        const exists = prev.some((m) => m.id === method.id);
        let next = exists
          ? prev.map((m) => (m.id === method.id ? method : m))
          : [...prev, { ...method, isDefault: prev.length === 0 ? true : method.isDefault }];
        if (method.isDefault) {
          next = next.map((m) => ({ ...m, isDefault: m.id === method.id }));
        }
        return next;
      });
      return { ok: true };
    },
    [isAuthenticated]
  );

  const deletePaymentMethod = useCallback(
    async (id: string) => {
      const target = savedPayments.find((m) => m.id === id);
      if (isAuthenticated && target?.dbId) {
        const res = await apiClient.paymentMethods.remove(target.dbId);
        if (res.ok && Array.isArray(res.data.methods)) {
          setSavedPayments(res.data.methods);
        }
        return;
      }
      setSavedPayments((prev) => {
        const remaining = prev.filter((m) => m.id !== id);
        if (remaining.length > 0 && !remaining.some((m) => m.isDefault)) {
          return remaining.map((m, idx) => ({ ...m, isDefault: idx === 0 }));
        }
        return remaining;
      });
    },
    [isAuthenticated, savedPayments]
  );

  const setDefaultPaymentMethod = useCallback(
    async (id: string) => {
      const target = savedPayments.find((m) => m.id === id);
      if (isAuthenticated && target?.dbId) {
        const res = await apiClient.paymentMethods.setDefault(target.dbId);
        if (res.ok && Array.isArray(res.data.methods)) {
          setSavedPayments(res.data.methods);
        }
        return;
      }
      setSavedPayments((prev) => prev.map((m) => ({ ...m, isDefault: m.id === id })));
    },
    [isAuthenticated, savedPayments]
  );

  const updateProfile = useCallback(
    async (next: UserProfile): Promise<{ ok: boolean; message?: string }> => {
      if (isAuthenticated) {
        const res = await apiClient.profile.update(next);
        if (!res.ok || !res.data.profile) {
          return { ok: false, message: res.data.message || 'Could not save account details.' };
        }
        const p = res.data.profile;
        setAuthUser(p);
        setProfile({
          fullName: p.fullName,
          email: p.email,
          phone: p.phone,
          dateOfBirth: p.dateOfBirth,
          orderUpdatesEmail: p.orderUpdatesEmail,
          orderUpdatesSms: p.orderUpdatesSms,
          marketingEmails: p.marketingEmails,
        });
        return { ok: true };
      }

      setProfile(next);
      return { ok: true };
    },
    [isAuthenticated]
  );

  const logout = useCallback(async () => {
    try {
      await signOutFromFirebase();
    } catch {
      // ignore sign-out errors
    }
    try {
      sessionStorage.removeItem('av.loginAlertSent');
    } catch {
      // ignore storage errors
    }
    syncedUidRef.current = null;
    setAuthUser(null);
    setOrders([]);
    setReturns([]);
    setCart([]);
    setWishlist([]);
    setSavedPayments([]);
    setAddresses(DEMO_ADDRESSES);
    setProfile(EMPTY_PROFILE);
    setLoginNotice(null);
  }, []);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        recent,
        addresses,
        orders,
        returns,
        promoOn,
        userEmail: authUser?.email || profile.email || '',
        profile,
        savedPayments,
        loginNotice,
        toastMessage,
        totals,
        authUser,
        authLoading,
        isAuthenticated,
        refreshAccountData,
        showToast,
        addToCart,
        updateCartQty,
        updateCartSize,
        removeFromCart,
        toggleWishlist,
        recordRecent,
        applyPromo,
        removePromo,
        placeOrder,
        recordPlacedOrder,
        updateOrderPayment,
        markOrderSeen,
        saveAddress,
        deleteAddress,
        setDefaultAddress,
        savePaymentMethod,
        deletePaymentMethod,
        setDefaultPaymentMethod,
        updateProfile,
        setLoginNotice,
        logout,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
