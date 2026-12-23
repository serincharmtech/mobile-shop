import {
  pgTable,
  text,
  integer,
  timestamp,
  boolean,
  jsonb,
  uuid,
  pgEnum,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ─── Enums ──────────────────────────────────────────────────────────────────

// pending → confirmed → delivered → (returned)
// pending/confirmed → cancelled
export const orderStatusEnum = pgEnum('order_status', [
  'pending',
  'confirmed',
  'delivered',
  'returned',
  'cancelled',
]);

// No online gateway yet: everything is collected at the door.
export const paymentMethodEnum = pgEnum('payment_method', ['cod', 'esewa_qr', 'khalti_qr']);

// Where the order was placed.
export const orderChannelEnum = pgEnum('order_channel', [
  'website',
  'whatsapp',
  'viber',
  'phone',
  'walk_in',
  'messenger',
  'instagram_dm',
]);

// Where the customer found us (marketing attribution).
export const orderSourceEnum = pgEnum('order_source', [
  'facebook',
  'tiktok',
  'instagram',
  'friend',
  'google',
  'returning',
  'other',
]);

// active = can order · coming_soon = shown as "coming soon" · hidden = not shown
export const zoneStatusEnum = pgEnum('zone_status', ['active', 'coming_soon', 'hidden']);

// Brand-new sealed box · checked and repaired with shop warranty · second-hand.
export const conditionEnum = pgEnum('phone_condition', ['new', 'refurbished', 'used']);

// "Sell your old phone" requests: new → contacted → offered → bought / rejected
export const sellStatusEnum = pgEnum('sell_status', ['new', 'contacted', 'offered', 'bought', 'rejected']);

// ─── Settings (single row, id = 1) ──────────────────────────────────────────

export const settings = pgTable('settings', {
  id: integer('id').primaryKey().default(1),
  data: jsonb('data').$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ─── Catalog ────────────────────────────────────────────────────────────────

export const categories = pgTable(
  'categories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    nameNe: text('name_ne'),
    slug: text('slug').notNull(),
    sortOrder: integer('sort_order').default(0).notNull(),
    isActive: boolean('is_active').default(true).notNull(),
    // Shown in the header menu (it always stays in the shop's filter list).
    showInMenu: boolean('show_in_menu').default(true).notNull(),
    // Shown as a tile in the home page's "Shop by category" section.
    showOnHome: boolean('show_on_home').default(true).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => ({
    slugIdx: uniqueIndex('categories_slug_idx').on(t.slug),
  })
);

/** One row of the spec sheet, e.g. { label: 'Display', value: '6.7" AMOLED, 120 Hz' }. */
export type Spec = { label: string; value: string };

/** How the drawn product picture looks (used until the product has photos). */
export type PhoneLook = {
  kind?: 'phone' | 'tablet' | 'earbuds' | 'charger' | 'powerbank';
  camera: 'single' | 'dual' | 'triple' | 'quad' | 'pill' | 'ring';
  screen: 'island' | 'punch' | 'notch' | 'bezel';
  /** Width ÷ height of the body; 0.47 is a typical 6.5" phone, 0.68 a tablet. */
  ratio?: number;
};

export const products = pgTable(
  'products',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    nameNe: text('name_ne'),
    slug: text('slug').notNull(),
    description: text('description'),
    brand: text('brand').notNull().default(''),
    categoryId: uuid('category_id').references(() => categories.id, { onDelete: 'set null' }),
    // More categories the product also shows in (e.g. a Samsung that is also a
    // budget phone). Category ids; a deleted category is ignored.
    extraCategoryIds: jsonb('extra_category_ids').$type<string[]>().notNull().default([]),
    // Money is stored in paisa (NPR × 100) to avoid float issues.
    price: integer('price').notNull(),
    compareAtPrice: integer('compare_at_price'),
    images: jsonb('images').$type<string[]>().notNull().default([]),
    condition: conditionEnum('condition').default('new').notNull(),
    // Used/refurbished only: A+ (like new) · A (light marks) · B (visible wear)
    grade: text('grade'),
    batteryHealth: integer('battery_health'), // percent, used phones
    warranty: text('warranty'), // e.g. "1 year official warranty" / "3 months shop warranty"
    inBox: text('in_box'), // e.g. "Phone, charger, cable, bill"
    specs: jsonb('specs').$type<Spec[]>().notNull().default([]),
    look: jsonb('look').$type<PhoneLook | null>(),
    isActive: boolean('is_active').default(true).notNull(),
    // Pin to New Arrivals even after the automatic window has passed.
    pinNew: boolean('pin_new').default(false).notNull(),
    // Featured: shown first in "Featured" order and in the home-page hero.
    isFeatured: boolean('is_featured').default(false).notNull(),
    sortOrder: integer('sort_order').default(0).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    slugIdx: uniqueIndex('products_slug_idx').on(t.slug),
    categoryIdx: index('products_category_idx').on(t.categoryId),
    activeIdx: index('products_active_idx').on(t.isActive),
    conditionIdx: index('products_condition_idx').on(t.condition),
    createdIdx: index('products_created_idx').on(t.createdAt),
  })
);

export const productVariants = pgTable(
  'product_variants',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    // Storage / memory option, e.g. "8/256GB". '' = only one option.
    // (Called `size` because the bag, orders and admin share it with the
    // Serin Charm codebase this shop was built from.)
    size: text('size').notNull().default(''),
    color: text('color').notNull().default(''), // '' = single colour
    colorHex: text('color_hex'),
    // Price for this option in paisa (bigger storage costs more). null = the product's price.
    price: integer('price'),
    stock: integer('stock').default(0).notNull(),
    sortOrder: integer('sort_order').default(0).notNull(),
  },
  (t) => ({
    productIdx: index('variants_product_idx').on(t.productId),
    uniqueCombo: uniqueIndex('variants_combo_idx').on(t.productId, t.size, t.color),
  })
);

// ─── Delivery zones ─────────────────────────────────────────────────────────

export const deliveryZones = pgTable('delivery_zones', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  nameNe: text('name_ne'),
  fee: integer('fee').default(0).notNull(), // paisa
  eta: text('eta').default('Same day').notNull(),
  status: zoneStatusEnum('status').default('active').notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ─── Orders ─────────────────────────────────────────────────────────────────

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderNumber: text('order_number').notNull(),
    customerName: text('customer_name').notNull(),
    phone: text('phone').notNull(),
    zoneId: uuid('zone_id').references(() => deliveryZones.id, { onDelete: 'set null' }),
    zoneName: text('zone_name').notNull(), // snapshot
    address: text('address').notNull(),
    notes: text('notes'),
    paymentMethod: paymentMethodEnum('payment_method').default('cod').notNull(),
    isPaid: boolean('is_paid').default(false).notNull(),
    // Customer wants to hand in their old phone toward this purchase.
    tradeIn: boolean('trade_in').default(false).notNull(),
    channel: orderChannelEnum('channel').default('website').notNull(),
    source: orderSourceEnum('source'),
    status: orderStatusEnum('status').default('pending').notNull(),
    subtotal: integer('subtotal').notNull(),
    deliveryFee: integer('delivery_fee').default(0).notNull(),
    total: integer('total').notNull(),
    adminNote: text('admin_note'),
    confirmedAt: timestamp('confirmed_at'),
    deliveredAt: timestamp('delivered_at'),
    returnedAt: timestamp('returned_at'),
    cancelledAt: timestamp('cancelled_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    numberIdx: uniqueIndex('orders_number_idx').on(t.orderNumber),
    statusIdx: index('orders_status_idx').on(t.status),
    createdIdx: index('orders_created_idx').on(t.createdAt),
  })
);

export const orderItems = pgTable(
  'order_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    productId: uuid('product_id').references(() => products.id, { onDelete: 'set null' }),
    variantId: uuid('variant_id').references(() => productVariants.id, {
      onDelete: 'set null',
    }),
    // Snapshots, so old orders still read correctly after edits.
    productName: text('product_name').notNull(),
    size: text('size').notNull().default(''),
    color: text('color').notNull().default(''),
    image: text('image'),
    unitPrice: integer('unit_price').notNull(),
    quantity: integer('quantity').notNull(),
    // How many of this line came back (try-at-home / exchange / return).
    returnedQty: integer('returned_qty').default(0).notNull(),
  },
  (t) => ({
    orderIdx: index('items_order_idx').on(t.orderId),
    productIdx: index('items_product_idx').on(t.productId),
  })
);

// ─── Sell your old phone ────────────────────────────────────────────────────

/** Answers to the condition questions on /sell. */
export type SellChecks = {
  screen: 'perfect' | 'scratches' | 'cracked';
  body: 'perfect' | 'scratches' | 'dents';
  works: boolean; // calls, camera, speakers, charging all fine
  battery: number | null; // battery health %, if they know it
  box: boolean;
  bill: boolean;
};

export const sellRequests = pgTable(
  'sell_requests',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    refNumber: text('ref_number').notNull(),
    customerName: text('customer_name').notNull(),
    phone: text('phone').notNull(),
    area: text('area').notNull(),
    brand: text('brand').notNull(),
    model: text('model').notNull(),
    storage: text('storage'),
    ageMonths: integer('age_months'),
    checks: jsonb('checks').$type<SellChecks>().notNull(),
    expectedPrice: integer('expected_price'), // paisa
    wantsExchange: boolean('wants_exchange').default(false).notNull(),
    notes: text('notes'),
    source: orderSourceEnum('source'),
    status: sellStatusEnum('status').default('new').notNull(),
    offerPrice: integer('offer_price'), // paisa
    adminNote: text('admin_note'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    refIdx: uniqueIndex('sell_ref_idx').on(t.refNumber),
    statusIdx: index('sell_status_idx').on(t.status, t.createdAt),
  })
);

// ─── Lightweight events (chat-button taps) ─────────────────────────────────

export const events = pgTable(
  'events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    type: text('type').notNull(), // 'whatsapp_click' | 'viber_click' | 'popup_view' | 'popup_click'
    productId: uuid('product_id').references(() => products.id, { onDelete: 'set null' }),
    source: text('source'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => ({
    typeIdx: index('events_type_idx').on(t.type, t.createdAt),
  })
);

// ─── Relations ──────────────────────────────────────────────────────────────

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  variants: many(productVariants),
}));

export const variantsRelations = relations(productVariants, ({ one }) => ({
  product: one(products, { fields: [productVariants.productId], references: [products.id] }),
}));

export const ordersRelations = relations(orders, ({ many, one }) => ({
  items: many(orderItems),
  zone: one(deliveryZones, { fields: [orders.zoneId], references: [deliveryZones.id] }),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  product: one(products, { fields: [orderItems.productId], references: [products.id] }),
}));

export type Product = typeof products.$inferSelect;
export type Variant = typeof productVariants.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Zone = typeof deliveryZones.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type OrderStatus = Order['status'];
export type PaymentMethod = Order['paymentMethod'];
export type OrderChannel = Order['channel'];
export type OrderSource = NonNullable<Order['source']>;
export type Condition = Product['condition'];
export type SellRequest = typeof sellRequests.$inferSelect;
export type SellStatus = SellRequest['status'];
