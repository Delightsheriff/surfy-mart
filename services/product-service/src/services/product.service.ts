import { and, eq, ilike, sql } from "drizzle-orm";
import { db } from "../db";
import { products, categories } from "../db/schema";
import type { CreateProductInput, UpdateProductInput, ListProductsInput, ProductWithCategory } from "../types";

export async function createProduct(data: CreateProductInput) {
  const [product] = await db
    .insert(products)
    .values({
      name:           data.name,
      description:    data.description,
      price:          data.price,
      categoryId:     data.category_id,
      inventoryCount: data.inventory_count,
    })
    .returning();
  return product!;
}

export async function listProducts(params: ListProductsInput) {
  const { page, limit, category_id, search } = params;
  const offset = (page - 1) * limit;

  const conditions = [
    eq(products.isActive, true),
    ...(category_id ? [eq(products.categoryId, category_id)] : []),
    ...(search ? [ilike(products.name, `%${search}%`)] : []),
  ];

  const where = and(...conditions);

  const [rows, countResult] = await Promise.all([
    db
      .select({
        id:             products.id,
        name:           products.name,
        price:          products.price,
        categoryId:     products.categoryId,
        categoryName:   categories.name,
        inventoryCount: products.inventoryCount,
        isActive:       products.isActive,
        createdAt:      products.createdAt,
        updatedAt:      products.updatedAt,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(where)
      .orderBy(products.createdAt)
      .limit(limit)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(products)
      .where(where),
  ]);

  return {
    data: rows.map((r) => ({ ...r, description: null as string | null })),
    meta: { page, limit, total: countResult[0]?.count ?? 0 },
  };
}

export async function getProductById(id: string): Promise<ProductWithCategory | null> {
  const [row] = await db
    .select({
      id:             products.id,
      name:           products.name,
      description:    products.description,
      price:          products.price,
      categoryId:     products.categoryId,
      categoryName:   categories.name,
      inventoryCount: products.inventoryCount,
      isActive:       products.isActive,
      createdAt:      products.createdAt,
      updatedAt:      products.updatedAt,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.id, id), eq(products.isActive, true)));

  return row ?? null;
}

export async function updateProduct(id: string, data: UpdateProductInput) {
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (data.name           !== undefined) updates.name           = data.name;
  if (data.description    !== undefined) updates.description    = data.description;
  if (data.price          !== undefined) updates.price          = data.price;
  if (data.category_id    !== undefined) updates.categoryId     = data.category_id;
  if (data.inventory_count !== undefined) updates.inventoryCount = data.inventory_count;

  const [product] = await db
    .update(products)
    .set(updates)
    .where(and(eq(products.id, id), eq(products.isActive, true)))
    .returning();
  return product ?? null;
}

export async function softDeleteProduct(id: string) {
  const [product] = await db
    .update(products)
    .set({ isActive: false, updatedAt: new Date() })
    .where(eq(products.id, id))
    .returning();
  return product ?? null;
}
