import { pgTable, varchar, text, numeric, integer, boolean, uuid, timestamp } from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id:        uuid("id").primaryKey().defaultRandom(),
  name:      varchar("name", { length: 100 }).notNull().unique(),
  slug:      varchar("slug", { length: 100 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const products = pgTable("products", {
  id:             uuid("id").primaryKey().defaultRandom(),
  name:           varchar("name", { length: 255 }).notNull(),
  description:    text("description"),
  // numeric stores exact decimals — never use float for money
  price:          numeric("price", { precision: 10, scale: 2 }).notNull(),
  categoryId:     uuid("category_id").references(() => categories.id, { onDelete: "set null" }),
  inventoryCount: integer("inventory_count").notNull().default(0),
  isActive:       boolean("is_active").notNull().default(true),
  createdAt:      timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt:      timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Category    = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Product     = typeof products.$inferSelect;
export type NewProduct  = typeof products.$inferInsert;
