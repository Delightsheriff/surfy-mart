if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is required");
}

import { Hono } from "hono";
import { corsMiddleware } from "./middleware/cors";
import { userRoutes } from "./routes/users";
import { productRoutes } from "./routes/products";

const app = new Hono();

app.use("*", corsMiddleware);

app.route("/api", userRoutes);
app.route("/api", productRoutes);

app.get("/health", (c) => c.json({ status: "ok", service: "api-gateway" }));

app.notFound((c) => c.json({ error: "Route not found", code: "NOT_FOUND" }, 404));

export default {
  port: process.env.PORT ?? 3000,
  fetch: app.fetch,
};
