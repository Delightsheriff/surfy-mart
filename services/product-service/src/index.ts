import { Hono } from "hono";
import { productRoutes } from "./routes/products.routes";
import { categoryRoutes } from "./routes/categories.routes";
import { runMigrations } from "./db/migrate";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

await runMigrations();

const app = new Hono();

app.route("/products", productRoutes);
app.route("/categories", categoryRoutes);

app.get("/health", (c) => c.json({ status: "ok", service: "product-service" }));

export default {
  port: process.env.PORT ?? 3002,
  fetch: app.fetch,
};
