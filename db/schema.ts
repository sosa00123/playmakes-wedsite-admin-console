import { integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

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
