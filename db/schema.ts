import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const tryonUsage = sqliteTable("tryon_usage", {
  scope: text("scope").notNull(),
  period: text("period").notNull(),
  count: integer("count").notNull().default(0),
  updatedAt: text("updated_at").notNull(),
}, (table) => [primaryKey({ columns: [table.scope, table.period] })]);
