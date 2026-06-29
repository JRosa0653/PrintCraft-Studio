/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { relations } from 'drizzle-orm';
import { pgTable, text, serial, doublePrecision, integer, boolean, timestamp, jsonb } from 'drizzle-orm/pg-core';

// 1. Users Table (uses Firebase Auth UID as primary key)
export const users = pgTable('users', {
  uid: text('uid').primaryKey(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  photoUrl: text('photo_url'),
  isAdmin: boolean('is_admin').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 2. Products Table
export const products = pgTable('products', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  price: doublePrecision('price').notNull(),
  rating: doublePrecision('rating').default(5.0).notNull(),
  reviewsCount: integer('reviews_count').default(0).notNull(),
  images: jsonb('images').$type<string[]>().notNull(),
  colors: jsonb('colors').$type<string[]>().notNull(),
  sizes: jsonb('sizes').$type<string[]>().notNull(),
  material: text('material').notNull(),
  isBestSeller: boolean('is_best_seller').default(false).notNull(),
  isNewArrival: boolean('is_new_arrival').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 3. Saved Designs Table
export const savedDesigns = pgTable('saved_designs', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.uid, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  garmentType: text('garment_type').notNull(),
  color: text('color').notNull(),
  size: text('size').notNull(),
  printAreas: jsonb('print_areas').notNull(), // { front?: string, back?: string, sleeve?: string }
  texts: jsonb('texts').notNull(), // DesignText[]
  images: jsonb('images').notNull(), // DesignImage[]
  price: doublePrecision('price').notNull(),
  date: text('date').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 4. Orders Table
export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.uid, { onDelete: 'set null' }),
  date: text('date').notNull(),
  customerName: text('customer_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  address: text('address').notNull(),
  city: text('city').notNull(),
  zipCode: text('zip_code').notNull(),
  country: text('country').notNull(),
  subtotal: doublePrecision('subtotal').notNull(),
  tax: doublePrecision('tax').notNull(),
  shipping: doublePrecision('shipping').notNull(),
  discount: doublePrecision('discount').notNull(),
  total: doublePrecision('total').notNull(),
  paymentMethod: text('payment_method').notNull(),
  status: text('status').notNull(), // 'Pending', 'Paid', etc.
  trackingNumber: text('tracking_number'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 5. Order Items Table (bridges products, saved designs, and orders)
export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: text('order_id').references(() => orders.id, { onDelete: 'cascade' }).notNull(),
  productId: text('product_id').references(() => products.id, { onDelete: 'set null' }),
  customDesignId: text('custom_design_id').references(() => savedDesigns.id, { onDelete: 'set null' }),
  color: text('color').notNull(),
  size: text('size').notNull(),
  quantity: integer('quantity').notNull(),
  price: doublePrecision('price').notNull(),
  printingMethod: text('printing_method').notNull(),
  specialInstructions: text('special_instructions'),
});

// 6. Wishlist Table
export const wishlist = pgTable('wishlist', {
  id: serial('id').primaryKey(),
  userId: text('user_id').references(() => users.uid, { onDelete: 'cascade' }).notNull(),
  productId: text('product_id').references(() => products.id, { onDelete: 'cascade' }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 7. Reviews Table
export const reviews = pgTable('reviews', {
  id: text('id').primaryKey(),
  productId: text('product_id').references(() => products.id, { onDelete: 'cascade' }).notNull(),
  userName: text('user_name').notNull(),
  rating: integer('rating').notNull(),
  comment: text('comment').notNull(),
  date: text('date').notNull(),
  verified: boolean('verified').default(false).notNull(),
  avatar: text('avatar'),
  helpfulVotes: integer('helpful_votes').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 8. Contact Messages Table
export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 9. Persistent Cart Items Table
export const cartItems = pgTable('cart_items', {
  id: text('id').primaryKey(),
  userId: text('user_id').references(() => users.uid, { onDelete: 'cascade' }),
  sessionId: text('session_id'),
  productId: text('product_id').references(() => products.id, { onDelete: 'cascade' }),
  customDesignId: text('custom_design_id').references(() => savedDesigns.id, { onDelete: 'cascade' }),
  color: text('color').notNull(),
  size: text('size').notNull(),
  quantity: integer('quantity').notNull(),
  price: doublePrecision('price').notNull(),
  printingMethod: text('printing_method').notNull(),
  specialInstructions: text('special_instructions'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// --- RELATIONSHIPS DEFINITIONS ---

export const usersRelations = relations(users, ({ many }) => ({
  savedDesigns: many(savedDesigns),
  orders: many(orders),
  wishlist: many(wishlist),
  cartItems: many(cartItems),
}));

export const productsRelations = relations(products, ({ many }) => ({
  reviews: many(reviews),
  orderItems: many(orderItems),
  wishlist: many(wishlist),
  cartItems: many(cartItems),
}));

export const savedDesignsRelations = relations(savedDesigns, ({ one, many }) => ({
  user: one(users, {
    fields: [savedDesigns.userId],
    references: [users.uid],
  }),
  orderItems: many(orderItems),
  cartItems: many(cartItems),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.uid],
  }),
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
  customDesign: one(savedDesigns, {
    fields: [orderItems.customDesignId],
    references: [savedDesigns.id],
  }),
}));

export const wishlistRelations = relations(wishlist, ({ one }) => ({
  user: one(users, {
    fields: [wishlist.userId],
    references: [users.uid],
  }),
  product: one(products, {
    fields: [wishlist.productId],
    references: [products.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  product: one(products, {
    fields: [reviews.productId],
    references: [products.id],
  }),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
  user: one(users, {
    fields: [cartItems.userId],
    references: [users.uid],
  }),
  product: one(products, {
    fields: [cartItems.productId],
    references: [products.id],
  }),
  customDesign: one(savedDesigns, {
    fields: [cartItems.customDesignId],
    references: [savedDesigns.id],
  }),
}));
