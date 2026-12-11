import { integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const shoppingBagItems = sqliteTable("shopping_bag_items", {
  bagId: text("bag_id").notNull(),
  slug: text("slug").notNull(),
  color: text("color").notNull(),
  size: text("size").notNull(),
  quantity: integer("quantity").notNull(),
  updatedAt: text("updated_at").notNull(),
}, (table) => [primaryKey({columns:[table.bagId,table.slug,table.color,table.size]})]);

export const tryonUsage = sqliteTable("tryon_usage", {
  scope: text("scope").notNull(),
  period: text("period").notNull(),
  count: integer("count").notNull().default(0),
  updatedAt: text("updated_at").notNull(),
}, (table) => [primaryKey({ columns: [table.scope, table.period] })]);

export const newsletterSubscribers = sqliteTable("newsletter_subscribers", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  name: text("name"),
  phone: text("phone"),
  subscribedAt: text("subscribed_at").notNull(),
  notificationStatus: text("notification_status").notNull().default("pending"),
  notificationError: text("notification_error"),
  confirmationStatus: text("confirmation_status").notNull().default("pending"),
  confirmationError: text("confirmation_error"),
}, (table) => [uniqueIndex("idx_newsletter_subscribers_email").on(table.email)]);

export const newsletterRateLimits = sqliteTable("newsletter_rate_limits", {
  scope: text("scope").notNull(),
  period: text("period").notNull(),
  count: integer("count").notNull().default(0),
  updatedAt: text("updated_at").notNull(),
}, (table) => [primaryKey({ columns: [table.scope, table.period] })]);

export const newsletterBroadcasts = sqliteTable("newsletter_broadcasts", {
  id: text("id").primaryKey(),
  adminEmail: text("admin_email").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  recipientCount: integer("recipient_count").notNull().default(0),
  sentCount: integer("sent_count").notNull().default(0),
  failedCount: integer("failed_count").notNull().default(0),
  status: text("status").notNull().default("sending"),
  createdAt: text("created_at").notNull(),
  completedAt: text("completed_at"),
  error: text("error"),
});

export const newsletterUnsubscribes = sqliteTable("newsletter_unsubscribes", {
  subscriberId: text("subscriber_id").primaryKey(),
  unsubscribedAt: text("unsubscribed_at").notNull(),
});

// Private provider snapshots: intentionally separate from the storefront catalog.
export const printifyCatalogDrafts = sqliteTable("printify_catalog_drafts", {
  shopId: text("shop_id").notNull(),
  productId: text("product_id").notNull(),
  title: text("title").notNull(),
  payload: text("payload").notNull(),
  status: text("status").notNull().default("draft"),
  notes: text("notes").notNull().default(""),
  importedAt: text("imported_at").notNull(),
  reviewedBy: text("reviewed_by"),
  reviewedAt: text("reviewed_at"),
}, table => [primaryKey({ columns: [table.shopId, table.productId] })]);
export const printifyImportRuns = sqliteTable("printify_import_runs", {
  id: text("id").primaryKey(),
  shopId: text("shop_id").notNull(),
  page: integer("page").notNull(),
  status: text("status").notNull(),
  actor: text("actor").notNull(),
  productCount: integer("product_count").notNull().default(0),
  nextPage: integer("next_page"),
  startedAt: text("started_at").notNull(),
  completedAt: text("completed_at"),
});
