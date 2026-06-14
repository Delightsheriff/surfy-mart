import { Hono } from "hono";
import { productRoutes } from "./routes/products.routes";
import { categoryRoutes } from "./routes/categories.routes";

const app = new Hono();

app.route("/products", productRoutes);
app.route("/categories", categoryRoutes);

app.get("/health", (c) => c.json({ status: "ok", service: "product-service" }));

export default {
  port: process.env.PORT ?? 3002,
  fetch: app.fetch,
};
