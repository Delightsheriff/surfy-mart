import { Hono } from "hono";
import type { Context } from "hono";
import { zValidator } from "@hono/zod-validator";
import { createProductSchema, updateProductSchema, listProductsSchema } from "../validators/products";
import * as productService from "../services/product.service";

export const productRoutes = new Hono();

function requireUserId(c: Context): Response | null {
  if (!c.req.header("x-user-id")) {
    return c.json({ error: "Authentication required", code: "UNAUTHORIZED" }, 401) as Response;
  }
  return null;
}

productRoutes.post("/", zValidator("json", createProductSchema), async (c) => {
  const guard = requireUserId(c);
  if (guard) return guard;

  const product = await productService.createProduct(c.req.valid("json"));
  return c.json(product, 201);
});

productRoutes.get("/", zValidator("query", listProductsSchema), async (c) => {
  const params = c.req.valid("query");
  const result = await productService.listProducts(params);
  return c.json(result);
});

productRoutes.get("/:id", async (c) => {
  const product = await productService.getProductById(c.req.param("id"));
  if (!product) return c.json({ error: "Product not found", code: "NOT_FOUND" }, 404);
  return c.json(product);
});

productRoutes.patch("/:id", zValidator("json", updateProductSchema), async (c) => {
  const guard = requireUserId(c);
  if (guard) return guard;

  const product = await productService.updateProduct(c.req.param("id"), c.req.valid("json"));
  if (!product) return c.json({ error: "Product not found", code: "NOT_FOUND" }, 404);
  return c.json(product);
});

productRoutes.delete("/:id", async (c) => {
  const guard = requireUserId(c);
  if (guard) return guard;

  const product = await productService.softDeleteProduct(c.req.param("id"));
  if (!product) return c.json({ error: "Product not found", code: "NOT_FOUND" }, 404);
  return new Response(null, { status: 204 });
});
