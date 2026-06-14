import { z } from "zod";

export const createProductSchema = z.object({
  name:           z.string().min(1).max(255),
  description:    z.string().optional(),
  price:          z.string().regex(/^\d+(\.\d{1,2})?$/, "Price must be a positive decimal").refine(
    (v) => parseFloat(v) > 0,
    "Price must be greater than 0"
  ),
  category_id:    z.string().uuid().optional(),
  inventory_count: z.number().int().min(0).default(0),
});

export const updateProductSchema = createProductSchema.partial();

export const listProductsSchema = z.object({
  page:        z.coerce.number().int().min(1).default(1),
  limit:       z.coerce.number().int().min(1).max(100).default(20),
  category_id: z.string().uuid().optional(),
  search:      z.string().optional(),
});

export const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
});

export type CreateProductInput  = z.infer<typeof createProductSchema>;
export type UpdateProductInput  = z.infer<typeof updateProductSchema>;
export type ListProductsInput   = z.infer<typeof listProductsSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
