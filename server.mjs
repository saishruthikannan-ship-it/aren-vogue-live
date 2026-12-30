var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server.ts
import "dotenv/config";
import cors from "cors";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// server/routes/index.ts
import { Router } from "express";

// src/db/queries.ts
import crypto from "node:crypto";
import { and, desc, eq, gte, inArray, sql } from "drizzle-orm";

// src/db/index.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// src/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  addresses: () => addresses,
  cartItems: () => cartItems,
  categories: () => categories,
  orderItems: () => orderItems,
  orders: () => orders,
  paymentIntents: () => paymentIntents,
  productVariants: () => productVariants,
  products: () => products,
  returns: () => returns,
  savedPaymentMethods: () => savedPaymentMethods,
  users: () => users,
  wishlistItems: () => wishlistItems
});
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex
} from "drizzle-orm/pg-core";
var users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull(),
  fullName: text("full_name").notNull().default(""),
  phone: text("phone").notNull().default(""),
  dateOfBirth: text("date_of_birth").notNull().default(""),
  role: text("role").notNull().default("customer"),
  orderUpdatesEmail: boolean("order_updates_email").notNull().default(true),
  orderUpdatesSms: boolean("order_updates_sms").notNull().default(true),
  marketingEmails: boolean("marketing_emails").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
});
var categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  label: text("label").notNull(),
  image: text("image").notNull(),
  sortOrder: integer("sort_order").notNull().default(0)
});
var products = pgTable("products", {
  id: serial("id").primaryKey(),
  externalId: text("external_id").notNull().unique(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  categorySlug: text("category_slug").notNull(),
  categoryLabel: text("category_label").notNull(),
  price: integer("price").notNull(),
  salePrice: integer("sale_price"),
  tags: jsonb("tags").$type().notNull().default([]),
  sizes: jsonb("sizes").$type().notNull().default([]),
  colors: jsonb("colors").$type().notNull().default([]),
  blurb: text("blurb").notNull().default(""),
  details: jsonb("details").$type().notNull().default([]),
  images: jsonb("images").$type().notNull().default([]),
  imagePosition: text("image_position").default("top"),
  stock: integer("stock").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});
var productVariants = pgTable(
  "product_variants",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    color: text("color").notNull(),
    size: text("size").notNull(),
    stockQuantity: integer("stock_quantity").notNull().default(10)
  },
  (table) => [uniqueIndex("product_variants_prod_color_size_idx").on(table.productId, table.color, table.size)]
);
var addresses = pgTable("addresses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  label: text("label").notNull().default("Home"),
  name: text("name").notNull(),
  line1: text("line1").notNull(),
  line2: text("line2").notNull().default(""),
  city: text("city").notNull(),
  state: text("state").notNull().default(""),
  pincode: text("pincode").notNull().default(""),
  country: text("country").notNull().default("India"),
  phone: text("phone").notNull(),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});
var savedPaymentMethods = pgTable("saved_payment_methods", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  label: text("label").notNull(),
  detail: text("detail").notNull(),
  holderName: text("holder_name").notNull().default(""),
  isDefault: boolean("is_default").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});
var cartItems = pgTable(
  "cart_items",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    variantId: integer("variant_id").references(() => productVariants.id, { onDelete: "set null" }),
    color: text("color").notNull(),
    size: text("size").notNull(),
    qty: integer("qty").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [uniqueIndex("cart_items_user_prod_color_size_idx").on(table.userId, table.productId, table.color, table.size)]
);
var wishlistItems = pgTable(
  "wishlist_items",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    productId: integer("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [uniqueIndex("wishlist_items_user_product_idx").on(table.userId, table.productId)]
);
var orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  addressSnapshot: jsonb("address_snapshot").$type().notNull(),
  subtotal: integer("subtotal").notNull(),
  discount: integer("discount").notNull().default(0),
  shippingFee: integer("shipping_fee").notNull().default(0),
  total: integer("total").notNull(),
  promoCode: text("promo_code"),
  status: text("status").notNull().default("placed"),
  paymentMode: text("payment_mode").$type().notNull().default("cod"),
  paymentMethod: text("payment_method").$type().notNull().default("cod"),
  paymentLabel: text("payment_label").notNull().default("Cash on Delivery"),
  paymentDetail: text("payment_detail").notNull().default(""),
  paymentStatus: text("payment_status").$type().notNull().default("pending_cod"),
  paymentReference: text("payment_reference"),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  trackingNumber: text("tracking_number"),
  courierName: text("courier_name"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});
var orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: integer("product_id").notNull().references(() => products.id, { onDelete: "restrict" }),
  externalProductId: text("external_product_id").notNull(),
  slug: text("slug").notNull(),
  name: text("name").notNull(),
  image: text("image").notNull(),
  color: text("color").notNull(),
  size: text("size").notNull(),
  unitPrice: integer("unit_price").notNull(),
  qty: integer("qty").notNull(),
  subtotal: integer("subtotal").notNull()
});
var returns = pgTable("returns", {
  id: serial("id").primaryKey(),
  returnCode: text("return_code").notNull().unique(),
  orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  items: jsonb("items").$type().notNull().default([]),
  reason: text("reason").notNull(),
  method: text("method").notNull().default("Drop off at a store"),
  refundAmount: integer("refund_amount").notNull().default(0),
  status: text("status").notNull().default("requested"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});
var paymentIntents = pgTable("payment_intents", {
  id: serial("id").primaryKey(),
  razorpayOrderId: text("razorpay_order_id").notNull().unique(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  itemsSnapshot: jsonb("items_snapshot").$type().notNull(),
  promoCode: text("promo_code"),
  amountInr: integer("amount_inr").notNull(),
  amountPaise: integer("amount_paise").notNull(),
  currency: text("currency").notNull().default("INR"),
  status: text("status").notNull().default("created"),
  razorpayPaymentId: text("razorpay_payment_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  verifiedAt: timestamp("verified_at", { withTimezone: true })
});

// src/db/index.ts
var pool = new Pool({
  host: process.env.SQL_HOST || "localhost",
  port: Number(process.env.SQL_PORT || 5432),
  user: process.env.SQL_USER,
  password: process.env.SQL_PASSWORD,
  database: process.env.SQL_DB_NAME,
  ssl: false,
  max: 10,
  idleTimeoutMillis: 3e4,
  connectionTimeoutMillis: 2e4,
  keepAlive: true
});
pool.on("error", (err) => {
  console.warn("[DB] Idle database connection dropped, pool will reconnect:", err.message);
});
var TRANSIENT_PG_CODES = /* @__PURE__ */ new Set(["ENOENT", "ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "EPIPE", "57P01", "57P03", "08001", "08006"]);
function isTransientDbError(err) {
  if (!err || typeof err !== "object") return false;
  const record = err;
  if (typeof record.code === "string" && TRANSIENT_PG_CODES.has(record.code)) return true;
  if (typeof record.message === "string") {
    const msg = record.message.toLowerCase();
    if (msg.includes("connection terminated") || msg.includes("connection timeout") || msg.includes("enoent") || msg.includes("socket") || msg.includes("starting up")) {
      return true;
    }
  }
  if (record.cause && record.cause !== err) {
    return isTransientDbError(record.cause);
  }
  return false;
}
async function withDbRetry(operation, maxRetries = 2) {
  let attempt = 0;
  while (true) {
    try {
      return await operation();
    } catch (err) {
      if (attempt >= maxRetries || !isTransientDbError(err)) {
        throw err;
      }
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, attempt * 900));
    }
  }
}
var db = drizzle(pool, { schema: schema_exports });

// src/db/queries.ts
var STORE_RULES = {
  freeShippingAbove: 2e3,
  shippingFee: 99,
  promoCode: "WELCOME10",
  promoPercentOff: 10
};
function sanitizeDbError(message, error) {
  console.error(`[DB] ${message}:`, error);
  return new Error(message, { cause: error });
}
var AppError = class extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
};
function getEffectiveDbPrice(product) {
  return product.salePrice && product.salePrice > 0 ? product.salePrice : product.price;
}
async function getOrCreateUser(input) {
  try {
    return await withDbRetry(async () => {
      const existing = await db.select().from(users).where(eq(users.uid, input.uid)).limit(1);
      if (existing[0]) {
        const [updated] = await db.update(users).set({
          email: input.email || existing[0].email,
          fullName: existing[0].fullName || input.fullName || "",
          updatedAt: /* @__PURE__ */ new Date()
        }).where(eq(users.uid, input.uid)).returning();
        return { user: updated, isNew: false };
      }
      const [inserted] = await db.insert(users).values({
        uid: input.uid,
        email: input.email,
        fullName: input.fullName || "",
        role: "customer"
      }).onConflictDoUpdate({
        target: users.uid,
        set: {
          email: input.email,
          updatedAt: /* @__PURE__ */ new Date()
        }
      }).returning();
      return { user: inserted, isNew: true };
    });
  } catch (error) {
    throw sanitizeDbError("Unable to sync user account.", error);
  }
}
async function updateUserProfile(userId, input) {
  try {
    const [updated] = await db.update(users).set({
      fullName: input.fullName,
      phone: input.phone,
      dateOfBirth: input.dateOfBirth,
      orderUpdatesEmail: input.orderUpdatesEmail,
      orderUpdatesSms: input.orderUpdatesSms,
      marketingEmails: input.marketingEmails,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq(users.id, userId)).returning();
    if (!updated) throw new AppError(404, "User profile not found.");
    return updated;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError("Unable to update user profile.", error);
  }
}
async function listCategories() {
  try {
    return await withDbRetry(() => db.select().from(categories).orderBy(categories.sortOrder, categories.id));
  } catch (error) {
    throw sanitizeDbError("Unable to load categories.", error);
  }
}
async function listProducts(filters) {
  try {
    const rows = await withDbRetry(
      () => db.select().from(products).where(eq(products.active, true)).orderBy(products.id)
    );
    const catFilter = filters?.category?.trim().toLowerCase() || "";
    const searchFilter = filters?.search?.trim().toLowerCase() || "";
    const tagFilter = filters?.tag?.trim().toLowerCase() || "";
    return rows.filter((p) => {
      if (catFilter && catFilter !== "all") {
        if (catFilter === "sale") {
          if (!p.salePrice && !p.tags.includes("sale")) return false;
        } else if (catFilter === "men") {
          if (!p.categorySlug.startsWith("men")) return false;
        } else if (catFilter === "women") {
          if (!p.categorySlug.startsWith("women")) return false;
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
    throw sanitizeDbError("Unable to load products.", error);
  }
}
async function getProductBySlug(slug) {
  try {
    return await withDbRetry(async () => {
      const [product] = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
      if (!product) return null;
      const variants = await db.select().from(productVariants).where(eq(productVariants.productId, product.id));
      return { product, variants };
    });
  } catch (error) {
    throw sanitizeDbError("Unable to load product details.", error);
  }
}
async function listUserAddresses(userId) {
  try {
    return await db.select().from(addresses).where(eq(addresses.userId, userId)).orderBy(desc(addresses.isDefault), desc(addresses.createdAt));
  } catch (error) {
    throw sanitizeDbError("Unable to load saved addresses.", error);
  }
}
async function createUserAddress(userId, input) {
  try {
    return await db.transaction(async (tx) => {
      const existing = await tx.select({ id: addresses.id }).from(addresses).where(eq(addresses.userId, userId));
      const shouldBeDefault = existing.length === 0 || input.isDefault;
      if (shouldBeDefault) {
        await tx.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, userId));
      }
      const [created] = await tx.insert(addresses).values({
        userId,
        label: input.label || "Home",
        name: input.name,
        line1: input.line1,
        line2: input.line2 || "",
        city: input.city,
        state: input.state || "",
        pincode: input.pincode || "",
        country: input.country || "India",
        phone: input.phone,
        isDefault: shouldBeDefault
      }).returning();
      return created;
    });
  } catch (error) {
    throw sanitizeDbError("Unable to save address.", error);
  }
}
async function updateUserAddress(userId, addressId, input) {
  try {
    return await db.transaction(async (tx) => {
      if (input.isDefault) {
        await tx.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, userId));
      }
      const [updated] = await tx.update(addresses).set({
        label: input.label || "Home",
        name: input.name,
        line1: input.line1,
        line2: input.line2 || "",
        city: input.city,
        state: input.state || "",
        pincode: input.pincode || "",
        country: input.country || "India",
        phone: input.phone,
        ...input.isDefault !== void 0 ? { isDefault: input.isDefault } : {}
      }).where(and(eq(addresses.id, addressId), eq(addresses.userId, userId))).returning();
      if (!updated) throw new AppError(404, "Address not found.");
      return updated;
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError("Unable to update address.", error);
  }
}
async function setDefaultUserAddress(userId, addressId) {
  try {
    await db.transaction(async (tx) => {
      const [owned] = await tx.select({ id: addresses.id }).from(addresses).where(and(eq(addresses.id, addressId), eq(addresses.userId, userId))).limit(1);
      if (!owned) throw new AppError(404, "Address not found.");
      await tx.update(addresses).set({ isDefault: false }).where(eq(addresses.userId, userId));
      await tx.update(addresses).set({ isDefault: true }).where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)));
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError("Unable to update default address.", error);
  }
}
async function deleteUserAddress(userId, addressId) {
  try {
    await db.transaction(async (tx) => {
      const [deleted] = await tx.delete(addresses).where(and(eq(addresses.id, addressId), eq(addresses.userId, userId))).returning();
      if (!deleted) throw new AppError(404, "Address not found.");
      if (deleted.isDefault) {
        const [next] = await tx.select({ id: addresses.id }).from(addresses).where(eq(addresses.userId, userId)).orderBy(desc(addresses.createdAt)).limit(1);
        if (next) {
          await tx.update(addresses).set({ isDefault: true }).where(eq(addresses.id, next.id));
        }
      }
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError("Unable to delete address.", error);
  }
}
async function listSavedPaymentMethods(userId) {
  try {
    return await db.select().from(savedPaymentMethods).where(eq(savedPaymentMethods.userId, userId)).orderBy(desc(savedPaymentMethods.isDefault), desc(savedPaymentMethods.createdAt));
  } catch (error) {
    throw sanitizeDbError("Unable to load saved payment methods.", error);
  }
}
async function addSavedPaymentMethod(userId, input) {
  try {
    return await db.transaction(async (tx) => {
      const existing = await tx.select({ id: savedPaymentMethods.id }).from(savedPaymentMethods).where(eq(savedPaymentMethods.userId, userId));
      const shouldBeDefault = existing.length === 0 || input.isDefault;
      if (shouldBeDefault) {
        await tx.update(savedPaymentMethods).set({ isDefault: false }).where(eq(savedPaymentMethods.userId, userId));
      }
      const [created] = await tx.insert(savedPaymentMethods).values({
        userId,
        type: input.type,
        label: input.label,
        detail: input.detail,
        holderName: input.holderName || "",
        isDefault: shouldBeDefault
      }).returning();
      return created;
    });
  } catch (error) {
    throw sanitizeDbError("Unable to save payment method.", error);
  }
}
async function setDefaultSavedPaymentMethod(userId, paymentId) {
  try {
    await db.transaction(async (tx) => {
      const [owned] = await tx.select({ id: savedPaymentMethods.id }).from(savedPaymentMethods).where(and(eq(savedPaymentMethods.id, paymentId), eq(savedPaymentMethods.userId, userId))).limit(1);
      if (!owned) throw new AppError(404, "Payment method not found.");
      await tx.update(savedPaymentMethods).set({ isDefault: false }).where(eq(savedPaymentMethods.userId, userId));
      await tx.update(savedPaymentMethods).set({ isDefault: true }).where(and(eq(savedPaymentMethods.id, paymentId), eq(savedPaymentMethods.userId, userId)));
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError("Unable to update default payment method.", error);
  }
}
async function deleteSavedPaymentMethod(userId, paymentId) {
  try {
    await db.transaction(async (tx) => {
      const [deleted] = await tx.delete(savedPaymentMethods).where(and(eq(savedPaymentMethods.id, paymentId), eq(savedPaymentMethods.userId, userId))).returning();
      if (!deleted) throw new AppError(404, "Payment method not found.");
      if (deleted.isDefault) {
        const [next] = await tx.select({ id: savedPaymentMethods.id }).from(savedPaymentMethods).where(eq(savedPaymentMethods.userId, userId)).orderBy(desc(savedPaymentMethods.createdAt)).limit(1);
        if (next) {
          await tx.update(savedPaymentMethods).set({ isDefault: true }).where(eq(savedPaymentMethods.id, next.id));
        }
      }
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError("Unable to remove payment method.", error);
  }
}
async function getUserCart(userId) {
  try {
    const rows = await db.select({
      cartItemId: cartItems.id,
      color: cartItems.color,
      size: cartItems.size,
      qty: cartItems.qty,
      externalId: products.externalId,
      slug: products.slug,
      name: products.name,
      price: products.price,
      salePrice: products.salePrice,
      images: products.images
    }).from(cartItems).innerJoin(products, eq(cartItems.productId, products.id)).where(eq(cartItems.userId, userId)).orderBy(cartItems.createdAt, cartItems.id);
    return rows.map((r) => ({
      cartItemId: r.cartItemId,
      id: r.externalId,
      slug: r.slug,
      name: r.name,
      price: getEffectiveDbPrice({ price: r.price, salePrice: r.salePrice }),
      image: r.images[0] || "",
      color: r.color,
      size: r.size,
      qty: r.qty
    }));
  } catch (error) {
    throw sanitizeDbError("Unable to load shopping bag.", error);
  }
}
async function upsertCartItem(userId, input) {
  try {
    const [product] = await db.select().from(products).where(eq(products.externalId, input.externalProductId)).limit(1);
    if (!product) throw new AppError(404, "Product not found.");
    const [variant] = await db.select({ id: productVariants.id }).from(productVariants).where(
      and(
        eq(productVariants.productId, product.id),
        eq(productVariants.color, input.color),
        eq(productVariants.size, input.size)
      )
    ).limit(1);
    const qtyToAdd = Math.max(1, Math.min(10, Math.round(input.qty)));
    const [existing] = await db.select().from(cartItems).where(
      and(
        eq(cartItems.userId, userId),
        eq(cartItems.productId, product.id),
        eq(cartItems.color, input.color),
        eq(cartItems.size, input.size)
      )
    ).limit(1);
    if (existing) {
      await db.update(cartItems).set({ qty: Math.min(10, existing.qty + qtyToAdd) }).where(eq(cartItems.id, existing.id));
    } else {
      await db.insert(cartItems).values({
        userId,
        productId: product.id,
        variantId: variant?.id ?? null,
        color: input.color,
        size: input.size,
        qty: qtyToAdd
      });
    }
    return getUserCart(userId);
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError("Unable to update shopping bag.", error);
  }
}
async function updateCartItemQty(userId, cartItemId, qty, size) {
  try {
    if (qty < 1) {
      await db.delete(cartItems).where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)));
    } else {
      const [item] = await db.select().from(cartItems).where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId))).limit(1);
      if (!item) throw new AppError(404, "Bag item not found.");
      const nextSize = size?.trim() || item.size;
      const [variant] = await db.select({ id: productVariants.id }).from(productVariants).where(
        and(
          eq(productVariants.productId, item.productId),
          eq(productVariants.color, item.color),
          eq(productVariants.size, nextSize)
        )
      ).limit(1);
      if (nextSize !== item.size) {
        const [clash] = await db.select().from(cartItems).where(
          and(
            eq(cartItems.userId, userId),
            eq(cartItems.productId, item.productId),
            eq(cartItems.color, item.color),
            eq(cartItems.size, nextSize)
          )
        ).limit(1);
        if (clash && clash.id !== item.id) {
          await db.update(cartItems).set({ qty: Math.min(10, clash.qty + Math.min(10, Math.round(qty))) }).where(eq(cartItems.id, clash.id));
          await db.delete(cartItems).where(eq(cartItems.id, item.id));
          return getUserCart(userId);
        }
      }
      await db.update(cartItems).set({
        qty: Math.min(10, Math.round(qty)),
        size: nextSize,
        variantId: variant?.id ?? item.variantId
      }).where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)));
    }
    return getUserCart(userId);
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError("Unable to update bag item.", error);
  }
}
async function removeCartItem(userId, cartItemId) {
  try {
    await db.delete(cartItems).where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)));
    return getUserCart(userId);
  } catch (error) {
    throw sanitizeDbError("Unable to remove bag item.", error);
  }
}
async function clearUserCart(userId) {
  try {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  } catch (error) {
    throw sanitizeDbError("Unable to clear shopping bag.", error);
  }
}
async function getUserWishlist(userId) {
  try {
    const rows = await db.select({ externalId: products.externalId }).from(wishlistItems).innerJoin(products, eq(wishlistItems.productId, products.id)).where(eq(wishlistItems.userId, userId)).orderBy(desc(wishlistItems.createdAt));
    return rows.map((r) => r.externalId);
  } catch (error) {
    throw sanitizeDbError("Unable to load wishlist.", error);
  }
}
async function toggleUserWishlist(userId, externalProductId) {
  try {
    const [product] = await db.select({ id: products.id }).from(products).where(eq(products.externalId, externalProductId)).limit(1);
    if (!product) throw new AppError(404, "Product not found.");
    const [existing] = await db.select({ id: wishlistItems.id }).from(wishlistItems).where(and(eq(wishlistItems.userId, userId), eq(wishlistItems.productId, product.id))).limit(1);
    let added = false;
    if (existing) {
      await db.delete(wishlistItems).where(eq(wishlistItems.id, existing.id));
    } else {
      await db.insert(wishlistItems).values({ userId, productId: product.id }).onConflictDoNothing({ target: [wishlistItems.userId, wishlistItems.productId] });
      added = true;
    }
    const wishlist = await getUserWishlist(userId);
    return { added, wishlist };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError("Unable to update wishlist.", error);
  }
}
function generateOrderNumber() {
  const num = crypto.randomInt(1e4, 99999);
  return `AV-${num}`;
}
function generateReturnCode() {
  const num = crypto.randomInt(1e4, 99999);
  return `RT-${num}`;
}
async function createOrderFromItems(input) {
  if (!input.items.length) {
    throw new AppError(400, "Your bag is empty.");
  }
  try {
    return await db.transaction(async (tx) => {
      const externalIds = Array.from(new Set(input.items.map((i) => i.externalProductId)));
      const productRows = await tx.select().from(products).where(inArray(products.externalId, externalIds));
      const productMap = new Map(productRows.map((p) => [p.externalId, p]));
      const lineDrafts = [];
      let subtotal = 0;
      for (const reqItem of input.items) {
        const product = productMap.get(reqItem.externalProductId);
        if (!product) {
          throw new AppError(400, "One or more items in your bag are no longer available.");
        }
        const qty = Math.max(1, Math.min(10, Math.round(reqItem.qty)));
        const unitPrice = getEffectiveDbPrice(product);
        const lineSubtotal = unitPrice * qty;
        subtotal += lineSubtotal;
        const [variant] = await tx.select().from(productVariants).where(
          and(
            eq(productVariants.productId, product.id),
            eq(productVariants.color, reqItem.color),
            eq(productVariants.size, reqItem.size)
          )
        ).limit(1);
        if (variant) {
          const updatedVariant = await tx.update(productVariants).set({ stockQuantity: sql`${productVariants.stockQuantity} - ${qty}` }).where(and(eq(productVariants.id, variant.id), gte(productVariants.stockQuantity, qty))).returning({ id: productVariants.id });
          if (!updatedVariant.length) {
            throw new AppError(409, `Insufficient stock for ${product.name} (${reqItem.color} / ${reqItem.size}).`);
          }
        }
        lineDrafts.push({
          productId: product.id,
          externalProductId: product.externalId,
          slug: product.slug,
          name: product.name,
          image: product.images[0] || "",
          color: reqItem.color,
          size: reqItem.size,
          unitPrice,
          qty,
          subtotal: lineSubtotal
        });
      }
      const appliedPromo = input.promoCode?.trim().toUpperCase() === STORE_RULES.promoCode ? STORE_RULES.promoCode : null;
      const discount = appliedPromo ? Math.round(subtotal * STORE_RULES.promoPercentOff / 100) : 0;
      const shippingFee = subtotal >= STORE_RULES.freeShippingAbove ? 0 : STORE_RULES.shippingFee;
      const total = Math.max(0, subtotal - discount + shippingFee);
      let orderNumber = generateOrderNumber();
      for (let attempt = 0; attempt < 5; attempt++) {
        const [dup] = await tx.select({ id: orders.id }).from(orders).where(eq(orders.orderNumber, orderNumber)).limit(1);
        if (!dup) break;
        orderNumber = generateOrderNumber();
      }
      const [createdOrder] = await tx.insert(orders).values({
        orderNumber,
        userId: input.userId,
        addressSnapshot: input.address,
        subtotal,
        discount,
        shippingFee,
        total,
        promoCode: appliedPromo,
        status: input.payment.mode === "cod" ? "placed" : "confirmed",
        paymentMode: input.payment.mode,
        paymentMethod: input.payment.method,
        paymentLabel: input.payment.label,
        paymentDetail: input.payment.detail || "",
        paymentStatus: input.payment.status,
        paymentReference: input.payment.reference || null,
        verifiedAt: input.payment.verifiedAt ? new Date(input.payment.verifiedAt) : null
      }).returning();
      const insertedItems = await tx.insert(orderItems).values(
        lineDrafts.map((line) => ({
          orderId: createdOrder.id,
          ...line
        }))
      ).returning();
      await tx.delete(cartItems).where(eq(cartItems.userId, input.userId));
      return { order: createdOrder, items: insertedItems };
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError("Unable to place order right now. Please try again.", error);
  }
}
async function listUserOrders(userId) {
  try {
    const orderRows = await db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
    if (orderRows.length === 0) return [];
    const orderIds = orderRows.map((o) => o.id);
    const itemRows = await db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds));
    const itemsByOrder = /* @__PURE__ */ new Map();
    for (const item of itemRows) {
      const list = itemsByOrder.get(item.orderId) || [];
      list.push(item);
      itemsByOrder.set(item.orderId, list);
    }
    return orderRows.map((order) => ({
      order,
      items: itemsByOrder.get(order.id) || []
    }));
  } catch (error) {
    throw sanitizeDbError("Unable to load order history.", error);
  }
}
async function getUserOrderByNumber(userId, orderNumber) {
  try {
    const [order] = await db.select().from(orders).where(and(eq(orders.userId, userId), eq(orders.orderNumber, orderNumber))).limit(1);
    if (!order) return null;
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    const orderReturns = await db.select().from(returns).where(and(eq(returns.orderId, order.id), eq(returns.userId, userId))).orderBy(desc(returns.createdAt));
    return { order, items, returns: orderReturns };
  } catch (error) {
    throw sanitizeDbError("Unable to load order details.", error);
  }
}
async function listUserReturns(userId) {
  try {
    return await db.select().from(returns).where(eq(returns.userId, userId)).orderBy(desc(returns.createdAt));
  } catch (error) {
    throw sanitizeDbError("Unable to load returns.", error);
  }
}
async function createUserReturn(input) {
  if (!input.items.length) throw new AppError(400, "Select at least one item to return.");
  try {
    const [order] = await db.select().from(orders).where(and(eq(orders.orderNumber, input.orderNumber), eq(orders.userId, input.userId))).limit(1);
    if (!order) throw new AppError(404, "Order not found.");
    const selectedIds = input.items.map((i) => i.orderItemId);
    const matchedItems = await db.select().from(orderItems).where(and(eq(orderItems.orderId, order.id), inArray(orderItems.id, selectedIds)));
    if (!matchedItems.length) throw new AppError(400, "No matching items found on this order.");
    const snapshot = matchedItems.map((it) => ({
      slug: it.slug,
      name: it.name,
      color: it.color,
      size: it.size,
      qty: it.qty,
      price: it.subtotal,
      image: it.image
    }));
    const refundAmount = matchedItems.reduce((sum, it) => sum + it.subtotal, 0);
    const [created] = await db.insert(returns).values({
      returnCode: generateReturnCode(),
      orderId: order.id,
      userId: input.userId,
      items: snapshot,
      reason: input.reason,
      method: input.method || "Drop off at a store",
      refundAmount,
      status: "requested"
    }).returning();
    return created;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError("Unable to submit return request.", error);
  }
}
async function listAllOrdersAdmin() {
  try {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  } catch (error) {
    throw sanitizeDbError("Unable to load orders.", error);
  }
}
async function calculateOrderTotalsFromDb(input) {
  if (!input.items.length) {
    throw new AppError(400, "Your bag is empty.");
  }
  try {
    const externalIds = Array.from(new Set(input.items.map((i) => i.externalProductId)));
    const productRows = await db.select().from(products).where(inArray(products.externalId, externalIds));
    const productMap = new Map(productRows.map((p) => [p.externalId, p]));
    let subtotal = 0;
    for (const reqItem of input.items) {
      const product = productMap.get(reqItem.externalProductId);
      if (!product) {
        throw new AppError(400, "One or more items in your bag are no longer available.");
      }
      const qty = Math.max(1, Math.min(10, Math.round(reqItem.qty)));
      subtotal += getEffectiveDbPrice(product) * qty;
    }
    const appliedPromo = input.promoCode?.trim().toUpperCase() === STORE_RULES.promoCode ? STORE_RULES.promoCode : null;
    const discount = appliedPromo ? Math.round(subtotal * STORE_RULES.promoPercentOff / 100) : 0;
    const shippingFee = subtotal >= STORE_RULES.freeShippingAbove ? 0 : STORE_RULES.shippingFee;
    const total = Math.max(0, subtotal - discount + shippingFee);
    return { subtotal, discount, shippingFee, total, appliedPromo };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError("Unable to calculate order total.", error);
  }
}
async function createPaymentIntentRecord(input) {
  try {
    const [created] = await db.insert(paymentIntents).values({
      razorpayOrderId: input.razorpayOrderId,
      userId: input.userId,
      itemsSnapshot: input.itemsSnapshot,
      promoCode: input.promoCode,
      amountInr: input.amountInr,
      amountPaise: input.amountPaise,
      currency: "INR",
      status: "created"
    }).returning();
    return created;
  } catch (error) {
    throw sanitizeDbError("Unable to initialize payment record.", error);
  }
}
async function getPaymentIntentForUser(userId, razorpayOrderId) {
  try {
    const [row] = await db.select().from(paymentIntents).where(and(eq(paymentIntents.userId, userId), eq(paymentIntents.razorpayOrderId, razorpayOrderId))).limit(1);
    return row ?? null;
  } catch (error) {
    throw sanitizeDbError("Unable to load payment record.", error);
  }
}
async function consumePaymentIntentAndCreateOrder(input) {
  try {
    return await db.transaction(async (tx) => {
      const [claimed] = await tx.update(paymentIntents).set({
        status: "consumed",
        razorpayPaymentId: input.razorpayPaymentId,
        verifiedAt: /* @__PURE__ */ new Date()
      }).where(
        and(
          eq(paymentIntents.id, input.intentId),
          eq(paymentIntents.userId, input.userId),
          eq(paymentIntents.status, "created")
        )
      ).returning();
      if (!claimed) {
        throw new AppError(409, "This payment has already been processed.");
      }
      const itemsList = claimed.itemsSnapshot;
      const externalIds = Array.from(new Set(itemsList.map((i) => i.externalProductId)));
      const productRows = await tx.select().from(products).where(inArray(products.externalId, externalIds));
      const productMap = new Map(productRows.map((p) => [p.externalId, p]));
      const lineDrafts = [];
      let subtotal = 0;
      for (const reqItem of itemsList) {
        const product = productMap.get(reqItem.externalProductId);
        if (!product) {
          throw new AppError(400, "One or more items in your bag are no longer available.");
        }
        const qty = Math.max(1, Math.min(10, Math.round(reqItem.qty)));
        const unitPrice = getEffectiveDbPrice(product);
        const lineSubtotal = unitPrice * qty;
        subtotal += lineSubtotal;
        const [variant] = await tx.select().from(productVariants).where(
          and(
            eq(productVariants.productId, product.id),
            eq(productVariants.color, reqItem.color),
            eq(productVariants.size, reqItem.size)
          )
        ).limit(1);
        if (variant) {
          const updatedVariant = await tx.update(productVariants).set({ stockQuantity: sql`${productVariants.stockQuantity} - ${qty}` }).where(and(eq(productVariants.id, variant.id), gte(productVariants.stockQuantity, qty))).returning({ id: productVariants.id });
          if (!updatedVariant.length) {
            throw new AppError(409, `Insufficient stock for ${product.name} (${reqItem.color} / ${reqItem.size}).`);
          }
        }
        lineDrafts.push({
          productId: product.id,
          externalProductId: product.externalId,
          slug: product.slug,
          name: product.name,
          image: product.images[0] || "",
          color: reqItem.color,
          size: reqItem.size,
          unitPrice,
          qty,
          subtotal: lineSubtotal
        });
      }
      const appliedPromo = claimed.promoCode?.trim().toUpperCase() === STORE_RULES.promoCode ? STORE_RULES.promoCode : null;
      const discount = appliedPromo ? Math.round(subtotal * STORE_RULES.promoPercentOff / 100) : 0;
      const shippingFee = subtotal >= STORE_RULES.freeShippingAbove ? 0 : STORE_RULES.shippingFee;
      const total = Math.max(0, subtotal - discount + shippingFee);
      let orderNumber = generateOrderNumber();
      for (let attempt = 0; attempt < 5; attempt++) {
        const [dup] = await tx.select({ id: orders.id }).from(orders).where(eq(orders.orderNumber, orderNumber)).limit(1);
        if (!dup) break;
        orderNumber = generateOrderNumber();
      }
      const [createdOrder] = await tx.insert(orders).values({
        orderNumber,
        userId: input.userId,
        addressSnapshot: input.address,
        subtotal,
        discount,
        shippingFee,
        total,
        promoCode: appliedPromo,
        status: "confirmed",
        paymentMode: "online",
        paymentMethod: input.payment.method,
        paymentLabel: input.payment.label,
        paymentDetail: input.payment.detail,
        paymentStatus: "paid",
        paymentReference: input.razorpayPaymentId,
        verifiedAt: /* @__PURE__ */ new Date()
      }).returning();
      const insertedItems = await tx.insert(orderItems).values(lineDrafts.map((line) => ({ orderId: createdOrder.id, ...line }))).returning();
      await tx.delete(cartItems).where(eq(cartItems.userId, input.userId));
      return { order: createdOrder, items: insertedItems };
    });
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw sanitizeDbError("Unable to finalize paid order.", error);
  }
}

// src/lib/firebase-admin.ts
import crypto2 from "node:crypto";

// firebase-applet-config.json
var firebase_applet_config_default = {
  projectId: "angelic-pillar-34flp",
  appId: "1:800590113719:web:ccc3141fe6c10598eed632",
  apiKey: "AIzaSyB7EbNnRiZd-_XyMGXv1wDquyWz9XNMdww",
  authDomain: "angelic-pillar-34flp.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-arenvogue-3bc6961a-a9ba-414c-b9d7-a2b053bb4f8c",
  storageBucket: "angelic-pillar-34flp.firebasestorage.app",
  messagingSenderId: "800590113719",
  measurementId: "",
  oAuthClientId: "800590113719-fero6749gc7mg99d8hq2670d0ovutq6s.apps.googleusercontent.com",
  recaptchaSiteKey: ""
};

// src/lib/firebase-admin.ts
var FIREBASE_CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
var certCache = null;
function decodeBase64Url(segment) {
  const padded = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - padded.length % 4) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64");
}
async function getGooglePublicCerts(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && certCache && certCache.expiresAt > now) {
    return certCache.certs;
  }
  const res = await fetch(FIREBASE_CERTS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public certificates (${res.status}).`);
  }
  const certs = await res.json();
  const cacheControl = res.headers.get("cache-control") || "";
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1e3 : 3600 * 1e3;
  certCache = {
    certs,
    expiresAt: now + Math.max(6e4, maxAgeMs)
  };
  return certs;
}
var InvalidAuthTokenError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "InvalidAuthTokenError";
  }
};
var BASE64URL_RE = /^[A-Za-z0-9_-]+$/;
function parseJwtJsonSegment(segment, label) {
  if (!BASE64URL_RE.test(segment)) {
    throw new InvalidAuthTokenError(`Malformed Firebase ID token ${label}.`);
  }
  try {
    const parsed = JSON.parse(decodeBase64Url(segment).toString("utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new InvalidAuthTokenError(`Malformed Firebase ID token ${label}.`);
    }
    return parsed;
  } catch (err) {
    if (err instanceof InvalidAuthTokenError) throw err;
    throw new InvalidAuthTokenError(`Malformed Firebase ID token ${label}.`);
  }
}
async function verifyFirebaseIdToken(idToken) {
  const parts = idToken.split(".");
  if (parts.length !== 3) {
    throw new InvalidAuthTokenError("Malformed Firebase ID token.");
  }
  const [headerB64, payloadB64, signatureB64] = parts;
  if (!BASE64URL_RE.test(signatureB64)) {
    throw new InvalidAuthTokenError("Malformed Firebase ID token signature.");
  }
  const header = parseJwtJsonSegment(headerB64, "header");
  if (header.alg !== "RS256" || typeof header.kid !== "string" || !header.kid) {
    throw new InvalidAuthTokenError("Unsupported Firebase ID token header.");
  }
  let certs = await getGooglePublicCerts(false);
  let pem = certs[header.kid];
  if (!pem) {
    certs = await getGooglePublicCerts(true);
    pem = certs[header.kid];
  }
  if (!pem) {
    throw new InvalidAuthTokenError("Unknown Firebase ID token signing key.");
  }
  const x509 = new crypto2.X509Certificate(pem);
  const verifier = crypto2.createVerify("RSA-SHA256");
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();
  const signature = decodeBase64Url(signatureB64);
  if (!verifier.verify(x509.publicKey, signature)) {
    throw new InvalidAuthTokenError("Invalid Firebase ID token signature.");
  }
  const payload = parseJwtJsonSegment(payloadB64, "payload");
  const nowSec = Math.floor(Date.now() / 1e3);
  const clockSkewSec = 5;
  const expectedIssuer = `https://securetoken.google.com/${firebase_applet_config_default.projectId}`;
  if (payload.iss !== expectedIssuer) {
    throw new InvalidAuthTokenError("Invalid Firebase ID token issuer.");
  }
  if (payload.aud !== firebase_applet_config_default.projectId) {
    throw new InvalidAuthTokenError("Invalid Firebase ID token audience.");
  }
  if (typeof payload.sub !== "string" || !payload.sub || payload.sub.length > 128) {
    throw new InvalidAuthTokenError("Invalid Firebase ID token subject.");
  }
  if (typeof payload.exp !== "number" || payload.exp <= nowSec - clockSkewSec) {
    throw new InvalidAuthTokenError("Firebase ID token has expired.");
  }
  if (typeof payload.iat !== "number" || payload.iat > nowSec + clockSkewSec) {
    throw new InvalidAuthTokenError("Firebase ID token issued-at time is invalid.");
  }
  if (typeof payload.auth_time === "number" && payload.auth_time > nowSec + clockSkewSec) {
    throw new InvalidAuthTokenError("Firebase ID token auth_time is invalid.");
  }
  return {
    ...payload,
    uid: payload.sub,
    sub: payload.sub,
    iss: payload.iss,
    aud: payload.aud,
    iat: payload.iat,
    exp: payload.exp
  };
}
var adminAuth = {
  verifyIdToken: verifyFirebaseIdToken
};

// src/middleware/auth.ts
function extractBearerToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== "string") return null;
  if (!authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}
async function requireAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ success: false, message: "Authentication required." });
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.firebaseUser = decoded;
    const { user } = await getOrCreateUser({
      uid: decoded.uid,
      email: decoded.email || "",
      fullName: decoded.name || ""
    });
    req.dbUser = user;
    next();
  } catch (err) {
    if (err instanceof InvalidAuthTokenError) {
      res.status(401).json({ success: false, message: "Your session expired or is invalid. Please sign in again." });
      return;
    }
    console.error("Auth verification failed:", err);
    res.status(401).json({ success: false, message: "Your session expired or is invalid. Please sign in again." });
  }
}
async function requireAdmin(req, res, next) {
  await requireAuth(req, res, () => {
    if (!req.dbUser || req.dbUser.role !== "admin") {
      res.status(403).json({ success: false, message: "Administrator access required." });
      return;
    }
    next();
  });
}

// server/services/email.ts
var WINDOW_MS = 15 * 60 * 1e3;
var MAX_PER_EMAIL = 3;
var MAX_PER_IP = 10;
var emailBuckets = /* @__PURE__ */ new Map();
var ipBuckets = /* @__PURE__ */ new Map();
function isRateLimited(bucket, key, max) {
  const now = Date.now();
  if (bucket.size > 2e3) {
    for (const [k, v] of bucket) {
      if (v.resetAt <= now) bucket.delete(k);
    }
  }
  const existing = bucket.get(key);
  if (!existing || existing.resetAt <= now) {
    bucket.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (existing.count >= max) return true;
  existing.count += 1;
  return false;
}
function checkEmailRateLimit(clientIp, email) {
  return isRateLimited(ipBuckets, clientIp, MAX_PER_IP) || isRateLimited(emailBuckets, email, MAX_PER_EMAIL);
}
function isValidEmail(raw) {
  if (typeof raw !== "string") return false;
  const email = raw.trim();
  if (email.length < 5 || email.length > 254) return false;
  if (/[\r\n]/.test(email)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}
function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}
async function sendLoginAlertEmail(email, event) {
  const apiKey = process.env.RESEND_API_KEY?.trim() || "";
  const mailFrom = process.env.MAIL_FROM?.trim() || "Aren Vogue <onboarding@resend.dev>";
  if (!apiKey) {
    return {
      sent: false,
      configured: false,
      message: "Signed in, but no email was sent because RESEND_API_KEY is not set in Settings -> Secrets yet."
    };
  }
  const timestamp2 = (/* @__PURE__ */ new Date()).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata"
  });
  const isRegister = event === "register";
  const subject = isRegister ? "Welcome to Aren Vogue \u2014 Account registered" : "New sign-in to your Aren Vogue account";
  const safeEmail = escapeHtml(email);
  const safeTime = escapeHtml(timestamp2);
  const heading = isRegister ? "Welcome to Aren Vogue" : "You signed in to Aren Vogue";
  const bodyCopy = isRegister ? `Your email (${safeEmail}) was just used to register with Aren Vogue.` : `A new sign-in was recorded for your account (${safeEmail}).`;
  const html = `
    <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif;background:#F5F0E8;padding:32px 16px;color:#292522;">
      <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #C6A989;border-radius:16px;padding:32px;">
        <p style="font-family:Georgia,serif;font-style:italic;font-size:24px;color:#3C2415;margin:0 0 16px;">Aren Vogue</p>
        <h1 style="font-size:18px;text-transform:uppercase;letter-spacing:0.04em;margin:0 0 12px;color:#292522;">${heading}</h1>
        <p style="font-size:14px;line-height:1.6;margin:0 0 16px;color:#292522;">${bodyCopy}</p>
        <p style="font-size:13px;color:#6E5643;margin:0 0 20px;">Time: <strong>${safeTime} (IST)</strong></p>
        <p style="font-size:12px;color:#6E5643;line-height:1.5;margin:0;border-top:1px solid #DDD9CE;padding-top:16px;">
          If this wasn&apos;t you, please review your account details immediately.
        </p>
      </div>
    </div>
  `.trim();
  const text2 = `${heading}

${isRegister ? `Your email (${email}) was just used to register with Aren Vogue.` : `A new sign-in was recorded for your account (${email}).`}
Time: ${timestamp2} (IST)

If this wasn't you, please review your account details immediately.`;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: mailFrom,
        to: [email],
        subject,
        html,
        text: text2
      })
    });
    if (!response.ok) {
      let providerMessage = "";
      try {
        const errBody = await response.json();
        if (typeof errBody.message === "string") {
          providerMessage = errBody.message.trim().slice(0, 180);
        }
      } catch {
      }
      return {
        sent: false,
        configured: true,
        message: providerMessage || "Email provider rejected the message. Check RESEND_API_KEY and MAIL_FROM in Settings -> Secrets."
      };
    }
    return {
      sent: true,
      configured: true,
      message: `Confirmation email sent to ${email}.`
    };
  } catch {
    return {
      sent: false,
      configured: true,
      message: "Could not reach the email delivery service. Please try again."
    };
  }
}
var inrFmt = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});
async function sendOrderConfirmationEmail(input) {
  const apiKey = process.env.RESEND_API_KEY?.trim() || "";
  const mailFrom = process.env.MAIL_FROM?.trim() || "Aren Vogue <onboarding@resend.dev>";
  if (!apiKey) {
    return {
      sent: false,
      configured: false,
      message: "Order placed, but confirmation email is not active yet."
    };
  }
  if (!isValidEmail(input.toEmail)) {
    return {
      sent: false,
      configured: true,
      message: "Order placed, but no valid email address was provided for the receipt."
    };
  }
  const timestamp2 = (/* @__PURE__ */ new Date()).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata"
  });
  const safeOrderNo = escapeHtml(input.orderNumber);
  const safeName = escapeHtml(input.customerName || "Valued Customer");
  const safeTime = escapeHtml(timestamp2);
  const safePayLabel = escapeHtml(input.paymentLabel);
  const payBadge = input.paymentStatus === "paid" ? `Paid online${input.paymentReference ? ` \xB7 Ref ${escapeHtml(input.paymentReference)}` : ""}` : "Cash on Delivery (pay at doorstep)";
  const itemsHtml = input.items.map((it) => {
    const meta = [it.color, it.size].filter(Boolean).join(" / ");
    return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #DDD9CE;vertical-align:top;">
            <strong style="display:block;font-size:14px;color:#292522;">${escapeHtml(it.name)}</strong>
            <span style="font-size:12px;color:#6E5643;">${escapeHtml(meta)} \xB7 Qty ${it.qty}</span>
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #DDD9CE;text-align:right;vertical-align:top;font-size:14px;color:#292522;white-space:nowrap;">
            ${escapeHtml(inrFmt.format(it.subtotal))}
          </td>
        </tr>
      `.trim();
  }).join("");
  const addrParts = [
    input.address.line1,
    input.address.line2,
    [input.address.city, input.address.state, input.address.pincode].filter(Boolean).join(", "),
    input.address.country,
    input.address.phone ? `Phone: ${input.address.phone}` : ""
  ].filter((v) => Boolean(v));
  const safeAddressHtml = addrParts.map((line) => escapeHtml(line)).join("<br/>");
  const discountRow = input.discount > 0 ? `<tr>
          <td style="padding:4px 0;font-size:13px;color:#3C2415;">Discount${input.promoCode ? ` (${escapeHtml(input.promoCode)})` : ""}</td>
          <td style="padding:4px 0;font-size:13px;color:#3C2415;text-align:right;">\u2212${escapeHtml(inrFmt.format(input.discount))}</td>
        </tr>` : "";
  const html = `
    <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif;background:#F5F0E8;padding:32px 16px;color:#292522;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #C6A989;border-radius:16px;padding:32px;">
        <p style="font-family:Georgia,serif;font-style:italic;font-size:24px;color:#3C2415;margin:0 0 16px;">Aren Vogue</p>
        <h1 style="font-size:18px;text-transform:uppercase;letter-spacing:0.05em;margin:0 0 8px;color:#292522;">Order Confirmed</h1>
        <p style="font-size:14px;line-height:1.6;margin:0 0 20px;color:#6E5643;">
          Thank you, <strong style="color:#292522;">${safeName}</strong>! We&apos;ve received your order
          <strong style="color:#292522;">${safeOrderNo}</strong> placed on ${safeTime} (IST).
        </p>

        <table style="width:100%;border-collapse:collapse;margin:0 0 16px;">
          <thead>
            <tr>
              <th style="text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;padding-bottom:8px;border-bottom:1px solid #C6A989;">Item</th>
              <th style="text-align:right;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;padding-bottom:8px;border-bottom:1px solid #C6A989;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <table style="width:100%;border-collapse:collapse;margin:0 0 20px;">
          <tr>
            <td style="padding:4px 0;font-size:13px;color:#6E5643;">Subtotal</td>
            <td style="padding:4px 0;font-size:13px;color:#292522;text-align:right;">${escapeHtml(inrFmt.format(input.subtotal))}</td>
          </tr>
          ${discountRow}
          <tr>
            <td style="padding:4px 0;font-size:13px;color:#6E5643;">Shipping</td>
            <td style="padding:4px 0;font-size:13px;color:#292522;text-align:right;">${input.shippingFee > 0 ? escapeHtml(inrFmt.format(input.shippingFee)) : "Free"}</td>
          </tr>
          <tr>
            <td style="padding:10px 0 0;font-size:15px;font-weight:700;color:#292522;border-top:1px solid #C6A989;">Total</td>
            <td style="padding:10px 0 0;font-size:15px;font-weight:700;color:#292522;text-align:right;border-top:1px solid #C6A989;">${escapeHtml(inrFmt.format(input.total))}</td>
          </tr>
        </table>

        <div style="background:#F5F0E8;border:1px solid #DDD9CE;border-radius:12px;padding:16px;margin:0 0 16px;">
          <p style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;margin:0 0 4px;font-weight:700;">Payment</p>
          <p style="font-size:13px;color:#292522;margin:0;"><strong>${safePayLabel}</strong> \u2014 ${payBadge}</p>
        </div>

        <div style="background:#F5F0E8;border:1px solid #DDD9CE;border-radius:12px;padding:16px;">
          <p style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;margin:0 0 4px;font-weight:700;">Delivery Address</p>
          <p style="font-size:13px;line-height:1.5;color:#292522;margin:0;">${safeAddressHtml}</p>
        </div>

        <p style="font-size:12px;color:#6E5643;line-height:1.5;margin:20px 0 0;border-top:1px solid #DDD9CE;padding-top:16px;">
          Estimated delivery: 2 to 5 days via standard insured courier. You can track or manage your order anytime from My Account &rarr; Orders.
        </p>
      </div>
    </div>
  `.trim();
  const textItems = input.items.map((it) => `- ${it.name} (${[it.color, it.size].filter(Boolean).join(" / ")}) x${it.qty}: ${inrFmt.format(it.subtotal)}`).join("\n");
  const text2 = [
    `Aren Vogue \u2014 Order Confirmed`,
    ``,
    `Thank you, ${input.customerName || "Valued Customer"}!`,
    `Order number: ${input.orderNumber}`,
    `Placed: ${timestamp2} (IST)`,
    ``,
    `Items:`,
    textItems,
    ``,
    `Subtotal: ${inrFmt.format(input.subtotal)}`,
    ...input.discount > 0 ? [`Discount${input.promoCode ? ` (${input.promoCode})` : ""}: -${inrFmt.format(input.discount)}`] : [],
    `Shipping: ${input.shippingFee > 0 ? inrFmt.format(input.shippingFee) : "Free"}`,
    `Total: ${inrFmt.format(input.total)}`,
    ``,
    `Payment: ${input.paymentLabel} (${input.paymentStatus === "paid" ? "Paid online" : "Cash on Delivery"})`,
    `Delivery Address: ${addrParts.join(", ")}`,
    ``,
    `Estimated delivery: 2 to 5 days.`
  ].join("\n");
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: mailFrom,
        to: [input.toEmail.trim().toLowerCase()],
        subject: `Order Confirmed \u2014 ${input.orderNumber} | Aren Vogue`,
        html,
        text: text2
      })
    });
    if (!response.ok) {
      let providerMessage = "";
      try {
        const errBody = await response.json();
        if (typeof errBody.message === "string") {
          providerMessage = errBody.message.trim().slice(0, 180);
        }
      } catch {
      }
      return {
        sent: false,
        configured: true,
        message: providerMessage || "Order placed, but the confirmation email could not be delivered."
      };
    }
    return {
      sent: true,
      configured: true,
      message: `Order confirmation sent to ${input.toEmail.trim().toLowerCase()}.`
    };
  } catch {
    return {
      sent: false,
      configured: true,
      message: "Order placed, but the email delivery service could not be reached."
    };
  }
}
function getReturnReasonNote(reason) {
  const normalized = reason.trim().toLowerCase();
  if (normalized.includes("damaged") || normalized.includes("defect") || normalized.includes("broken") || normalized.includes("wrong") || normalized.includes("missing") || normalized.includes("torn") || normalized.includes("stain") || normalized.includes("mistake") || normalized.includes("quality")) {
    return "We're truly sorry your item arrived in less than perfect condition. That's not the experience we want for you, and we'll get this sorted out as quickly as possible.";
  }
  if (normalized.includes("not what i expected") || normalized.includes("unexpected") || normalized.includes("different")) {
    return "We're sorry this piece wasn't quite what you expected. Thank you for giving it a try\u2014we'll gladly process your return and hope to find you a better match next time.";
  }
  if (normalized.includes("doesn't fit") || normalized.includes("fit") || normalized.includes("size")) {
    return "We're sorry the fit wasn't quite right this time. We're happy to process your return and are always here when you'd like to try another size.";
  }
  return "";
}
async function sendReturnConfirmationEmail(input) {
  const apiKey = process.env.RESEND_API_KEY?.trim() || "";
  const mailFrom = process.env.MAIL_FROM?.trim() || "Aren Vogue <onboarding@resend.dev>";
  if (!apiKey) {
    return {
      sent: false,
      configured: false,
      message: "Return requested, but confirmation email is not active yet."
    };
  }
  if (!isValidEmail(input.toEmail)) {
    return {
      sent: false,
      configured: true,
      message: "Return requested, but no valid email address was found for the receipt."
    };
  }
  const timestamp2 = (/* @__PURE__ */ new Date()).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata"
  });
  const safeReturnCode = escapeHtml(input.returnCode);
  const safeOrderNo = escapeHtml(input.orderNumber);
  const safeName = escapeHtml(input.customerName || "Valued Customer");
  const safeTime = escapeHtml(timestamp2);
  const safeReason = escapeHtml(input.reason);
  const safeMethod = escapeHtml(input.method);
  const apologyNote = getReturnReasonNote(input.reason);
  const apologyHtml = apologyNote ? `<p style="font-size:14px;line-height:1.6;margin:0 0 20px;color:#3C2415;background:#F5F0E8;border-left:3px solid #3C2415;padding:12px 16px;border-radius:0 8px 8px 0;">${escapeHtml(apologyNote)}</p>` : "";
  const itemsHtml = input.items.map((it) => {
    const meta = [it.color, it.size].filter(Boolean).join(" / ");
    const lineTotal = it.price * it.qty;
    return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #DDD9CE;vertical-align:top;">
            <strong style="display:block;font-size:14px;color:#292522;">${escapeHtml(it.name)}</strong>
            <span style="font-size:12px;color:#6E5643;">${escapeHtml(meta)} \xB7 Qty ${it.qty}</span>
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #DDD9CE;text-align:right;vertical-align:top;font-size:14px;color:#292522;white-space:nowrap;">
            ${escapeHtml(inrFmt.format(lineTotal))}
          </td>
        </tr>
      `.trim();
  }).join("");
  const html = `
    <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif;background:#F5F0E8;padding:32px 16px;color:#292522;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #C6A989;border-radius:16px;padding:32px;">
        <p style="font-family:Georgia,serif;font-style:italic;font-size:24px;color:#3C2415;margin:0 0 16px;">Aren Vogue</p>
        <h1 style="font-size:18px;text-transform:uppercase;letter-spacing:0.05em;margin:0 0 8px;color:#292522;">Return Request Received</h1>
        <p style="font-size:14px;line-height:1.6;margin:0 0 16px;color:#6E5643;">
          Hi <strong style="color:#292522;">${safeName}</strong>, we&apos;ve received your return request
          <strong style="color:#292522;">${safeReturnCode}</strong> for order
          <strong style="color:#292522;">${safeOrderNo}</strong> on ${safeTime} (IST).
        </p>
        ${apologyHtml}

        <table style="width:100%;border-collapse:collapse;margin:0 0 16px;">
          <thead>
            <tr>
              <th style="text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;padding-bottom:8px;border-bottom:1px solid #C6A989;">Item</th>
              <th style="text-align:right;font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;padding-bottom:8px;border-bottom:1px solid #C6A989;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <table style="width:100%;border-collapse:collapse;margin:0 0 20px;">
          <tr>
            <td style="padding:10px 0 0;font-size:15px;font-weight:700;color:#292522;border-top:1px solid #C6A989;">Estimated Refund</td>
            <td style="padding:10px 0 0;font-size:15px;font-weight:700;color:#292522;text-align:right;border-top:1px solid #C6A989;">${escapeHtml(inrFmt.format(input.refundAmount))}</td>
          </tr>
        </table>

        <div style="background:#F5F0E8;border:1px solid #DDD9CE;border-radius:12px;padding:16px;margin:0 0 16px;">
          <p style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;margin:0 0 4px;font-weight:700;">Return Reason</p>
          <p style="font-size:13px;color:#292522;margin:0;">${safeReason}</p>
        </div>

        <div style="background:#F5F0E8;border:1px solid #DDD9CE;border-radius:12px;padding:16px;">
          <p style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#6E5643;margin:0 0 4px;font-weight:700;">Return Method</p>
          <p style="font-size:13px;color:#292522;margin:0;">${safeMethod}</p>
        </div>

        <p style="font-size:12px;color:#6E5643;line-height:1.5;margin:20px 0 0;border-top:1px solid #DDD9CE;padding-top:16px;">
          Estimated refund timeline: 5 to 7 days after inspection. You can check your return status anytime from My Account &rarr; Orders.
        </p>
      </div>
    </div>
  `.trim();
  const textItems = input.items.map(
    (it) => `- ${it.name} (${[it.color, it.size].filter(Boolean).join(" / ")}) x${it.qty}: ${inrFmt.format(it.price * it.qty)}`
  ).join("\n");
  const text2 = [
    `Aren Vogue \u2014 Return Request Received`,
    ``,
    `Hi ${input.customerName || "Valued Customer"},`,
    `Return code: ${input.returnCode}`,
    `Order number: ${input.orderNumber}`,
    `Requested: ${timestamp2} (IST)`,
    ...apologyNote ? [``, apologyNote] : [],
    ``,
    `Items:`,
    textItems,
    ``,
    `Estimated refund: ${inrFmt.format(input.refundAmount)}`,
    `Return reason: ${input.reason}`,
    `Return method: ${input.method}`,
    ``,
    `Estimated refund timeline: 5 to 7 days after inspection.`
  ].join("\n");
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: mailFrom,
        to: [input.toEmail.trim().toLowerCase()],
        subject: `Return Request Received \u2014 ${input.returnCode} | Aren Vogue`,
        html,
        text: text2
      })
    });
    if (!response.ok) {
      let providerMessage = "";
      try {
        const errBody = await response.json();
        if (typeof errBody.message === "string") {
          providerMessage = errBody.message.trim().slice(0, 180);
        }
      } catch {
      }
      return {
        sent: false,
        configured: true,
        message: providerMessage || "Return requested, but the confirmation email could not be delivered."
      };
    }
    return {
      sent: true,
      configured: true,
      message: `Return confirmation sent to ${input.toEmail.trim().toLowerCase()}.`
    };
  } catch {
    return {
      sent: false,
      configured: true,
      message: "Return requested, but the email delivery service could not be reached."
    };
  }
}

// server/services/razorpay.ts
import crypto3 from "node:crypto";
function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  if (!keyId || !keySecret) return null;
  return { keyId, keySecret };
}
function isRazorpayConfigured() {
  return Boolean(getRazorpayCredentials());
}
function getRazorpayPublicKeyId() {
  return getRazorpayCredentials()?.keyId ?? null;
}
async function createRazorpayOrder(params) {
  const creds = getRazorpayCredentials();
  if (!creds) {
    throw new Error("Online payment gateway is not configured yet.");
  }
  const basicAuth = Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString("base64");
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      amount: params.amountPaise,
      currency: "INR",
      receipt: params.receipt.slice(0, 40),
      notes: params.notes || {}
    })
  });
  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    console.error("[Razorpay] order creation failed:", response.status, errText);
    throw new Error("Could not initialize online payment with the gateway.");
  }
  const data = await response.json();
  if (!data.id || typeof data.amount !== "number") {
    throw new Error("Payment gateway returned an invalid order response.");
  }
  return {
    id: data.id,
    amount: data.amount,
    currency: data.currency || "INR",
    receipt: data.receipt
  };
}
function verifyRazorpaySignature(params) {
  const creds = getRazorpayCredentials();
  if (!creds) return false;
  if (!params.orderId || !params.paymentId || !params.signature) return false;
  const expectedHex = crypto3.createHmac("sha256", creds.keySecret).update(`${params.orderId}|${params.paymentId}`).digest("hex");
  const expectedBuf = Buffer.from(expectedHex, "utf8");
  const actualBuf = Buffer.from(params.signature.trim(), "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto3.timingSafeEqual(expectedBuf, actualBuf);
}
function mapRazorpayMethod(raw) {
  const rawMethod = typeof raw.method === "string" ? raw.method.toLowerCase() : "";
  if (rawMethod === "upi") {
    const vpa = typeof raw.vpa === "string" ? raw.vpa : "";
    return { method: "upi", label: "UPI", detail: vpa || "Verified UPI payment" };
  }
  if (rawMethod === "card") {
    const card = raw.card || {};
    const network = typeof card.network === "string" ? card.network : "Card";
    const last4 = typeof card.last4 === "string" ? card.last4 : "";
    return {
      method: "card",
      label: `${network} Card`,
      detail: last4 ? `Ending in ${last4}` : "Verified card payment"
    };
  }
  if (rawMethod === "netbanking") {
    const bank = typeof raw.bank === "string" ? raw.bank : "";
    return { method: "netbanking", label: "Net Banking", detail: bank || "Verified bank transfer" };
  }
  if (rawMethod === "wallet") {
    const wallet = typeof raw.wallet === "string" ? raw.wallet : "";
    return { method: "wallet", label: "Digital Wallet", detail: wallet || "Verified wallet payment" };
  }
  if (rawMethod === "emi") {
    return { method: "emi", label: "EMI", detail: "Verified EMI payment" };
  }
  return { method: "card", label: "Online Payment", detail: "Verified via Razorpay" };
}
async function fetchAndVerifyRazorpayPayment(params) {
  const creds = getRazorpayCredentials();
  if (!creds) {
    throw new Error("Online payment gateway is not configured yet.");
  }
  const basicAuth = Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString("base64");
  const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(params.paymentId)}`, {
    method: "GET",
    headers: {
      Authorization: `Basic ${basicAuth}`
    }
  });
  if (!response.ok) {
    console.error("[Razorpay] payment fetch failed:", response.status);
    throw new Error("Could not verify payment status with the gateway.");
  }
  const data = await response.json();
  const status = typeof data.status === "string" ? data.status.toLowerCase() : "";
  const orderId = typeof data.order_id === "string" ? data.order_id : "";
  const amount = typeof data.amount === "number" ? data.amount : -1;
  const currency = typeof data.currency === "string" ? data.currency.toUpperCase() : "";
  if (orderId !== params.expectedOrderId) {
    throw new Error("Payment does not match the order being placed.");
  }
  if (currency !== "INR" || amount !== params.expectedAmountPaise) {
    throw new Error("Paid amount does not match the order total.");
  }
  if (status !== "captured" && status !== "authorized") {
    throw new Error(`Payment is not completed (status: ${status || "unknown"}).`);
  }
  const mapped = mapRazorpayMethod(data);
  return {
    id: params.paymentId,
    orderId,
    amount,
    currency,
    status,
    ...mapped
  };
}

// server/routes/index.ts
function handleRouteError(res, err, fallbackMessage) {
  if (err instanceof AppError) {
    res.status(err.status).json({ success: false, message: err.message });
    return;
  }
  console.error("[API]", fallbackMessage, err);
  res.status(500).json({ success: false, message: fallbackMessage });
}
function serializeProfile(user) {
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
    marketingEmails: user.marketingEmails
  };
}
function serializeAddress(row) {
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
    phone: row.phone
  };
}
function serializePaymentMethod(row) {
  return {
    id: String(row.id),
    dbId: row.id,
    type: row.type,
    label: row.label,
    detail: row.detail,
    holderName: row.holderName || void 0,
    isDefault: row.isDefault
  };
}
function serializeOrder(order, items) {
  return {
    id: order.orderNumber,
    dbId: order.id,
    date: new Date(order.createdAt).toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
      year: "numeric"
    }),
    createdAt: order.createdAt,
    status: order.status,
    subtotal: order.subtotal,
    discount: order.discount,
    shippingFee: order.shippingFee,
    total: order.total,
    promoCode: order.promoCode || void 0,
    address: order.addressSnapshot,
    trackingNumber: order.trackingNumber || void 0,
    courierName: order.courierName || void 0,
    payment: {
      mode: order.paymentMode,
      method: order.paymentMethod,
      label: order.paymentLabel,
      detail: order.paymentDetail || void 0,
      status: order.paymentStatus,
      reference: order.paymentReference || void 0,
      verifiedAt: order.verifiedAt ? new Date(order.verifiedAt).toISOString() : void 0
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
      subtotal: it.subtotal
    }))
  };
}
function serializeReturn(row) {
  return {
    id: row.returnCode,
    dbId: row.id,
    orderId: row.orderId,
    items: row.items,
    reason: row.reason,
    method: row.method,
    refundAmount: row.refundAmount,
    status: row.status,
    createdAt: row.createdAt
  };
}
function parsePositiveId(raw) {
  if (!/^\d+$/.test(raw)) return null;
  const num = Number(raw);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}
var VALID_PAYMENT_MODES = /* @__PURE__ */ new Set(["cod", "upi", "card", "netbanking", "wallet", "emi"]);
var VALID_SAVED_PM_TYPES = /* @__PURE__ */ new Set(["upi", "card", "netbanking", "wallet", "cod"]);
function createApiRouter() {
  const router = Router();
  router.get("/health", (_req, res) => {
    res.json({ ok: true });
  });
  router.get("/config/status", (_req, res) => {
    const paymentsConfigured = isRazorpayConfigured();
    res.json({
      success: true,
      emailConfigured: isEmailConfigured(),
      paymentsConfigured,
      paymentProvider: paymentsConfigured ? "razorpay" : null
    });
  });
  router.get("/categories", async (_req, res) => {
    try {
      const rows = await listCategories();
      res.json({
        success: true,
        categories: rows.map((c) => ({ id: c.slug, label: c.label, image: c.image }))
      });
    } catch (err) {
      handleRouteError(res, err, "Could not load categories.");
    }
  });
  router.get("/products", async (req, res) => {
    try {
      const category = typeof req.query.category === "string" ? req.query.category : void 0;
      const search = typeof req.query.search === "string" ? req.query.search : void 0;
      const tag = typeof req.query.tag === "string" ? req.query.tag : void 0;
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
          salePrice: p.salePrice || void 0,
          tags: p.tags,
          sizes: p.sizes,
          blurb: p.blurb,
          details: p.details,
          colors: p.colors,
          stock: p.stock,
          images: p.images,
          imagePosition: p.imagePosition || "top"
        }))
      });
    } catch (err) {
      handleRouteError(res, err, "Could not load products.");
    }
  });
  router.get("/products/:slug", async (req, res) => {
    try {
      const result = await getProductBySlug(req.params.slug);
      if (!result) {
        res.status(404).json({ success: false, message: "Product not found." });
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
          salePrice: p.salePrice || void 0,
          tags: p.tags,
          sizes: p.sizes,
          blurb: p.blurb,
          details: p.details,
          colors: p.colors,
          stock: p.stock,
          images: p.images,
          imagePosition: p.imagePosition || "top"
        },
        variants
      });
    } catch (err) {
      handleRouteError(res, err, "Could not load product details.");
    }
  });
  router.post("/auth/login-alert", async (req, res) => {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const event = req.body?.event === "register" ? "register" : "login";
    if (!isValidEmail(email)) {
      res.status(400).json({ success: false, message: "Enter a valid email address." });
      return;
    }
    const clientIp = req.ip || "unknown";
    if (checkEmailRateLimit(clientIp, email)) {
      res.status(429).json({ success: false, message: "Too many email requests. Please try again later." });
      return;
    }
    const result = await sendLoginAlertEmail(email, event);
    res.json({ success: true, ...result });
  });
  router.post("/auth/sync", requireAuth, async (req, res) => {
    try {
      const fbUser = req.firebaseUser;
      const { user, isNew } = await getOrCreateUser({
        uid: fbUser.uid,
        email: fbUser.email || "",
        fullName: fbUser.name || ""
      });
      let emailAlert;
      if (req.body?.sendAlert && isValidEmail(user.email)) {
        const clientIp = req.ip || "unknown";
        if (!checkEmailRateLimit(clientIp, user.email)) {
          emailAlert = await sendLoginAlertEmail(user.email, isNew ? "register" : "login");
        }
      }
      res.json({
        success: true,
        isNew,
        user: serializeProfile(user),
        emailAlert
      });
    } catch (err) {
      handleRouteError(res, err, "Could not sync your account.");
    }
  });
  router.get("/profile", requireAuth, async (req, res) => {
    res.json({ success: true, profile: serializeProfile(req.dbUser) });
  });
  router.put("/profile", requireAuth, async (req, res) => {
    try {
      const fullName = typeof req.body?.fullName === "string" ? req.body.fullName.trim().slice(0, 120) : "";
      const phone = typeof req.body?.phone === "string" ? req.body.phone.trim().slice(0, 24) : "";
      const dateOfBirth = typeof req.body?.dateOfBirth === "string" ? req.body.dateOfBirth.trim().slice(0, 20) : "";
      if (!fullName) {
        res.status(400).json({ success: false, message: "Full name is required." });
        return;
      }
      const updated = await updateUserProfile(req.dbUser.id, {
        fullName,
        phone,
        dateOfBirth,
        orderUpdatesEmail: Boolean(req.body?.orderUpdatesEmail ?? true),
        orderUpdatesSms: Boolean(req.body?.orderUpdatesSms ?? true),
        marketingEmails: Boolean(req.body?.marketingEmails ?? false)
      });
      res.json({ success: true, profile: serializeProfile(updated) });
    } catch (err) {
      handleRouteError(res, err, "Could not save account details.");
    }
  });
  router.get("/addresses", requireAuth, async (req, res) => {
    try {
      const rows = await listUserAddresses(req.dbUser.id);
      res.json({ success: true, addresses: rows.map(serializeAddress) });
    } catch (err) {
      handleRouteError(res, err, "Could not load addresses.");
    }
  });
  router.post("/addresses", requireAuth, async (req, res) => {
    try {
      const name = typeof req.body?.name === "string" ? req.body.name.trim().slice(0, 120) : "";
      const line1 = typeof req.body?.line1 === "string" ? req.body.line1.trim().slice(0, 240) : "";
      const line2 = typeof req.body?.line2 === "string" ? req.body.line2.trim().slice(0, 240) : "";
      const city = typeof req.body?.city === "string" ? req.body.city.trim().slice(0, 120) : "";
      const state = typeof req.body?.state === "string" ? req.body.state.trim().slice(0, 120) : "";
      const pincode = typeof req.body?.pincode === "string" ? req.body.pincode.trim().slice(0, 20) : "";
      const country = typeof req.body?.country === "string" ? req.body.country.trim().slice(0, 80) : "India";
      const phone = typeof req.body?.phone === "string" ? req.body.phone.trim().slice(0, 24) : "";
      const label = typeof req.body?.label === "string" ? req.body.label.trim().slice(0, 40) : "Home";
      if (!name || !line1 || !city || !phone) {
        res.status(400).json({ success: false, message: "Name, address, city, and phone are required." });
        return;
      }
      const created = await createUserAddress(req.dbUser.id, {
        label,
        name,
        line1,
        line2,
        city,
        state,
        pincode,
        country,
        phone,
        isDefault: Boolean(req.body?.isDefault)
      });
      res.status(201).json({ success: true, address: serializeAddress(created) });
    } catch (err) {
      handleRouteError(res, err, "Could not save address.");
    }
  });
  router.put("/addresses/:id", requireAuth, async (req, res) => {
    try {
      const addressId = parsePositiveId(req.params.id);
      if (!addressId) {
        res.status(400).json({ success: false, message: "Invalid address identifier." });
        return;
      }
      const name = typeof req.body?.name === "string" ? req.body.name.trim().slice(0, 120) : "";
      const line1 = typeof req.body?.line1 === "string" ? req.body.line1.trim().slice(0, 240) : "";
      const line2 = typeof req.body?.line2 === "string" ? req.body.line2.trim().slice(0, 240) : "";
      const city = typeof req.body?.city === "string" ? req.body.city.trim().slice(0, 120) : "";
      const state = typeof req.body?.state === "string" ? req.body.state.trim().slice(0, 120) : "";
      const pincode = typeof req.body?.pincode === "string" ? req.body.pincode.trim().slice(0, 20) : "";
      const country = typeof req.body?.country === "string" ? req.body.country.trim().slice(0, 80) : "India";
      const phone = typeof req.body?.phone === "string" ? req.body.phone.trim().slice(0, 24) : "";
      const label = typeof req.body?.label === "string" ? req.body.label.trim().slice(0, 40) : "Home";
      if (!name || !line1 || !city || !phone) {
        res.status(400).json({ success: false, message: "Name, address, city, and phone are required." });
        return;
      }
      const updated = await updateUserAddress(req.dbUser.id, addressId, {
        label,
        name,
        line1,
        line2,
        city,
        state,
        pincode,
        country,
        phone,
        isDefault: typeof req.body?.isDefault === "boolean" ? req.body.isDefault : void 0
      });
      res.json({ success: true, address: serializeAddress(updated) });
    } catch (err) {
      handleRouteError(res, err, "Could not update address.");
    }
  });
  router.patch("/addresses/:id/default", requireAuth, async (req, res) => {
    try {
      const addressId = parsePositiveId(req.params.id);
      if (!addressId) {
        res.status(400).json({ success: false, message: "Invalid address identifier." });
        return;
      }
      await setDefaultUserAddress(req.dbUser.id, addressId);
      const rows = await listUserAddresses(req.dbUser.id);
      res.json({ success: true, addresses: rows.map(serializeAddress) });
    } catch (err) {
      handleRouteError(res, err, "Could not set default address.");
    }
  });
  router.delete("/addresses/:id", requireAuth, async (req, res) => {
    try {
      const addressId = parsePositiveId(req.params.id);
      if (!addressId) {
        res.status(400).json({ success: false, message: "Invalid address identifier." });
        return;
      }
      await deleteUserAddress(req.dbUser.id, addressId);
      const rows = await listUserAddresses(req.dbUser.id);
      res.json({ success: true, addresses: rows.map(serializeAddress) });
    } catch (err) {
      handleRouteError(res, err, "Could not remove address.");
    }
  });
  router.get("/payment-methods", requireAuth, async (req, res) => {
    try {
      const rows = await listSavedPaymentMethods(req.dbUser.id);
      res.json({ success: true, methods: rows.map(serializePaymentMethod) });
    } catch (err) {
      handleRouteError(res, err, "Could not load payment methods.");
    }
  });
  router.post("/payment-methods", requireAuth, async (req, res) => {
    try {
      const type = typeof req.body?.type === "string" ? req.body.type.trim().toLowerCase() : "";
      const label = typeof req.body?.label === "string" ? req.body.label.trim().slice(0, 80) : "";
      const detail = typeof req.body?.detail === "string" ? req.body.detail.trim().slice(0, 120) : "";
      const holderName = typeof req.body?.holderName === "string" ? req.body.holderName.trim().slice(0, 120) : "";
      if (!VALID_SAVED_PM_TYPES.has(type) || !label || !detail) {
        res.status(400).json({ success: false, message: "Provide valid masked payment method details." });
        return;
      }
      if (type === "card" && /\b\d{13,19}\b/.test(detail.replace(/\s+/g, ""))) {
        res.status(400).json({ success: false, message: "Only masked card details may be saved." });
        return;
      }
      const created = await addSavedPaymentMethod(req.dbUser.id, {
        type,
        label,
        detail,
        holderName,
        isDefault: Boolean(req.body?.isDefault)
      });
      res.status(201).json({ success: true, method: serializePaymentMethod(created) });
    } catch (err) {
      handleRouteError(res, err, "Could not save payment method.");
    }
  });
  router.patch("/payment-methods/:id/default", requireAuth, async (req, res) => {
    try {
      const paymentId = parsePositiveId(req.params.id);
      if (!paymentId) {
        res.status(400).json({ success: false, message: "Invalid payment method identifier." });
        return;
      }
      await setDefaultSavedPaymentMethod(req.dbUser.id, paymentId);
      const rows = await listSavedPaymentMethods(req.dbUser.id);
      res.json({ success: true, methods: rows.map(serializePaymentMethod) });
    } catch (err) {
      handleRouteError(res, err, "Could not update default payment method.");
    }
  });
  router.delete("/payment-methods/:id", requireAuth, async (req, res) => {
    try {
      const paymentId = parsePositiveId(req.params.id);
      if (!paymentId) {
        res.status(400).json({ success: false, message: "Invalid payment method identifier." });
        return;
      }
      await deleteSavedPaymentMethod(req.dbUser.id, paymentId);
      const rows = await listSavedPaymentMethods(req.dbUser.id);
      res.json({ success: true, methods: rows.map(serializePaymentMethod) });
    } catch (err) {
      handleRouteError(res, err, "Could not remove payment method.");
    }
  });
  router.get("/cart", requireAuth, async (req, res) => {
    try {
      const items = await getUserCart(req.dbUser.id);
      res.json({ success: true, items });
    } catch (err) {
      handleRouteError(res, err, "Could not load shopping bag.");
    }
  });
  router.post("/cart", requireAuth, async (req, res) => {
    try {
      const externalProductId = typeof req.body?.id === "string" ? req.body.id.trim() : "";
      const color = typeof req.body?.color === "string" ? req.body.color.trim().slice(0, 60) : "Standard";
      const size = typeof req.body?.size === "string" ? req.body.size.trim().slice(0, 40) : "One Size";
      const qty = Number(req.body?.qty ?? 1);
      if (!externalProductId || !Number.isFinite(qty) || qty < 1) {
        res.status(400).json({ success: false, message: "Invalid item details." });
        return;
      }
      const items = await upsertCartItem(req.dbUser.id, {
        externalProductId,
        color,
        size,
        qty
      });
      res.status(201).json({ success: true, items });
    } catch (err) {
      handleRouteError(res, err, "Could not add item to bag.");
    }
  });
  router.patch("/cart/:id", requireAuth, async (req, res) => {
    try {
      const cartItemId = parsePositiveId(req.params.id);
      if (!cartItemId) {
        res.status(400).json({ success: false, message: "Invalid bag item." });
        return;
      }
      const qty = Number(req.body?.qty);
      if (!Number.isFinite(qty)) {
        res.status(400).json({ success: false, message: "Invalid quantity." });
        return;
      }
      const size = typeof req.body?.size === "string" ? req.body.size.trim().slice(0, 40) : void 0;
      const items = await updateCartItemQty(req.dbUser.id, cartItemId, qty, size);
      res.json({ success: true, items });
    } catch (err) {
      handleRouteError(res, err, "Could not update bag item.");
    }
  });
  router.delete("/cart/:id", requireAuth, async (req, res) => {
    try {
      const cartItemId = parsePositiveId(req.params.id);
      if (!cartItemId) {
        res.status(400).json({ success: false, message: "Invalid bag item." });
        return;
      }
      const items = await removeCartItem(req.dbUser.id, cartItemId);
      res.json({ success: true, items });
    } catch (err) {
      handleRouteError(res, err, "Could not remove bag item.");
    }
  });
  router.delete("/cart", requireAuth, async (req, res) => {
    try {
      await clearUserCart(req.dbUser.id);
      res.json({ success: true, items: [] });
    } catch (err) {
      handleRouteError(res, err, "Could not clear shopping bag.");
    }
  });
  router.get("/wishlist", requireAuth, async (req, res) => {
    try {
      const wishlist = await getUserWishlist(req.dbUser.id);
      res.json({ success: true, wishlist });
    } catch (err) {
      handleRouteError(res, err, "Could not load wishlist.");
    }
  });
  router.post("/wishlist/toggle", requireAuth, async (req, res) => {
    try {
      const externalProductId = typeof req.body?.id === "string" ? req.body.id.trim() : "";
      if (!externalProductId) {
        res.status(400).json({ success: false, message: "Invalid product." });
        return;
      }
      const result = await toggleUserWishlist(req.dbUser.id, externalProductId);
      res.json({ success: true, ...result });
    } catch (err) {
      handleRouteError(res, err, "Could not update wishlist.");
    }
  });
  router.get("/orders", requireAuth, async (req, res) => {
    try {
      const rows = await listUserOrders(req.dbUser.id);
      res.json({ success: true, orders: rows.map((r) => serializeOrder(r.order, r.items)) });
    } catch (err) {
      handleRouteError(res, err, "Could not load orders.");
    }
  });
  router.get("/orders/:orderNumber", requireAuth, async (req, res) => {
    try {
      const result = await getUserOrderByNumber(req.dbUser.id, req.params.orderNumber.trim());
      if (!result) {
        res.status(404).json({ success: false, message: "Order not found." });
        return;
      }
      res.json({
        success: true,
        order: serializeOrder(result.order, result.items),
        returns: result.returns.map(serializeReturn)
      });
    } catch (err) {
      handleRouteError(res, err, "Could not load order details.");
    }
  });
  router.post("/orders", requireAuth, async (req, res) => {
    try {
      const addr = req.body?.address;
      const itemsInput = Array.isArray(req.body?.items) ? req.body.items : [];
      const paymentInput = req.body?.payment;
      const promoCode = typeof req.body?.promoCode === "string" ? req.body.promoCode.trim() : void 0;
      if (!addr || typeof addr.name !== "string" || !addr.name.trim() || typeof addr.email !== "string" || !isValidEmail(addr.email) || typeof addr.phone !== "string" || !addr.phone.trim() || typeof addr.line1 !== "string" || !addr.line1.trim() || typeof addr.city !== "string" || !addr.city.trim()) {
        res.status(400).json({ success: false, message: "Complete contact and delivery address details are required." });
        return;
      }
      if (itemsInput.length === 0) {
        res.status(400).json({ success: false, message: "Your bag is empty." });
        return;
      }
      const parsedItems = itemsInput.map((it) => {
        const item = it;
        return {
          externalProductId: typeof item.id === "string" ? item.id.trim() : "",
          color: typeof item.color === "string" ? item.color.trim().slice(0, 60) : "Standard",
          size: typeof item.size === "string" ? item.size.trim().slice(0, 40) : "One Size",
          qty: Number(item.qty ?? 1)
        };
      }).filter((it) => it.externalProductId && Number.isFinite(it.qty) && it.qty >= 1);
      if (parsedItems.length === 0) {
        res.status(400).json({ success: false, message: "No valid items found in your bag." });
        return;
      }
      const mode = paymentInput?.mode === "online" ? "online" : "cod";
      const method = VALID_PAYMENT_MODES.has(paymentInput?.method) ? paymentInput.method : "cod";
      if (mode === "online") {
        res.status(402).json({
          success: false,
          message: "Online payments must be verified through the payment gateway before placing an order."
        });
        return;
      }
      const label = typeof paymentInput?.label === "string" && paymentInput.label.trim() ? paymentInput.label.trim().slice(0, 80) : mode === "cod" ? "Cash on Delivery" : "Online Payment";
      const detail = typeof paymentInput?.detail === "string" ? paymentInput.detail.trim().slice(0, 120) : "";
      const created = await createOrderFromItems({
        userId: req.dbUser.id,
        address: {
          name: addr.name.trim().slice(0, 120),
          email: addr.email.trim().toLowerCase(),
          phone: addr.phone.trim().slice(0, 24),
          line1: addr.line1.trim().slice(0, 240),
          line2: typeof addr.line2 === "string" ? addr.line2.trim().slice(0, 240) : "",
          city: addr.city.trim().slice(0, 120),
          state: typeof addr.state === "string" ? addr.state.trim().slice(0, 120) : "",
          pincode: typeof addr.pincode === "string" ? addr.pincode.trim().slice(0, 20) : "",
          country: typeof addr.country === "string" ? addr.country.trim().slice(0, 80) : "India"
        },
        items: parsedItems,
        promoCode,
        payment: {
          mode: "cod",
          method,
          label,
          detail,
          status: "pending_cod"
        }
      });
      let emailAlert;
      if (req.dbUser.orderUpdatesEmail) {
        emailAlert = await sendOrderConfirmationEmail({
          toEmail: created.order.addressSnapshot.email,
          orderNumber: created.order.orderNumber,
          customerName: created.order.addressSnapshot.name,
          items: created.items.map((it) => ({
            name: it.name,
            color: it.color,
            size: it.size,
            qty: it.qty,
            subtotal: it.subtotal
          })),
          subtotal: created.order.subtotal,
          discount: created.order.discount,
          shippingFee: created.order.shippingFee,
          total: created.order.total,
          promoCode: created.order.promoCode,
          paymentLabel: created.order.paymentLabel,
          paymentStatus: created.order.paymentStatus,
          paymentReference: created.order.paymentReference,
          address: created.order.addressSnapshot
        });
      }
      res.status(201).json({
        success: true,
        order: serializeOrder(created.order, created.items),
        emailAlert
      });
    } catch (err) {
      handleRouteError(res, err, "Could not place your order.");
    }
  });
  router.get("/payments/config", (_req, res) => {
    const configured = isRazorpayConfigured();
    res.json({
      success: true,
      configured,
      provider: configured ? "razorpay" : null
    });
  });
  router.post("/payments/razorpay/create-order", requireAuth, async (req, res) => {
    if (!isRazorpayConfigured()) {
      res.status(503).json({
        success: false,
        code: "PAYMENT_NOT_CONFIGURED",
        message: "Online payments are not active yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings -> Secrets, or choose Cash on Delivery."
      });
      return;
    }
    try {
      const itemsInput = Array.isArray(req.body?.items) ? req.body.items : [];
      const promoCode = typeof req.body?.promoCode === "string" ? req.body.promoCode.trim() : void 0;
      const parsedItems = itemsInput.map((it) => {
        const item = it;
        return {
          externalProductId: typeof item.id === "string" ? item.id.trim() : "",
          color: typeof item.color === "string" ? item.color.trim().slice(0, 60) : "Standard",
          size: typeof item.size === "string" ? item.size.trim().slice(0, 40) : "One Size",
          qty: Number(item.qty ?? 1)
        };
      }).filter(
        (it) => it.externalProductId && Number.isFinite(it.qty) && it.qty >= 1
      );
      if (parsedItems.length === 0) {
        res.status(400).json({ success: false, message: "Your bag is empty." });
        return;
      }
      const totals = await calculateOrderTotalsFromDb({ items: parsedItems, promoCode });
      if (totals.total < 1) {
        res.status(400).json({ success: false, message: "Order total must be at least \u20B91 for online payment." });
        return;
      }
      const amountPaise = Math.round(totals.total * 100);
      const receipt = `av_${req.dbUser.id}_${Date.now()}`;
      const rzpOrder = await createRazorpayOrder({
        amountPaise,
        receipt,
        notes: {
          userId: String(req.dbUser.id),
          promoCode: totals.appliedPromo || ""
        }
      });
      await createPaymentIntentRecord({
        razorpayOrderId: rzpOrder.id,
        userId: req.dbUser.id,
        itemsSnapshot: parsedItems,
        promoCode: totals.appliedPromo,
        amountInr: totals.total,
        amountPaise
      });
      res.json({
        success: true,
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        keyId: getRazorpayPublicKeyId()
      });
    } catch (err) {
      handleRouteError(res, err, "Could not start online payment.");
    }
  });
  router.post("/payments/razorpay/verify-and-order", requireAuth, async (req, res) => {
    if (!isRazorpayConfigured()) {
      res.status(503).json({
        success: false,
        code: "PAYMENT_NOT_CONFIGURED",
        message: "Online payments are not active yet."
      });
      return;
    }
    try {
      const razorpayOrderId = typeof req.body?.razorpayOrderId === "string" ? req.body.razorpayOrderId.trim() : "";
      const razorpayPaymentId = typeof req.body?.razorpayPaymentId === "string" ? req.body.razorpayPaymentId.trim() : "";
      const razorpaySignature = typeof req.body?.razorpaySignature === "string" ? req.body.razorpaySignature.trim() : "";
      const addr = req.body?.address;
      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        res.status(400).json({ success: false, message: "Incomplete payment confirmation details." });
        return;
      }
      if (!addr || typeof addr.name !== "string" || !addr.name.trim() || typeof addr.email !== "string" || !isValidEmail(addr.email) || typeof addr.phone !== "string" || !addr.phone.trim() || typeof addr.line1 !== "string" || !addr.line1.trim() || typeof addr.city !== "string" || !addr.city.trim()) {
        res.status(400).json({ success: false, message: "Complete delivery address details are required." });
        return;
      }
      const signatureOk = verifyRazorpaySignature({
        orderId: razorpayOrderId,
        paymentId: razorpayPaymentId,
        signature: razorpaySignature
      });
      if (!signatureOk) {
        res.status(400).json({
          success: false,
          message: "Payment signature verification failed. Your order was not placed."
        });
        return;
      }
      const intent = await getPaymentIntentForUser(req.dbUser.id, razorpayOrderId);
      if (!intent) {
        res.status(404).json({ success: false, message: "Payment session not found." });
        return;
      }
      if (intent.status !== "created") {
        res.status(409).json({ success: false, message: "This payment has already been used for an order." });
        return;
      }
      const verified = await fetchAndVerifyRazorpayPayment({
        paymentId: razorpayPaymentId,
        expectedOrderId: razorpayOrderId,
        expectedAmountPaise: intent.amountPaise
      });
      const created = await consumePaymentIntentAndCreateOrder({
        intentId: intent.id,
        userId: req.dbUser.id,
        razorpayPaymentId: verified.id,
        address: {
          name: addr.name.trim().slice(0, 120),
          email: addr.email.trim().toLowerCase(),
          phone: addr.phone.trim().slice(0, 24),
          line1: addr.line1.trim().slice(0, 240),
          line2: typeof addr.line2 === "string" ? addr.line2.trim().slice(0, 240) : "",
          city: addr.city.trim().slice(0, 120),
          state: typeof addr.state === "string" ? addr.state.trim().slice(0, 120) : "",
          pincode: typeof addr.pincode === "string" ? addr.pincode.trim().slice(0, 20) : "",
          country: typeof addr.country === "string" ? addr.country.trim().slice(0, 80) : "India"
        },
        payment: {
          method: verified.method,
          label: verified.label,
          detail: verified.detail
        }
      });
      let emailAlert;
      if (req.dbUser.orderUpdatesEmail) {
        emailAlert = await sendOrderConfirmationEmail({
          toEmail: created.order.addressSnapshot.email,
          orderNumber: created.order.orderNumber,
          customerName: created.order.addressSnapshot.name,
          items: created.items.map((it) => ({
            name: it.name,
            color: it.color,
            size: it.size,
            qty: it.qty,
            subtotal: it.subtotal
          })),
          subtotal: created.order.subtotal,
          discount: created.order.discount,
          shippingFee: created.order.shippingFee,
          total: created.order.total,
          promoCode: created.order.promoCode,
          paymentLabel: created.order.paymentLabel,
          paymentStatus: created.order.paymentStatus,
          paymentReference: created.order.paymentReference,
          address: created.order.addressSnapshot
        });
      }
      res.status(201).json({
        success: true,
        order: serializeOrder(created.order, created.items),
        emailAlert
      });
    } catch (err) {
      handleRouteError(res, err, "Could not verify your online payment.");
    }
  });
  router.get("/returns", requireAuth, async (req, res) => {
    try {
      const rows = await listUserReturns(req.dbUser.id);
      res.json({ success: true, returns: rows.map(serializeReturn) });
    } catch (err) {
      handleRouteError(res, err, "Could not load return requests.");
    }
  });
  router.post("/returns", requireAuth, async (req, res) => {
    try {
      const orderNumber = typeof req.body?.orderNumber === "string" ? req.body.orderNumber.trim() : "";
      const reason = typeof req.body?.reason === "string" ? req.body.reason.trim().slice(0, 200) : "";
      const method = typeof req.body?.method === "string" ? req.body.method.trim().slice(0, 80) : "Drop off at a store";
      const itemIds = Array.isArray(req.body?.orderItemIds) ? req.body.orderItemIds.map((v) => Number(v)).filter((n) => Number.isSafeInteger(n) && n > 0) : [];
      if (!orderNumber || !reason || itemIds.length === 0) {
        res.status(400).json({ success: false, message: "Select an order, at least one item, and a reason." });
        return;
      }
      const created = await createUserReturn({
        userId: req.dbUser.id,
        orderNumber,
        items: itemIds.map((orderItemId) => ({ orderItemId })),
        reason,
        method
      });
      let emailAlert;
      if (req.dbUser.orderUpdatesEmail) {
        emailAlert = await sendReturnConfirmationEmail({
          toEmail: req.dbUser.email,
          returnCode: created.returnCode,
          orderNumber,
          customerName: req.dbUser.fullName,
          items: created.items.map((it) => ({
            name: it.name,
            color: it.color,
            size: it.size,
            qty: it.qty,
            price: it.price
          })),
          reason: created.reason,
          method: created.method,
          refundAmount: created.refundAmount
        });
      }
      res.status(201).json({ success: true, returnRequest: serializeReturn(created), emailAlert });
    } catch (err) {
      handleRouteError(res, err, "Could not submit return request.");
    }
  });
  router.get("/admin/orders", requireAdmin, async (_req, res) => {
    try {
      const rows = await listAllOrdersAdmin();
      res.json({ success: true, orders: rows });
    } catch (err) {
      handleRouteError(res, err, "Could not load orders.");
    }
  });
  return router;
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var PORT = Number(process.env.PORT) || 3e3;
var IS_PROD = process.env.NODE_ENV === "production";
async function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  const allowedOrigin = process.env.APP_URL?.trim().replace(/\/$/, "");
  if (allowedOrigin) {
    app.use(
      "/api",
      cors({
        origin: (origin, callback) => {
          if (!origin || origin.replace(/\/$/, "") === allowedOrigin) {
            callback(null, true);
          } else {
            callback(null, false);
          }
        },
        credentials: false
      })
    );
  }
  app.use(express.json({ limit: "64kb" }));
  app.use("/api", createApiRouter());
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    const indexHtml = path.resolve(distDir, "index.html");
    app.use(express.static(distDir));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build output not found. Run npm run build first.");
      }
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Aren Vogue server running on http://0.0.0.0:${PORT}`);
  });
}
void createApp();
