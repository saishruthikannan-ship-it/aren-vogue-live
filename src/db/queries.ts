import crypto from 'node:crypto';
import { and, desc, eq, gte, inArray, sql } from 'drizzle-orm';
import { db, withDbRetry } from './index.ts';
import {
  addresses,
  cartItems,
  categories,
  orderItems,
  orders,
  paymentIntents,
  products,
  productVariants,
  returns,
  savedPaymentMethods,
  users,
  wishlistItems,
  type DbAddress,
  type DbOrder,
  type DbOrderItem,
  type DbPaymentIntent,
  type DbPaymentMethod,
  type DbReturn,
  type DbUser,
  type OrderAddressSnapshot,
  type ReturnLineSnapshot,
} from './schema.ts';
import type { OrderPaymentMethod, OrderPaymentStatus } from '../types/store.ts';

export const STORE_RULES = {
  freeShippingAbove: 2000,
  shippingFee: 99,
  promoCode: 'WELCOME10',
  promoPercentOff: 10,
};

function sanitizeDbError(message: string, error: unknown): Error {
  console.error(`[DB] ${message}:`, error);
  return new Error(message, { cause: error });
}

export class AppError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function getEffectiveDbPrice(product: { price: number; salePrice: number | null }): number {
  return product.salePrice && product.salePrice > 0 ? product.salePrice : product.price;
}

export async function getUserByUid(uid: string): Promise<DbUser | null> {
  try {
    const [row] = await withDbRetry(() => db.select().from(users).where(eq(users.uid, uid)).limit(1));
    return row ?? null;
  } catch (error) {
    throw sanitizeDbError('Unable to load user profile.', error);
  }
}

export async function getOrCreateUser(input: {
  uid: string;
  email: string;
  fullName?: string;
}): Promise<{ user: DbUser; isNew: boolean }> {
  try {
    return await withDbRetry(async () => {
      const existing = await db.select().from(users).where(eq(users.uid, input.uid)).limit(1);
      if (existing[0]) {
        const [updated] = await db
          .update(users)
          .set({
            email: input.email || existing[0].email,
            fullName: existing[0].fullName || input.fullName || '',
            updatedAt: new Date(),
          })
          .where(eq(users.uid, input.uid))
          .returning();
        return { user: updated, isNew: false };
      }

      const [inserted] = await db
        .insert(users)
        .values({
          uid: input.uid,
          email: input.email,
          fullName: input.fullName || '',
          role: 'customer',
        })
        .onConflictDoUpdate({
          target: users.uid,
          set: {
            email: input.email,
            updatedAt: new Date(),
          },
        })
        .returning();

      return { user: inserted, isNew: true };
    });
  } catch (error) {
    throw sanitizeDbError('Unable to sync user account.', error);
  }
}

export async function updateUserProfile(
  userId: number,
  input: {
    fullName: string;
    phone: string;
    dateOfBirth: string;
    orderUpdatesEmail: boolean;
    orderUpdatesSms: boolean;
    marketingEmails: boolean;
  }
): Promise<DbUser> {
  try {
    const [updated] = await db
      .update(users)
      .set({
        fullName: input.fullName,
        phone: input.phone,
        dateOfBirth: input.dateOfBirth,
        orderUpdatesEmail: input.orderUpdatesEmail,
        orderUpdatesSms: input.orderUpdatesSms,
        marketingEmails: input.marketingEmails,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    if (!updated) throw new AppError(404, 'User profile not found.');
    return updated;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError('Unable to update user profile.', error);
  }
}

export async function listCategories() {
  try {
    return await withDbRetry(() => db.select().from(categories).orderBy(categories.sortOrder, categories.id));
  } catch (error) {
    throw sanitizeDbError('Unable to load categories.', error);
  }
}

export async function listProducts(filters?: { category?: string; search?: string; tag?: string }) {
  try {
    const rows = await withDbRetry(() =>
      db.select().from(products).where(eq(products.active, true)).orderBy(products.id)
    );

    const catFilter = filters?.category?.trim().toLowerCase() || '';
    const searchFilter = filters?.search?.trim().toLowerCase() || '';
    const tagFilter = filters?.tag?.trim().toLowerCase() || '';

    return rows.filter((p) => {
      if (catFilter && catFilter !== 'all') {
        if (catFilter === 'sale') {
          if (!p.salePrice && !p.tags.includes('sale')) return false;
        } else if (catFilter === 'men') {
          if (!p.categorySlug.startsWith('men')) return false;
        } else if (catFilter === 'women') {
          if (!p.categorySlug.startsWith('women')) return false;
        } else if (p.categorySlug.toLowerCase() !== catFilter) {
          return false;
        }
      }
      if (tagFilter && !p.tags.map((t) => t.toLowerCase()).includes(tagFilter)) {
        return false;
      }
      if (searchFilter) {
        const hay = `${p.name} ${p.categoryLabel} ${p.blurb}`.toLowerCase();
        if (!hay.includes(searchFilter)) return false;
      }
      return true;
    });
  } catch (error) {
    throw sanitizeDbError('Unable to load products.', error);
  }
}

export async function getProductBySlug(slug: string) {
  try {
    return await withDbRetry(async () => {
      const [product] = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
      if (!product) return null;
      const variants = await db
        .select()
        .from(productVariants)
        .where(eq(productVariants.productId, product.id));
      return { product, variants };
    });
  } catch (error) {
    throw sanitizeDbError('Unable to load product details.', error);
  }
}

export async function listUserAddresses(userId: number): Promise<DbAddress[]> {
  try {
    return await db
      .select()
      .from(addresses)
      .where(eq(addresses.userId, userId))
      .orderBy(desc(addresses.isDefault), desc(addresses.createdAt));
  } catch (error) {
    throw sanitizeDbError('Unable to load saved addresses.', error);
  }
}

export async function createUserAddress(
  userId: number,
  input: {
    label: string;
    name: string;
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    pincode?: string;
    country: string;
    phone: string;
    isDefault: boolean;
  }
): Promise<DbAddress> {
  try {
    return await db.transaction(async (tx) => {
      const existing = await tx.select({ id: addresses.id }).from(addresses).where(eq(addresses.userId, userId));
      const shouldBeDefault = existing.length === 0 || input.isDefault;
      if (shouldBeDefault) {
        await tx.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, userId));
      }
      const [created] = await tx
        .insert(addresses)
        .values({
          userId,
          label: input.label || 'Home',
          name: input.name,
          line1: input.line1,
          line2: input.line2 || '',
          city: input.city,
          state: input.state || '',
          pincode: input.pincode || '',
          country: input.country || 'India',
          phone: input.phone,
          isDefault: shouldBeDefault,
        })
        .returning();
      return created;
    });
  } catch (error) {
    throw sanitizeDbError('Unable to save address.', error);
  }
}

export async function updateUserAddress(
  userId: number,
  addressId: number,
  input: {
    label: string;
    name: string;
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    pincode?: string;
    country: string;
    phone: string;
    isDefault?: boolean;
  }
): Promise<DbAddress> {
  try {
    return await db.transaction(async (tx) => {
      if (input.isDefault) {
        await tx.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, userId));
      }
      const [updated] = await tx
        .update(addresses)
        .set({
          label: input.label || 'Home',
          name: input.name,
          line1: input.line1,
          line2: input.line2 || '',
          city: input.city,
          state: input.state || '',
          pincode: input.pincode || '',
          country: input.country || 'India',
          phone: input.phone,
          ...(input.isDefault !== undefined ? { isDefault: input.isDefault } : {}),
        })
        .where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)))
        .returning();
      if (!updated) throw new AppError(404, 'Address not found.');
      return updated;
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError('Unable to update address.', error);
  }
}

export async function setDefaultUserAddress(userId: number, addressId: number): Promise<void> {
  try {
    await db.transaction(async (tx) => {
      const [owned] = await tx
        .select({ id: addresses.id })
        .from(addresses)
        .where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)))
        .limit(1);
      if (!owned) throw new AppError(404, 'Address not found.');
      await tx.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, userId));
      await tx.update(addresses).set({ isDefault: true }).where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)));
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError('Unable to update default address.', error);
  }
}

export async function deleteUserAddress(userId: number, addressId: number): Promise<void> {
  try {
    await db.transaction(async (tx) => {
      const [deleted] = await tx
        .delete(addresses)
        .where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)))
        .returning();
      if (!deleted) throw new AppError(404, 'Address not found.');
      if (deleted.isDefault) {
        const [next] = await tx
          .select({ id: addresses.id })
          .from(addresses)
          .where(eq(addresses.userId, userId))
          .orderBy(desc(addresses.createdAt))
          .limit(1);
        if (next) {
          await tx.update(addresses).set({ isDefault: true }).where(eq(addresses.id, next.id));
        }
      }
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError('Unable to delete address.', error);
  }
}

export async function listSavedPaymentMethods(userId: number): Promise<DbPaymentMethod[]> {
  try {
    return await db
      .select()
      .from(savedPaymentMethods)
      .where(eq(savedPaymentMethods.userId, userId))
      .orderBy(desc(savedPaymentMethods.isDefault), desc(savedPaymentMethods.createdAt));
  } catch (error) {
    throw sanitizeDbError('Unable to load saved payment methods.', error);
  }
}

export async function addSavedPaymentMethod(
  userId: number,
  input: {
    type: string;
    label: string;
    detail: string;
    holderName?: string;
    isDefault: boolean;
  }
): Promise<DbPaymentMethod> {
  try {
    return await db.transaction(async (tx) => {
      const existing = await tx
        .select({ id: savedPaymentMethods.id })
        .from(savedPaymentMethods)
        .where(eq(savedPaymentMethods.userId, userId));
      const shouldBeDefault = existing.length === 0 || input.isDefault;
      if (shouldBeDefault) {
        await tx.update(savedPaymentMethods).set({ isDefault: false }).where(eq(savedPaymentMethods.userId, userId));
      }
      const [created] = await tx
        .insert(savedPaymentMethods)
        .values({
          userId,
          type: input.type,
          label: input.label,
          detail: input.detail,
          holderName: input.holderName || '',
          isDefault: shouldBeDefault,
        })
        .returning();
      return created;
    });
  } catch (error) {
    throw sanitizeDbError('Unable to save payment method.', error);
  }
}

export async function setDefaultSavedPaymentMethod(userId: number, paymentId: number): Promise<void> {
  try {
    await db.transaction(async (tx) => {
      const [owned] = await tx
        .select({ id: savedPaymentMethods.id })
        .from(savedPaymentMethods)
        .where(and(eq(savedPaymentMethods.id, paymentId), eq(savedPaymentMethods.userId, userId)))
        .limit(1);
      if (!owned) throw new AppError(404, 'Payment method not found.');
      await tx.update(savedPaymentMethods).set({ isDefault: false }).where(eq(savedPaymentMethods.userId, userId));
      await tx
        .update(savedPaymentMethods)
        .set({ isDefault: true })
        .where(and(eq(savedPaymentMethods.id, paymentId), eq(savedPaymentMethods.userId, userId)));
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError('Unable to update default payment method.', error);
  }
}

export async function deleteSavedPaymentMethod(userId: number, paymentId: number): Promise<void> {
  try {
    await db.transaction(async (tx) => {
      const [deleted] = await tx
        .delete(savedPaymentMethods)
        .where(and(eq(savedPaymentMethods.id, paymentId), eq(savedPaymentMethods.userId, userId)))
        .returning();
      if (!deleted) throw new AppError(404, 'Payment method not found.');
      if (deleted.isDefault) {
        const [next] = await tx
          .select({ id: savedPaymentMethods.id })
          .from(savedPaymentMethods)
          .where(eq(savedPaymentMethods.userId, userId))
          .orderBy(desc(savedPaymentMethods.createdAt))
          .limit(1);
        if (next) {
          await tx.update(savedPaymentMethods).set({ isDefault: true }).where(eq(savedPaymentMethods.id, next.id));
        }
      }
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError('Unable to remove payment method.', error);
  }
}

export async function getUserCart(userId: number) {
  try {
    const rows = await db
      .select({
        cartItemId: cartItems.id,
        color: cartItems.color,
        size: cartItems.size,
        qty: cartItems.qty,
        externalId: products.externalId,
        slug: products.slug,
        name: products.name,
        price: products.price,
        salePrice: products.salePrice,
        images: products.images,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.userId, userId))
      .orderBy(cartItems.createdAt, cartItems.id);

    return rows.map((r) => ({
      cartItemId: r.cartItemId,
      id: r.externalId,
      slug: r.slug,
      name: r.name,
      price: getEffectiveDbPrice({ price: r.price, salePrice: r.salePrice }),
      image: r.images[0] || '',
      color: r.color,
      size: r.size,
      qty: r.qty,
    }));
  } catch (error) {
    throw sanitizeDbError('Unable to load shopping bag.', error);
  }
}

export async function upsertCartItem(
  userId: number,
  input: { externalProductId: string; color: string; size: string; qty: number }
) {
  try {
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.externalId, input.externalProductId))
      .limit(1);
    if (!product) throw new AppError(404, 'Product not found.');

    const [variant] = await db
      .select({ id: productVariants.id })
      .from(productVariants)
      .where(
        and(
          eq(productVariants.productId, product.id),
          eq(productVariants.color, input.color),
          eq(productVariants.size, input.size)
        )
      )
      .limit(1);

    const qtyToAdd = Math.max(1, Math.min(10, Math.round(input.qty)));

    const [existing] = await db
      .select()
      .from(cartItems)
      .where(
        and(
          eq(cartItems.userId, userId),
          eq(cartItems.productId, product.id),
          eq(cartItems.color, input.color),
          eq(cartItems.size, input.size)
        )
      )
      .limit(1);

    if (existing) {
      await db
        .update(cartItems)
        .set({ qty: Math.min(10, existing.qty + qtyToAdd) })
        .where(eq(cartItems.id, existing.id));
    } else {
      await db.insert(cartItems).values({
        userId,
        productId: product.id,
        variantId: variant?.id ?? null,
        color: input.color,
        size: input.size,
        qty: qtyToAdd,
      });
    }

    return getUserCart(userId);
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError('Unable to update shopping bag.', error);
  }
}

export async function updateCartItemQty(userId: number, cartItemId: number, qty: number, size?: string) {
  try {
    if (qty < 1) {
      await db.delete(cartItems).where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)));
    } else {
      const [item] = await db
        .select()
        .from(cartItems)
        .where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)))
        .limit(1);
      if (!item) throw new AppError(404, 'Bag item not found.');

      const nextSize = size?.trim() || item.size;
      const [variant] = await db
        .select({ id: productVariants.id })
        .from(productVariants)
        .where(
          and(
            eq(productVariants.productId, item.productId),
            eq(productVariants.color, item.color),
            eq(productVariants.size, nextSize)
          )
        )
        .limit(1);

      if (nextSize !== item.size) {
        const [clash] = await db
          .select()
          .from(cartItems)
          .where(
            and(
              eq(cartItems.userId, userId),
              eq(cartItems.productId, item.productId),
              eq(cartItems.color, item.color),
              eq(cartItems.size, nextSize)
            )
          )
          .limit(1);
        if (clash && clash.id !== item.id) {
          await db
            .update(cartItems)
            .set({ qty: Math.min(10, clash.qty + Math.min(10, Math.round(qty))) })
            .where(eq(cartItems.id, clash.id));
          await db.delete(cartItems).where(eq(cartItems.id, item.id));
          return getUserCart(userId);
        }
      }

      await db
        .update(cartItems)
        .set({
          qty: Math.min(10, Math.round(qty)),
          size: nextSize,
          variantId: variant?.id ?? item.variantId,
        })
        .where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)));
    }
    return getUserCart(userId);
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError('Unable to update bag item.', error);
  }
}

export async function removeCartItem(userId: number, cartItemId: number) {
  try {
    await db.delete(cartItems).where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)));
    return getUserCart(userId);
  } catch (error) {
    throw sanitizeDbError('Unable to remove bag item.', error);
  }
}

export async function clearUserCart(userId: number) {
  try {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  } catch (error) {
    throw sanitizeDbError('Unable to clear shopping bag.', error);
  }
}

export async function getUserWishlist(userId: number): Promise<string[]> {
  try {
    const rows = await db
      .select({ externalId: products.externalId })
      .from(wishlistItems)
      .innerJoin(products, eq(wishlistItems.productId, products.id))
      .where(eq(wishlistItems.userId, userId))
      .orderBy(desc(wishlistItems.createdAt));
    return rows.map((r) => r.externalId);
  } catch (error) {
    throw sanitizeDbError('Unable to load wishlist.', error);
  }
}

export async function toggleUserWishlist(userId: number, externalProductId: string): Promise<{ added: boolean; wishlist: string[] }> {
  try {
    const [product] = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.externalId, externalProductId))
      .limit(1);
    if (!product) throw new AppError(404, 'Product not found.');

    const [existing] = await db
      .select({ id: wishlistItems.id })
      .from(wishlistItems)
      .where(and(eq(wishlistItems.userId, userId), eq(wishlistItems.productId, product.id)))
      .limit(1);

    let added = false;
    if (existing) {
      await db.delete(wishlistItems).where(eq(wishlistItems.id, existing.id));
    } else {
      await db
        .insert(wishlistItems)
        .values({ userId, productId: product.id })
        .onConflictDoNothing({ target: [wishlistItems.userId, wishlistItems.productId] });
      added = true;
    }

    const wishlist = await getUserWishlist(userId);
    return { added, wishlist };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError('Unable to update wishlist.', error);
  }
}

function generateOrderNumber(): string {
  const num = crypto.randomInt(10000, 99999);
  return `AV-${num}`;
}

function generateReturnCode(): string {
  const num = crypto.randomInt(10000, 99999);
  return `RT-${num}`;
}

export async function createOrderFromItems(input: {
  userId: number;
  address: OrderAddressSnapshot;
  items: { externalProductId: string; color: string; size: string; qty: number }[];
  promoCode?: string;
  payment: {
    mode: 'online' | 'cod';
    method: OrderPaymentMethod;
    label: string;
    detail?: string;
    status: OrderPaymentStatus;
    reference?: string;
    verifiedAt?: string;
  };
}): Promise<{ order: DbOrder; items: DbOrderItem[] }> {
  if (!input.items.length) {
    throw new AppError(400, 'Your bag is empty.');
  }

  try {
    return await db.transaction(async (tx) => {
      const externalIds = Array.from(new Set(input.items.map((i) => i.externalProductId)));
      const productRows = await tx
        .select()
        .from(products)
        .where(inArray(products.externalId, externalIds));
      const productMap = new Map(productRows.map((p) => [p.externalId, p]));

      const lineDrafts: {
        productId: number;
        externalProductId: string;
        slug: string;
        name: string;
        image: string;
        color: string;
        size: string;
        unitPrice: number;
        qty: number;
        subtotal: number;
      }[] = [];

      let subtotal = 0;

      for (const reqItem of input.items) {
        const product = productMap.get(reqItem.externalProductId);
        if (!product) {
          throw new AppError(400, 'One or more items in your bag are no longer available.');
        }
        const qty = Math.max(1, Math.min(10, Math.round(reqItem.qty)));
        const unitPrice = getEffectiveDbPrice(product);
        const lineSubtotal = unitPrice * qty;
        subtotal += lineSubtotal;

        const [variant] = await tx
          .select()
          .from(productVariants)
          .where(
            and(
              eq(productVariants.productId, product.id),
              eq(productVariants.color, reqItem.color),
              eq(productVariants.size, reqItem.size)
            )
          )
          .limit(1);

        if (variant) {
          const updatedVariant = await tx
            .update(productVariants)
            .set({ stockQuantity: sql`${productVariants.stockQuantity} - ${qty}` })
            .where(and(eq(productVariants.id, variant.id), gte(productVariants.stockQuantity, qty)))
            .returning({ id: productVariants.id });
          if (!updatedVariant.length) {
            throw new AppError(409, `Insufficient stock for ${product.name} (${reqItem.color} / ${reqItem.size}).`);
          }
        }

        lineDrafts.push({
          productId: product.id,
          externalProductId: product.externalId,
          slug: product.slug,
          name: product.name,
          image: product.images[0] || '',
          color: reqItem.color,
          size: reqItem.size,
          unitPrice,
          qty,
          subtotal: lineSubtotal,
        });
      }

      const appliedPromo =
        input.promoCode?.trim().toUpperCase() === STORE_RULES.promoCode ? STORE_RULES.promoCode : null;
      const discount = appliedPromo ? Math.round((subtotal * STORE_RULES.promoPercentOff) / 100) : 0;
      const shippingFee = subtotal >= STORE_RULES.freeShippingAbove ? 0 : STORE_RULES.shippingFee;
      const total = Math.max(0, subtotal - discount + shippingFee);

      let orderNumber = generateOrderNumber();
      for (let attempt = 0; attempt < 5; attempt++) {
        const [dup] = await tx
          .select({ id: orders.id })
          .from(orders)
          .where(eq(orders.orderNumber, orderNumber))
          .limit(1);
        if (!dup) break;
        orderNumber = generateOrderNumber();
      }

      const [createdOrder] = await tx
        .insert(orders)
        .values({
          orderNumber,
          userId: input.userId,
          addressSnapshot: input.address,
          subtotal,
          discount,
          shippingFee,
          total,
          promoCode: appliedPromo,
          status: input.payment.mode === 'cod' ? 'placed' : 'confirmed',
          paymentMode: input.payment.mode,
          paymentMethod: input.payment.method,
          paymentLabel: input.payment.label,
          paymentDetail: input.payment.detail || '',
          paymentStatus: input.payment.status,
          paymentReference: input.payment.reference || null,
          verifiedAt: input.payment.verifiedAt ? new Date(input.payment.verifiedAt) : null,
        })
        .returning();

      const insertedItems = await tx
        .insert(orderItems)
        .values(
          lineDrafts.map((line) => ({
            orderId: createdOrder.id,
            ...line,
          }))
        )
        .returning();

      await tx.delete(cartItems).where(eq(cartItems.userId, input.userId));

      return { order: createdOrder, items: insertedItems };
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError('Unable to place order right now. Please try again.', error);
  }
}

export async function listUserOrders(userId: number) {
  try {
    const orderRows = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));

    if (orderRows.length === 0) return [];

    const orderIds = orderRows.map((o) => o.id);
    const itemRows = await db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds));
    const itemsByOrder = new Map<number, DbOrderItem[]>();
    for (const item of itemRows) {
      const list = itemsByOrder.get(item.orderId) || [];
      list.push(item);
      itemsByOrder.set(item.orderId, list);
    }

    return orderRows.map((order) => ({
      order,
      items: itemsByOrder.get(order.id) || [],
    }));
  } catch (error) {
    throw sanitizeDbError('Unable to load order history.', error);
  }
}

export async function getUserOrderByNumber(userId: number, orderNumber: string) {
  try {
    const [order] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.userId, userId), eq(orders.orderNumber, orderNumber)))
      .limit(1);
    if (!order) return null;
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    const orderReturns = await db
      .select()
      .from(returns)
      .where(and(eq(returns.orderId, order.id), eq(returns.userId, userId)))
      .orderBy(desc(returns.createdAt));
    return { order, items, returns: orderReturns };
  } catch (error) {
    throw sanitizeDbError('Unable to load order details.', error);
  }
}

export async function listUserReturns(userId: number): Promise<DbReturn[]> {
  try {
    return await db
      .select()
      .from(returns)
      .where(eq(returns.userId, userId))
      .orderBy(desc(returns.createdAt));
  } catch (error) {
    throw sanitizeDbError('Unable to load returns.', error);
  }
}

export async function createUserReturn(input: {
  userId: number;
  orderNumber: string;
  items: { orderItemId: number }[];
  reason: string;
  method: string;
}): Promise<DbReturn> {
  if (!input.items.length) throw new AppError(400, 'Select at least one item to return.');
  try {
    const [order] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.orderNumber, input.orderNumber), eq(orders.userId, input.userId)))
      .limit(1);
    if (!order) throw new AppError(404, 'Order not found.');

    const selectedIds = input.items.map((i) => i.orderItemId);
    const matchedItems = await db
      .select()
      .from(orderItems)
      .where(and(eq(orderItems.orderId, order.id), inArray(orderItems.id, selectedIds)));
    if (!matchedItems.length) throw new AppError(400, 'No matching items found on this order.');

    const snapshot: ReturnLineSnapshot[] = matchedItems.map((it) => ({
      slug: it.slug,
      name: it.name,
      color: it.color,
      size: it.size,
      qty: it.qty,
      price: it.subtotal,
      image: it.image,
    }));
    const refundAmount = matchedItems.reduce((sum, it) => sum + it.subtotal, 0);

    const [created] = await db
      .insert(returns)
      .values({
        returnCode: generateReturnCode(),
        orderId: order.id,
        userId: input.userId,
        items: snapshot,
        reason: input.reason,
        method: input.method || 'Drop off at a store',
        refundAmount,
        status: 'requested',
      })
      .returning();

    return created;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError('Unable to submit return request.', error);
  }
}

export async function listAllOrdersAdmin() {
  try {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  } catch (error) {
    throw sanitizeDbError('Unable to load orders.', error);
  }
}

export async function calculateOrderTotalsFromDb(input: {
  items: { externalProductId: string; color: string; size: string; qty: number }[];
  promoCode?: string;
}): Promise<{ subtotal: number; discount: number; shippingFee: number; total: number; appliedPromo: string | null }> {
  if (!input.items.length) {
    throw new AppError(400, 'Your bag is empty.');
  }

  try {
    const externalIds = Array.from(new Set(input.items.map((i) => i.externalProductId)));
    const productRows = await db.select().from(products).where(inArray(products.externalId, externalIds));
    const productMap = new Map(productRows.map((p) => [p.externalId, p]));

    let subtotal = 0;
    for (const reqItem of input.items) {
      const product = productMap.get(reqItem.externalProductId);
      if (!product) {
        throw new AppError(400, 'One or more items in your bag are no longer available.');
      }
      const qty = Math.max(1, Math.min(10, Math.round(reqItem.qty)));
      subtotal += getEffectiveDbPrice(product) * qty;
    }

    const appliedPromo =
      input.promoCode?.trim().toUpperCase() === STORE_RULES.promoCode ? STORE_RULES.promoCode : null;
    const discount = appliedPromo ? Math.round((subtotal * STORE_RULES.promoPercentOff) / 100) : 0;
    const shippingFee = subtotal >= STORE_RULES.freeShippingAbove ? 0 : STORE_RULES.shippingFee;
    const total = Math.max(0, subtotal - discount + shippingFee);
    return { subtotal, discount, shippingFee, total, appliedPromo };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError('Unable to calculate order total.', error);
  }
}

export async function createPaymentIntentRecord(input: {
  razorpayOrderId: string;
  userId: number;
  itemsSnapshot: { externalProductId: string; color: string; size: string; qty: number }[];
  promoCode: string | null;
  amountInr: number;
  amountPaise: number;
}): Promise<DbPaymentIntent> {
  try {
    const [created] = await db
      .insert(paymentIntents)
      .values({
        razorpayOrderId: input.razorpayOrderId,
        userId: input.userId,
        itemsSnapshot: input.itemsSnapshot,
        promoCode: input.promoCode,
        amountInr: input.amountInr,
        amountPaise: input.amountPaise,
        currency: 'INR',
        status: 'created',
      })
      .returning();
    return created;
  } catch (error) {
    throw sanitizeDbError('Unable to initialize payment record.', error);
  }
}

export async function getPaymentIntentForUser(userId: number, razorpayOrderId: string): Promise<DbPaymentIntent | null> {
  try {
    const [row] = await db
      .select()
      .from(paymentIntents)
      .where(and(eq(paymentIntents.userId, userId), eq(paymentIntents.razorpayOrderId, razorpayOrderId)))
      .limit(1);
    return row ?? null;
  } catch (error) {
    throw sanitizeDbError('Unable to load payment record.', error);
  }
}

export async function consumePaymentIntentAndCreateOrder(input: {
  intentId: number;
  userId: number;
  razorpayPaymentId: string;
  address: OrderAddressSnapshot;
  payment: {
    method: OrderPaymentMethod;
    label: string;
    detail: string;
  };
}): Promise<{ order: DbOrder; items: DbOrderItem[] }> {
  try {
    return await db.transaction(async (tx) => {
      // Atomic single-use claim prevents duplicate orders or payment replay attacks.
      const [claimed] = await tx
        .update(paymentIntents)
        .set({
          status: 'consumed',
          razorpayPaymentId: input.razorpayPaymentId,
          verifiedAt: new Date(),
        })
        .where(
          and(
            eq(paymentIntents.id, input.intentId),
            eq(paymentIntents.userId, input.userId),
            eq(paymentIntents.status, 'created')
          )
        )
        .returning();

      if (!claimed) {
        throw new AppError(409, 'This payment has already been processed.');
      }

      const itemsList = claimed.itemsSnapshot;
      const externalIds = Array.from(new Set(itemsList.map((i) => i.externalProductId)));
      const productRows = await tx.select().from(products).where(inArray(products.externalId, externalIds));
      const productMap = new Map(productRows.map((p) => [p.externalId, p]));

      const lineDrafts: {
        productId: number;
        externalProductId: string;
        slug: string;
        name: string;
        image: string;
        color: string;
        size: string;
        unitPrice: number;
        qty: number;
        subtotal: number;
      }[] = [];

      let subtotal = 0;
      for (const reqItem of itemsList) {
        const product = productMap.get(reqItem.externalProductId);
        if (!product) {
          throw new AppError(400, 'One or more items in your bag are no longer available.');
        }
        const qty = Math.max(1, Math.min(10, Math.round(reqItem.qty)));
        const unitPrice = getEffectiveDbPrice(product);
        const lineSubtotal = unitPrice * qty;
        subtotal += lineSubtotal;

        const [variant] = await tx
          .select()
          .from(productVariants)
          .where(
            and(
              eq(productVariants.productId, product.id),
              eq(productVariants.color, reqItem.color),
              eq(productVariants.size, reqItem.size)
            )
          )
          .limit(1);

        if (variant) {
          const updatedVariant = await tx
            .update(productVariants)
            .set({ stockQuantity: sql`${productVariants.stockQuantity} - ${qty}` })
            .where(and(eq(productVariants.id, variant.id), gte(productVariants.stockQuantity, qty)))
            .returning({ id: productVariants.id });
          if (!updatedVariant.length) {
            throw new AppError(409, `Insufficient stock for ${product.name} (${reqItem.color} / ${reqItem.size}).`);
          }
        }

        lineDrafts.push({
          productId: product.id,
          externalProductId: product.externalId,
          slug: product.slug,
          name: product.name,
          image: product.images[0] || '',
          color: reqItem.color,
          size: reqItem.size,
          unitPrice,
          qty,
          subtotal: lineSubtotal,
        });
      }

      const appliedPromo =
        claimed.promoCode?.trim().toUpperCase() === STORE_RULES.promoCode ? STORE_RULES.promoCode : null;
      const discount = appliedPromo ? Math.round((subtotal * STORE_RULES.promoPercentOff) / 100) : 0;
      const shippingFee = subtotal >= STORE_RULES.freeShippingAbove ? 0 : STORE_RULES.shippingFee;
      const total = Math.max(0, subtotal - discount + shippingFee);

      let orderNumber = generateOrderNumber();
      for (let attempt = 0; attempt < 5; attempt++) {
        const [dup] = await tx
          .select({ id: orders.id })
          .from(orders)
          .where(eq(orders.orderNumber, orderNumber))
          .limit(1);
        if (!dup) break;
        orderNumber = generateOrderNumber();
      }

      const [createdOrder] = await tx
        .insert(orders)
        .values({
          orderNumber,
          userId: input.userId,
          addressSnapshot: input.address,
          subtotal,
          discount,
          shippingFee,
          total,
          promoCode: appliedPromo,
          status: 'confirmed',
          paymentMode: 'online',
          paymentMethod: input.payment.method,
          paymentLabel: input.payment.label,
          paymentDetail: input.payment.detail,
          paymentStatus: 'paid',
          paymentReference: input.razorpayPaymentId,
          verifiedAt: new Date(),
        })
        .returning();

      const insertedItems = await tx
        .insert(orderItems)
        .values(lineDrafts.map((line) => ({ orderId: createdOrder.id, ...line })))
        .returning();

      await tx.delete(cartItems).where(eq(cartItems.userId, input.userId));

      return { order: createdOrder, items: insertedItems };
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError('Unable to finalize paid order.', error);
  }
}
