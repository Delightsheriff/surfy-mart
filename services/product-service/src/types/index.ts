export type { Product, Category, NewProduct, NewCategory } from "../db/schema";
export type { CreateProductInput, UpdateProductInput, ListProductsInput, CreateCategoryInput } from "../validators/products";

export type ProductWithCategory = {
  id: string;
  name: string;
  description: string | null;
  price: string; // postgres numeric comes back as string — preserve precision
  categoryId: string | null;
  categoryName: string | null;
  inventoryCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
};
