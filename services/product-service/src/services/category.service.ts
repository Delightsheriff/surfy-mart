import { eq } from "drizzle-orm";
import { db } from "../db";
import { categories, type NewCategory } from "../db/schema";

function toSlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

export async function createCategory(name: string) {
  const slug = toSlug(name);
  const [category] = await db
    .insert(categories)
    .values({ name, slug })
    .returning();
  return category!;
}

export async function getAllCategories() {
  return db.select().from(categories).orderBy(categories.name);
}

export async function getCategoryById(id: string) {
  const [category] = await db.select().from(categories).where(eq(categories.id, id));
  return category ?? null;
}
