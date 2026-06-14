import { Hono } from "hono";
import type { Context } from "hono";
import { zValidator } from "@hono/zod-validator";
import { createCategorySchema } from "../validators/products";
import * as categoryService from "../services/category.service";

export const categoryRoutes = new Hono();

function requireUserId(c: Context): Response | null {
  if (!c.req.header("x-user-id")) {
    return c.json({ error: "Authentication required", code: "UNAUTHORIZED" }, 401) as Response;
  }
  return null;
}

categoryRoutes.post("/", zValidator("json", createCategorySchema), async (c) => {
  const guard = requireUserId(c);
  if (guard) return guard;

  const { name } = c.req.valid("json");
  try {
    const category = await categoryService.createCategory(name);
    return c.json(category, 201);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("unique")) return c.json({ error: "Category already exists", code: "CONFLICT" }, 409);
    throw err;
  }
});

categoryRoutes.get("/", async (c) => {
  const categories = await categoryService.getAllCategories();
  return c.json(categories);
});
