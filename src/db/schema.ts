import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import type { Address, OrderPaymentMethod, OrderPaymentStatus, ProductColor, ProductTag } from '../types/store.ts';

export interface OrderAddressSnapshot {
  name: string;
  email: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  pincode?: string;
  country: string;
  label?: string;
}

export interface ReturnLineSnapshot {
  slug: string;
  name: string;
  color: string;
  size: string;
  qty: number;
  price: number;
  image: string;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull().default(''),
  phone: text('phone').notNull().default(''),
  dateOfBirth: text('date_of_birth').notNull().default(''),
  role: text('role').notNull().default('customer'),
  orderUpdatesEmail: boolean('order_updates_email').notNull().default(true),
  orderUpdatesSms: boolean('order_updates_sms').notNull().default(true),
  marketingEmails: boolean('marketing_emails').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  label: text('label').notNull(),
  image: text('image').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  externalId: text('external_id').notNull().unique(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  categorySlug: text('category_slug').notNull(),
  categoryLabel: text('category_label').notNull(),
  price: integer('price').notNull(),
  salePrice: integer('sale_price'),
  tags: jsonb('tags').$type<ProductTag[]>().notNull().default([]),
  sizes: jsonb('sizes').$type<string[]>().notNull().default([]),
  colors: jsonb('colors').$type<ProductColor[]>().notNull().default([]),
  blurb: text('blurb').notNull().default(''),
  details: jsonb('details').$type<string[]>().notNull().default([]),
  images: jsonb('images').$type<string[]>().notNull().default([]),
  imagePosition: text('image_position').default('top'),
  stock: integer('stock').notNull().default(0),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const productVariants = pgTable(
  'product_variants',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    color: text('color').notNull(),
    size: text('size').notNull(),
    stockQuantity: integer('stock_quantity').notNull().default(10),
  },
  (table) => [uniqueIndex('product_variants_prod_color_size_idx').on(table.productId, table.color, table.size)]
);

export const addresses = pgTable('addresses', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  label: text('label').notNull().default('Home'),
  name: text('name').notNull(),
  line1: text('line1').notNull(),
  line2: text('line2').notNull().default(''),
  city: text('city').notNull(),
  state: text('state').notNull().default(''),
  pincode: text('pincode').notNull().default(''),
  country: text('country').notNull().default('India'),
  phone: text('phone').notNull(),
  isDefault: boolean('is_default').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// Stores masked metadata only — never raw card numbers or CVVs.
export const savedPaymentMethods = pgTable('saved_payment_methods', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  label: text('label').notNull(),
  detail: text('detail').notNull(),
  holderName: text('holder_name').notNull().default(''),
  isDefault: boolean('is_default').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const cartItems = pgTable(
  'cart_items',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    productId: integer('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    variantId: integer('variant_id').references(() => productVariants.id, { onDelete: 'set null' }),
    color: text('color').notNull(),
    size: text('size').notNull(),
    qty: integer('qty').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('cart_items_user_prod_color_size_idx').on(table.userId, table.productId, table.color, table.size)]
);

export const wishlistItems = pgTable(
  'wishlist_items',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    productId: integer('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('wishlist_items_user_product_idx').on(table.userId, table.productId)]
);

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  addressSnapshot: jsonb('address_snapshot').$type<OrderAddressSnapshot>().notNull(),
  subtotal: integer('subtotal').notNull(),
  discount: integer('discount').notNull().default(0),
  shippingFee: integer('shipping_fee').notNull().default(0),
  total: integer('total').notNull(),
  promoCode: text('promo_code'),
  status: text('status').notNull().default('placed'),
  paymentMode: text('payment_mode').$type<'online' | 'cod'>().notNull().default('cod'),
  paymentMethod: text('payment_method').$type<OrderPaymentMethod>().notNull().default('cod'),
  paymentLabel: text('payment_label').notNull().default('Cash on Delivery'),
  paymentDetail: text('payment_detail').notNull().default(''),
  paymentStatus: text('payment_status').$type<OrderPaymentStatus>().notNull().default('pending_cod'),
  paymentReference: text('payment_reference'),
  verifiedAt: timestamp('verified_at', { withTimezone: true }),
  trackingNumber: text('tracking_number'),
  courierName: text('courier_name'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  productId: integer('product_id')
    .notNull()
    .references(() => products.id, { onDelete: 'restrict' }),
  externalProductId: text('external_product_id').notNull(),
  slug: text('slug').notNull(),
  name: text('name').notNull(),
  image: text('image').notNull(),
  color: text('color').notNull(),
  size: text('size').notNull(),
  unitPrice: integer('unit_price').notNull(),
  qty: integer('qty').notNull(),
  subtotal: integer('subtotal').notNull(),
});

export const returns = pgTable('returns', {
  id: serial('id').primaryKey(),
  returnCode: text('return_code').notNull().unique(),
  orderId: integer('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  items: jsonb('items').$type<ReturnLineSnapshot[]>().notNull().default([]),
  reason: text('reason').notNull(),
  method: text('method').notNull().default('Drop off at a store'),
  refundAmount: integer('refund_amount').notNull().default(0),
  status: text('status').notNull().default('requested'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const paymentIntents = pgTable('payment_intents', {
  id: serial('id').primaryKey(),
  razorpayOrderId: text('razorpay_order_id').notNull().unique(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  itemsSnapshot: jsonb('items_snapshot')
    .$type<{ externalProductId: string; color: string; size: string; qty: number }[]>()
    .notNull(),
  promoCode: text('promo_code'),
  amountInr: integer('amount_inr').notNull(),
  amountPaise: integer('amount_paise').notNull(),
  currency: text('currency').notNull().default('INR'),
  status: text('status').notNull().default('created'),
  razorpayPaymentId: text('razorpay_payment_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  verifiedAt: timestamp('verified_at', { withTimezone: true }),
});

export type DbAddress = typeof addresses.$inferSelect;
export type DbUser = typeof users.$inferSelect;
export type DbProduct = typeof products.$inferSelect;
export type DbOrder = typeof orders.$inferSelect;
export type DbOrderItem = typeof orderItems.$inferSelect;
export type DbReturn = typeof returns.$inferSelect;
export type DbPaymentMethod = typeof savedPaymentMethods.$inferSelect;
export type DbPaymentIntent = typeof paymentIntents.$inferSelect;
export type { Address };
