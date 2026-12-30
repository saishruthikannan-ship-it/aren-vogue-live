import { Router, type Response } from 'express';
import {
  AppError,
  addSavedPaymentMethod,
  calculateOrderTotalsFromDb,
  clearUserCart,
  consumePaymentIntentAndCreateOrder,
  createOrderFromItems,
  createPaymentIntentRecord,
  createUserAddress,
  createUserReturn,
  deleteSavedPaymentMethod,
  deleteUserAddress,
  getOrCreateUser,
  getPaymentIntentForUser,
  getProductBySlug,
  getUserCart,
  getUserOrderByNumber,
  getUserWishlist,
  listAllOrdersAdmin,
  listCategories,
  listProducts,
  listSavedPaymentMethods,
  listUserAddresses,
  listUserOrders,
  listUserReturns,
  removeCartItem,
  setDefaultSavedPaymentMethod,
  setDefaultUserAddress,
  toggleUserWishlist,
  updateCartItemQty,
  updateUserAddress,
  updateUserProfile,
  upsertCartItem,
} from '../../src/db/queries.ts';
import type { DbAddress, DbOrder, DbOrderItem, DbPaymentMethod, DbReturn, DbUser } from '../../src/db/schema.ts';
import { requireAdmin, requireAuth, type AuthenticatedRequest } from '../../src/middleware/auth.ts';
import {
  checkEmailRateLimit,
  isEmailConfigured,
  isValidEmail,
  sendLoginAlertEmail,
  sendOrderConfirmationEmail,
  sendReturnConfirmationEmail,
} from '../services/email.ts';
import {
  createRazorpayOrder,
  fetchAndVerifyRazorpayPayment,
  getRazorpayPublicKeyId,
  isRazorpayConfigured,
  verifyRazorpaySignature,
} from '../services/razorpay.ts';
import type { OrderPaymentMethod } from '../../src/types/store.ts';

function handleRouteError(res: Response, err: unknown, fallbackMessage: string) {
  if (err instanceof AppError) {
    res.status(err.status).json({ success: false, message: err.message });
    return;
  }
  console.error('[API]', fallbackMessage, err);
  res.status(500).json({ success: false, message: fallbackMessage });
}

function serializeProfile(user: DbUser) {
  return {
    id: user.id,
    uid: user.uid,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    dateOfBirth: user.dateOfBirth,
    role: user.role,
    orderUpdatesEmail: user.orderUpdatesEmail,
    orderUpdatesSms: user.orderUpdatesSms,
    marketingEmails: user.marketingEmails,
  };
}

function serializeAddress(row: DbAddress) {
  return {
    id: String(row.id),
    dbId: row.id,
    label: row.label,
    isDefault: row.isDefault,
    name: row.name,
    line1: row.line1,
    line2: row.line2,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    country: row.country,
    phone: row.phone,
  };
}

function serializePaymentMethod(row: DbPaymentMethod) {
  return {
    id: String(row.id),
    dbId: row.id,
    type: row.type as 'upi' | 'card' | 'netbanking' | 'wallet' | 'cod',
    label: row.label,
    detail: row.detail,
    holderName: row.holderName || undefined,
    isDefault: row.isDefault,
  };
}

function serializeOrder(order: DbOrder, items: DbOrderItem[]) {
  return {
    id: order.orderNumber,
    dbId: order.id,
    date: new Date(order.createdAt).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    createdAt: order.createdAt,
    status: order.status,
    subtotal: order.subtotal,
    discount: order.discount,
    shippingFee: order.shippingFee,
    total: order.total,
    promoCode: order.promoCode || undefined,
    address: order.addressSnapshot,
    trackingNumber: order.trackingNumber || undefined,
    courierName: order.courierName || undefined,
    payment: {
      mode: order.paymentMode,
      method: order.paymentMethod,
      label: order.paymentLabel,
      detail: order.paymentDetail || undefined,
      status: order.paymentStatus,
      reference: order.paymentReference || undefined,
      verifiedAt: order.verifiedAt ? new Date(order.verifiedAt).toISOString() : undefined,
    },
    items: items.map((it) => ({
      orderItemId: it.id,
      id: it.externalProductId,
      slug: it.slug,
      name: it.name,
      price: it.unitPrice,
      image: it.image,
      color: it.color,
      size: it.size,
      qty: it.qty,
      subtotal: it.subtotal,
    })),
  };
}

function serializeReturn(row: DbReturn) {
  return {
    id: row.returnCode,
    dbId: row.id,
    orderId: row.orderId,
    items: row.items,
    reason: row.reason,
    method: row.method,
    refundAmount: row.refundAmount,
    status: row.status,
    createdAt: row.createdAt,
  };
}

function parsePositiveId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const num = Number(raw);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

const VALID_PAYMENT_MODES = new Set<OrderPaymentMethod>(['cod', 'upi', 'card', 'netbanking', 'wallet', 'emi']);
const VALID_SAVED_PM_TYPES = new Set(['upi', 'card', 'netbanking', 'wallet', 'cod']);

export function createApiRouter(): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Safe boolean-only status flags so both dev and published frontends see server key availability without exposing secrets.
  router.get('/config/status', (_req, res) => {
    const paymentsConfigured = isRazorpayConfigured();
    res.json({
      success: true,
      emailConfigured: isEmailConfigured(),
      paymentsConfigured,
      paymentProvider: paymentsConfigured ? 'razorpay' : null,
    });
  });

  // Public catalog endpoints
  router.get('/categories', async (_req, res) => {
    try {
      const rows = await listCategories();
      res.json({
        success: true,
        categories: rows.map((c) => ({ id: c.slug, label: c.label, image: c.image })),
      });
    } catch (err) {
      handleRouteError(res, err, 'Could not load categories.');
    }
  });

  router.get('/products', async (req, res) => {
    try {
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const tag = typeof req.query.tag === 'string' ? req.query.tag : undefined;
      const rows = await listProducts({ category, search, tag });
      res.json({
        success: true,
        products: rows.map((p) => ({
          id: p.externalId,
          slug: p.slug,
          name: p.name,
          category: p.categorySlug,
          categoryLabel: p.categoryLabel,
          price: p.price,
          salePrice: p.salePrice || undefined,
          tags: p.tags,
          sizes: p.sizes,
          blurb: p.blurb,
          details: p.details,
          colors: p.colors,
          stock: p.stock,
          images: p.images,
          imagePosition: p.imagePosition || 'top',
        })),
      });
    } catch (err) {
      handleRouteError(res, err, 'Could not load products.');
    }
  });

  router.get('/products/:slug', async (req, res) => {
    try {
      const result = await getProductBySlug(req.params.slug);
      if (!result) {
        res.status(404).json({ success: false, message: 'Product not found.' });
        return;
      }
      const { product: p, variants } = result;
      res.json({
        success: true,
        product: {
          id: p.externalId,
          slug: p.slug,
          name: p.name,
          category: p.categorySlug,
          categoryLabel: p.categoryLabel,
          price: p.price,
          salePrice: p.salePrice || undefined,
          tags: p.tags,
          sizes: p.sizes,
          blurb: p.blurb,
          details: p.details,
          colors: p.colors,
          stock: p.stock,
          images: p.images,
          imagePosition: p.imagePosition || 'top',
        },
        variants,
      });
    } catch (err) {
      handleRouteError(res, err, 'Could not load product details.');
    }
  });

  // Rate-limited login email alert endpoint
  router.post('/auth/login-alert', async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const event = req.body?.event === 'register' ? 'register' : 'login';
    if (!isValidEmail(email)) {
      res.status(400).json({ success: false, message: 'Enter a valid email address.' });
      return;
    }
    const clientIp = req.ip || 'unknown';
    if (checkEmailRateLimit(clientIp, email)) {
      res.status(429).json({ success: false, message: 'Too many email requests. Please try again later.' });
      return;
    }
    const result = await sendLoginAlertEmail(email, event);
    res.json({ success: true, ...result });
  });

  // Sync Firebase authenticated user to PostgreSQL
  router.post('/auth/sync', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const fbUser = req.firebaseUser!;
      const { user, isNew } = await getOrCreateUser({
        uid: fbUser.uid,
        email: fbUser.email || '',
        fullName: fbUser.name || '',
      });

      let emailAlert: { sent: boolean; configured: boolean; message: string } | undefined;
      if (req.body?.sendAlert && isValidEmail(user.email)) {
        const clientIp = req.ip || 'unknown';
        if (!checkEmailRateLimit(clientIp, user.email)) {
          emailAlert = await sendLoginAlertEmail(user.email, isNew ? 'register' : 'login');
        }
      }

      res.json({
        success: true,
        isNew,
        user: serializeProfile(user),
        emailAlert,
      });
    } catch (err) {
      handleRouteError(res, err, 'Could not sync your account.');
    }
  });

  // Profile
  router.get('/profile', requireAuth, async (req: AuthenticatedRequest, res) => {
    res.json({ success: true, profile: serializeProfile(req.dbUser!) });
  });

  router.put('/profile', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 120) : '';
      const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 24) : '';
      const dateOfBirth = typeof req.body?.dateOfBirth === 'string' ? req.body.dateOfBirth.trim().slice(0, 20) : '';
      if (!fullName) {
        res.status(400).json({ success: false, message: 'Full name is required.' });
        return;
      }
      const updated = await updateUserProfile(req.dbUser!.id, {
        fullName,
        phone,
        dateOfBirth,
        orderUpdatesEmail: Boolean(req.body?.orderUpdatesEmail ?? true),
        orderUpdatesSms: Boolean(req.body?.orderUpdatesSms ?? true),
        marketingEmails: Boolean(req.body?.marketingEmails ?? false),
      });
      res.json({ success: true, profile: serializeProfile(updated) });
    } catch (err) {
      handleRouteError(res, err, 'Could not save account details.');
    }
  });

  // Addresses
  router.get('/addresses', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const rows = await listUserAddresses(req.dbUser!.id);
      res.json({ success: true, addresses: rows.map(serializeAddress) });
    } catch (err) {
      handleRouteError(res, err, 'Could not load addresses.');
    }
  });

  router.post('/addresses', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 120) : '';
      const line1 = typeof req.body?.line1 === 'string' ? req.body.line1.trim().slice(0, 240) : '';
      const line2 = typeof req.body?.line2 === 'string' ? req.body.line2.trim().slice(0, 240) : '';
      const city = typeof req.body?.city === 'string' ? req.body.city.trim().slice(0, 120) : '';
      const state = typeof req.body?.state === 'string' ? req.body.state.trim().slice(0, 120) : '';
      const pincode = typeof req.body?.pincode === 'string' ? req.body.pincode.trim().slice(0, 20) : '';
      const country = typeof req.body?.country === 'string' ? req.body.country.trim().slice(0, 80) : 'India';
      const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 24) : '';
      const label = typeof req.body?.label === 'string' ? req.body.label.trim().slice(0, 40) : 'Home';
      if (!name || !line1 || !city || !phone) {
        res.status(400).json({ success: false, message: 'Name, address, city, and phone are required.' });
        return;
      }
      const created = await createUserAddress(req.dbUser!.id, {
        label,
        name,
        line1,
        line2,
        city,
        state,
        pincode,
        country,
        phone,
        isDefault: Boolean(req.body?.isDefault),
      });
      res.status(201).json({ success: true, address: serializeAddress(created) });
    } catch (err) {
      handleRouteError(res, err, 'Could not save address.');
    }
  });

  router.put('/addresses/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const addressId = parsePositiveId(req.params.id);
      if (!addressId) {
        res.status(400).json({ success: false, message: 'Invalid address identifier.' });
        return;
      }
      const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 120) : '';
      const line1 = typeof req.body?.line1 === 'string' ? req.body.line1.trim().slice(0, 240) : '';
      const line2 = typeof req.body?.line2 === 'string' ? req.body.line2.trim().slice(0, 240) : '';
      const city = typeof req.body?.city === 'string' ? req.body.city.trim().slice(0, 120) : '';
      const state = typeof req.body?.state === 'string' ? req.body.state.trim().slice(0, 120) : '';
      const pincode = typeof req.body?.pincode === 'string' ? req.body.pincode.trim().slice(0, 20) : '';
      const country = typeof req.body?.country === 'string' ? req.body.country.trim().slice(0, 80) : 'India';
      const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 24) : '';
      const label = typeof req.body?.label === 'string' ? req.body.label.trim().slice(0, 40) : 'Home';
      if (!name || !line1 || !city || !phone) {
        res.status(400).json({ success: false, message: 'Name, address, city, and phone are required.' });
        return;
      }
      const updated = await updateUserAddress(req.dbUser!.id, addressId, {
        label,
        name,
        line1,
        line2,
        city,
        state,
        pincode,
        country,
        phone,
        isDefault: typeof req.body?.isDefault === 'boolean' ? req.body.isDefault : undefined,
      });
      res.json({ success: true, address: serializeAddress(updated) });
    } catch (err) {
      handleRouteError(res, err, 'Could not update address.');
    }
  });

  router.patch('/addresses/:id/default', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const addressId = parsePositiveId(req.params.id);
      if (!addressId) {
        res.status(400).json({ success: false, message: 'Invalid address identifier.' });
        return;
      }
      await setDefaultUserAddress(req.dbUser!.id, addressId);
      const rows = await listUserAddresses(req.dbUser!.id);
      res.json({ success: true, addresses: rows.map(serializeAddress) });
    } catch (err) {
      handleRouteError(res, err, 'Could not set default address.');
    }
  });

  router.delete('/addresses/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const addressId = parsePositiveId(req.params.id);
      if (!addressId) {
        res.status(400).json({ success: false, message: 'Invalid address identifier.' });
        return;
      }
      await deleteUserAddress(req.dbUser!.id, addressId);
      const rows = await listUserAddresses(req.dbUser!.id);
      res.json({ success: true, addresses: rows.map(serializeAddress) });
    } catch (err) {
      handleRouteError(res, err, 'Could not remove address.');
    }
  });

  // Saved masked payment methods (never stores raw card numbers or CVVs)
  router.get('/payment-methods', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const rows = await listSavedPaymentMethods(req.dbUser!.id);
      res.json({ success: true, methods: rows.map(serializePaymentMethod) });
    } catch (err) {
      handleRouteError(res, err, 'Could not load payment methods.');
    }
  });

  router.post('/payment-methods', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const type = typeof req.body?.type === 'string' ? req.body.type.trim().toLowerCase() : '';
      const label = typeof req.body?.label === 'string' ? req.body.label.trim().slice(0, 80) : '';
      const detail = typeof req.body?.detail === 'string' ? req.body.detail.trim().slice(0, 120) : '';
      const holderName = typeof req.body?.holderName === 'string' ? req.body.holderName.trim().slice(0, 120) : '';
      if (!VALID_SAVED_PM_TYPES.has(type) || !label || !detail) {
        res.status(400).json({ success: false, message: 'Provide valid masked payment method details.' });
        return;
      }
      // Guardrail: reject anything that looks like a full unmasked card PAN.
      if (type === 'card' && /\b\d{13,19}\b/.test(detail.replace(/\s+/g, ''))) {
        res.status(400).json({ success: false, message: 'Only masked card details may be saved.' });
        return;
      }
      const created = await addSavedPaymentMethod(req.dbUser!.id, {
        type,
        label,
        detail,
        holderName,
        isDefault: Boolean(req.body?.isDefault),
      });
      res.status(201).json({ success: true, method: serializePaymentMethod(created) });
    } catch (err) {
      handleRouteError(res, err, 'Could not save payment method.');
    }
  });

  router.patch('/payment-methods/:id/default', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const paymentId = parsePositiveId(req.params.id);
      if (!paymentId) {
        res.status(400).json({ success: false, message: 'Invalid payment method identifier.' });
        return;
      }
      await setDefaultSavedPaymentMethod(req.dbUser!.id, paymentId);
      const rows = await listSavedPaymentMethods(req.dbUser!.id);
      res.json({ success: true, methods: rows.map(serializePaymentMethod) });
    } catch (err) {
      handleRouteError(res, err, 'Could not update default payment method.');
    }
  });

  router.delete('/payment-methods/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const paymentId = parsePositiveId(req.params.id);
      if (!paymentId) {
        res.status(400).json({ success: false, message: 'Invalid payment method identifier.' });
        return;
      }
      await deleteSavedPaymentMethod(req.dbUser!.id, paymentId);
      const rows = await listSavedPaymentMethods(req.dbUser!.id);
      res.json({ success: true, methods: rows.map(serializePaymentMethod) });
    } catch (err) {
      handleRouteError(res, err, 'Could not remove payment method.');
    }
  });

  // Cart
  router.get('/cart', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const items = await getUserCart(req.dbUser!.id);
      res.json({ success: true, items });
    } catch (err) {
      handleRouteError(res, err, 'Could not load shopping bag.');
    }
  });

  router.post('/cart', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const externalProductId = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
      const color = typeof req.body?.color === 'string' ? req.body.color.trim().slice(0, 60) : 'Standard';
      const size = typeof req.body?.size === 'string' ? req.body.size.trim().slice(0, 40) : 'One Size';
      const qty = Number(req.body?.qty ?? 1);
      if (!externalProductId || !Number.isFinite(qty) || qty < 1) {
        res.status(400).json({ success: false, message: 'Invalid item details.' });
        return;
      }
      const items = await upsertCartItem(req.dbUser!.id, {
        externalProductId,
        color,
        size,
        qty,
      });
      res.status(201).json({ success: true, items });
    } catch (err) {
      handleRouteError(res, err, 'Could not add item to bag.');
    }
  });

  router.patch('/cart/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const cartItemId = parsePositiveId(req.params.id);
      if (!cartItemId) {
        res.status(400).json({ success: false, message: 'Invalid bag item.' });
        return;
      }
      const qty = Number(req.body?.qty);
      if (!Number.isFinite(qty)) {
        res.status(400).json({ success: false, message: 'Invalid quantity.' });
        return;
      }
      const size = typeof req.body?.size === 'string' ? req.body.size.trim().slice(0, 40) : undefined;
      const items = await updateCartItemQty(req.dbUser!.id, cartItemId, qty, size);
      res.json({ success: true, items });
    } catch (err) {
      handleRouteError(res, err, 'Could not update bag item.');
    }
  });

  router.delete('/cart/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const cartItemId = parsePositiveId(req.params.id);
      if (!cartItemId) {
        res.status(400).json({ success: false, message: 'Invalid bag item.' });
        return;
      }
      const items = await removeCartItem(req.dbUser!.id, cartItemId);
      res.json({ success: true, items });
    } catch (err) {
      handleRouteError(res, err, 'Could not remove bag item.');
    }
  });

  router.delete('/cart', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      await clearUserCart(req.dbUser!.id);
      res.json({ success: true, items: [] });
    } catch (err) {
      handleRouteError(res, err, 'Could not clear shopping bag.');
    }
  });

  // Wishlist
  router.get('/wishlist', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const wishlist = await getUserWishlist(req.dbUser!.id);
      res.json({ success: true, wishlist });
    } catch (err) {
      handleRouteError(res, err, 'Could not load wishlist.');
    }
  });

  router.post('/wishlist/toggle', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const externalProductId = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
      if (!externalProductId) {
        res.status(400).json({ success: false, message: 'Invalid product.' });
        return;
      }
      const result = await toggleUserWishlist(req.dbUser!.id, externalProductId);
      res.json({ success: true, ...result });
    } catch (err) {
      handleRouteError(res, err, 'Could not update wishlist.');
    }
  });

  // Orders
  router.get('/orders', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const rows = await listUserOrders(req.dbUser!.id);
      res.json({ success: true, orders: rows.map((r) => serializeOrder(r.order, r.items)) });
    } catch (err) {
      handleRouteError(res, err, 'Could not load orders.');
    }
  });

  router.get('/orders/:orderNumber', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const result = await getUserOrderByNumber(req.dbUser!.id, req.params.orderNumber.trim());
      if (!result) {
        res.status(404).json({ success: false, message: 'Order not found.' });
        return;
      }
      res.json({
        success: true,
        order: serializeOrder(result.order, result.items),
        returns: result.returns.map(serializeReturn),
      });
    } catch (err) {
      handleRouteError(res, err, 'Could not load order details.');
    }
  });

  router.post('/orders', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const addr = req.body?.address;
      const itemsInput = Array.isArray(req.body?.items) ? req.body.items : [];
      const paymentInput = req.body?.payment;
      const promoCode = typeof req.body?.promoCode === 'string' ? req.body.promoCode.trim() : undefined;

      if (
        !addr ||
        typeof addr.name !== 'string' ||
        !addr.name.trim() ||
        typeof addr.email !== 'string' ||
        !isValidEmail(addr.email) ||
        typeof addr.phone !== 'string' ||
        !addr.phone.trim() ||
        typeof addr.line1 !== 'string' ||
        !addr.line1.trim() ||
        typeof addr.city !== 'string' ||
        !addr.city.trim()
      ) {
        res.status(400).json({ success: false, message: 'Complete contact and delivery address details are required.' });
        return;
      }

      if (itemsInput.length === 0) {
        res.status(400).json({ success: false, message: 'Your bag is empty.' });
        return;
      }

      const parsedItems = itemsInput
        .map((it: unknown) => {
          const item = it as Record<string, unknown>;
          return {
            externalProductId: typeof item.id === 'string' ? item.id.trim() : '',
            color: typeof item.color === 'string' ? item.color.trim().slice(0, 60) : 'Standard',
            size: typeof item.size === 'string' ? item.size.trim().slice(0, 40) : 'One Size',
            qty: Number(item.qty ?? 1),
          };
        })
        .filter((it: { externalProductId: string; qty: number }) => it.externalProductId && Number.isFinite(it.qty) && it.qty >= 1);

      if (parsedItems.length === 0) {
        res.status(400).json({ success: false, message: 'No valid items found in your bag.' });
        return;
      }

      const mode = paymentInput?.mode === 'online' ? 'online' : 'cod';
      const method: OrderPaymentMethod = VALID_PAYMENT_MODES.has(paymentInput?.method) ? paymentInput.method : 'cod';

      // Online payments MUST be verified through /api/payments/razorpay/verify-and-order (never trust client status).
      if (mode === 'online') {
        res.status(402).json({
          success: false,
          message: 'Online payments must be verified through the payment gateway before placing an order.',
        });
        return;
      }

      const label =
        typeof paymentInput?.label === 'string' && paymentInput.label.trim()
          ? paymentInput.label.trim().slice(0, 80)
          : mode === 'cod'
            ? 'Cash on Delivery'
            : 'Online Payment';
      const detail = typeof paymentInput?.detail === 'string' ? paymentInput.detail.trim().slice(0, 120) : '';

      const created = await createOrderFromItems({
        userId: req.dbUser!.id,
        address: {
          name: addr.name.trim().slice(0, 120),
          email: addr.email.trim().toLowerCase(),
          phone: addr.phone.trim().slice(0, 24),
          line1: addr.line1.trim().slice(0, 240),
          line2: typeof addr.line2 === 'string' ? addr.line2.trim().slice(0, 240) : '',
          city: addr.city.trim().slice(0, 120),
          state: typeof addr.state === 'string' ? addr.state.trim().slice(0, 120) : '',
          pincode: typeof addr.pincode === 'string' ? addr.pincode.trim().slice(0, 20) : '',
          country: typeof addr.country === 'string' ? addr.country.trim().slice(0, 80) : 'India',
        },
        items: parsedItems,
        promoCode,
        payment: {
          mode: 'cod',
          method,
          label,
          detail,
          status: 'pending_cod',
        },
      });

      let emailAlert: { sent: boolean; configured: boolean; message: string } | undefined;
      if (req.dbUser!.orderUpdatesEmail) {
        emailAlert = await sendOrderConfirmationEmail({
          toEmail: created.order.addressSnapshot.email,
          orderNumber: created.order.orderNumber,
          customerName: created.order.addressSnapshot.name,
          items: created.items.map((it) => ({
            name: it.name,
            color: it.color,
            size: it.size,
            qty: it.qty,
            subtotal: it.subtotal,
          })),
          subtotal: created.order.subtotal,
          discount: created.order.discount,
          shippingFee: created.order.shippingFee,
          total: created.order.total,
          promoCode: created.order.promoCode,
          paymentLabel: created.order.paymentLabel,
          paymentStatus: created.order.paymentStatus,
          paymentReference: created.order.paymentReference,
          address: created.order.addressSnapshot,
        });
      }

      res.status(201).json({
        success: true,
        order: serializeOrder(created.order, created.items),
        emailAlert,
      });
    } catch (err) {
      handleRouteError(res, err, 'Could not place your order.');
    }
  });

  // Real online payment gateway (Razorpay) routes
  router.get('/payments/config', (_req, res) => {
    const configured = isRazorpayConfigured();
    res.json({
      success: true,
      configured,
      provider: configured ? 'razorpay' : null,
    });
  });

  router.post('/payments/razorpay/create-order', requireAuth, async (req: AuthenticatedRequest, res) => {
    if (!isRazorpayConfigured()) {
      res.status(503).json({
        success: false,
        code: 'PAYMENT_NOT_CONFIGURED',
        message:
          'Online payments are not active yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings -> Secrets, or choose Cash on Delivery.',
      });
      return;
    }

    try {
      const itemsInput = Array.isArray(req.body?.items) ? req.body.items : [];
      const promoCode = typeof req.body?.promoCode === 'string' ? req.body.promoCode.trim() : undefined;

      const parsedItems = itemsInput
        .map((it: unknown) => {
          const item = it as Record<string, unknown>;
          return {
            externalProductId: typeof item.id === 'string' ? item.id.trim() : '',
            color: typeof item.color === 'string' ? item.color.trim().slice(0, 60) : 'Standard',
            size: typeof item.size === 'string' ? item.size.trim().slice(0, 40) : 'One Size',
            qty: Number(item.qty ?? 1),
          };
        })
        .filter(
          (it: { externalProductId: string; qty: number }) =>
            it.externalProductId && Number.isFinite(it.qty) && it.qty >= 1
        );

      if (parsedItems.length === 0) {
        res.status(400).json({ success: false, message: 'Your bag is empty.' });
        return;
      }

      const totals = await calculateOrderTotalsFromDb({ items: parsedItems, promoCode });
      if (totals.total < 1) {
        res.status(400).json({ success: false, message: 'Order total must be at least ₹1 for online payment.' });
        return;
      }

      const amountPaise = Math.round(totals.total * 100);
      const receipt = `av_${req.dbUser!.id}_${Date.now()}`;
      const rzpOrder = await createRazorpayOrder({
        amountPaise,
        receipt,
        notes: {
          userId: String(req.dbUser!.id),
          promoCode: totals.appliedPromo || '',
        },
      });

      await createPaymentIntentRecord({
        razorpayOrderId: rzpOrder.id,
        userId: req.dbUser!.id,
        itemsSnapshot: parsedItems,
        promoCode: totals.appliedPromo,
        amountInr: totals.total,
        amountPaise,
      });

      res.json({
        success: true,
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        keyId: getRazorpayPublicKeyId(),
      });
    } catch (err) {
      handleRouteError(res, err, 'Could not start online payment.');
    }
  });

  router.post('/payments/razorpay/verify-and-order', requireAuth, async (req: AuthenticatedRequest, res) => {
    if (!isRazorpayConfigured()) {
      res.status(503).json({
        success: false,
        code: 'PAYMENT_NOT_CONFIGURED',
        message: 'Online payments are not active yet.',
      });
      return;
    }

    try {
      const razorpayOrderId =
        typeof req.body?.razorpayOrderId === 'string' ? req.body.razorpayOrderId.trim() : '';
      const razorpayPaymentId =
        typeof req.body?.razorpayPaymentId === 'string' ? req.body.razorpayPaymentId.trim() : '';
      const razorpaySignature =
        typeof req.body?.razorpaySignature === 'string' ? req.body.razorpaySignature.trim() : '';
      const addr = req.body?.address;

      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        res.status(400).json({ success: false, message: 'Incomplete payment confirmation details.' });
        return;
      }

      if (
        !addr ||
        typeof addr.name !== 'string' ||
        !addr.name.trim() ||
        typeof addr.email !== 'string' ||
        !isValidEmail(addr.email) ||
        typeof addr.phone !== 'string' ||
        !addr.phone.trim() ||
        typeof addr.line1 !== 'string' ||
        !addr.line1.trim() ||
        typeof addr.city !== 'string' ||
        !addr.city.trim()
      ) {
        res.status(400).json({ success: false, message: 'Complete delivery address details are required.' });
        return;
      }

      const signatureOk = verifyRazorpaySignature({
        orderId: razorpayOrderId,
        paymentId: razorpayPaymentId,
        signature: razorpaySignature,
      });
      if (!signatureOk) {
        res.status(400).json({
          success: false,
          message: 'Payment signature verification failed. Your order was not placed.',
        });
        return;
      }

      const intent = await getPaymentIntentForUser(req.dbUser!.id, razorpayOrderId);
      if (!intent) {
        res.status(404).json({ success: false, message: 'Payment session not found.' });
        return;
      }
      if (intent.status !== 'created') {
        res.status(409).json({ success: false, message: 'This payment has already been used for an order.' });
        return;
      }

      const verified = await fetchAndVerifyRazorpayPayment({
        paymentId: razorpayPaymentId,
        expectedOrderId: razorpayOrderId,
        expectedAmountPaise: intent.amountPaise,
      });

      const created = await consumePaymentIntentAndCreateOrder({
        intentId: intent.id,
        userId: req.dbUser!.id,
        razorpayPaymentId: verified.id,
        address: {
          name: addr.name.trim().slice(0, 120),
          email: addr.email.trim().toLowerCase(),
          phone: addr.phone.trim().slice(0, 24),
          line1: addr.line1.trim().slice(0, 240),
          line2: typeof addr.line2 === 'string' ? addr.line2.trim().slice(0, 240) : '',
          city: addr.city.trim().slice(0, 120),
          state: typeof addr.state === 'string' ? addr.state.trim().slice(0, 120) : '',
          pincode: typeof addr.pincode === 'string' ? addr.pincode.trim().slice(0, 20) : '',
          country: typeof addr.country === 'string' ? addr.country.trim().slice(0, 80) : 'India',
        },
        payment: {
          method: verified.method,
          label: verified.label,
          detail: verified.detail,
        },
      });

      let emailAlert: { sent: boolean; configured: boolean; message: string } | undefined;
      if (req.dbUser!.orderUpdatesEmail) {
        emailAlert = await sendOrderConfirmationEmail({
          toEmail: created.order.addressSnapshot.email,
          orderNumber: created.order.orderNumber,
          customerName: created.order.addressSnapshot.name,
          items: created.items.map((it) => ({
            name: it.name,
            color: it.color,
            size: it.size,
            qty: it.qty,
            subtotal: it.subtotal,
          })),
          subtotal: created.order.subtotal,
          discount: created.order.discount,
          shippingFee: created.order.shippingFee,
          total: created.order.total,
          promoCode: created.order.promoCode,
          paymentLabel: created.order.paymentLabel,
          paymentStatus: created.order.paymentStatus,
          paymentReference: created.order.paymentReference,
          address: created.order.addressSnapshot,
        });
      }

      res.status(201).json({
        success: true,
        order: serializeOrder(created.order, created.items),
        emailAlert,
      });
    } catch (err) {
      handleRouteError(res, err, 'Could not verify your online payment.');
    }
  });

  // Returns
  router.get('/returns', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const rows = await listUserReturns(req.dbUser!.id);
      res.json({ success: true, returns: rows.map(serializeReturn) });
    } catch (err) {
      handleRouteError(res, err, 'Could not load return requests.');
    }
  });

  router.post('/returns', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const orderNumber = typeof req.body?.orderNumber === 'string' ? req.body.orderNumber.trim() : '';
      const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 200) : '';
      const method = typeof req.body?.method === 'string' ? req.body.method.trim().slice(0, 80) : 'Drop off at a store';
      const itemIds = Array.isArray(req.body?.orderItemIds)
        ? req.body.orderItemIds
            .map((v: unknown) => Number(v))
            .filter((n: number) => Number.isSafeInteger(n) && n > 0)
        : [];

      if (!orderNumber || !reason || itemIds.length === 0) {
        res.status(400).json({ success: false, message: 'Select an order, at least one item, and a reason.' });
        return;
      }

      const created = await createUserReturn({
        userId: req.dbUser!.id,
        orderNumber,
        items: itemIds.map((orderItemId: number) => ({ orderItemId })),
        reason,
        method,
      });

      let emailAlert: { sent: boolean; configured: boolean; message: string } | undefined;
      if (req.dbUser!.orderUpdatesEmail) {
        emailAlert = await sendReturnConfirmationEmail({
          toEmail: req.dbUser!.email,
          returnCode: created.returnCode,
          orderNumber,
          customerName: req.dbUser!.fullName,
          items: created.items.map((it) => ({
            name: it.name,
            color: it.color,
            size: it.size,
            qty: it.qty,
            price: it.price,
          })),
          reason: created.reason,
          method: created.method,
          refundAmount: created.refundAmount,
        });
      }

      res.status(201).json({ success: true, returnRequest: serializeReturn(created), emailAlert });
    } catch (err) {
      handleRouteError(res, err, 'Could not submit return request.');
    }
  });

  // Admin-only read route
  router.get('/admin/orders', requireAdmin, async (_req, res) => {
    try {
      const rows = await listAllOrdersAdmin();
      res.json({ success: true, orders: rows });
    } catch (err) {
      handleRouteError(res, err, 'Could not load orders.');
    }
  });

  return router;
}
