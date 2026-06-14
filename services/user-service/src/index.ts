if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET environment variable is required");
}

import { Hono } from "hono";
import { authRoutes } from "./routes/auth.routes";
import { userRoutes } from "./routes/user.routes";

const app = new Hono();

app.route("/auth", authRoutes);
app.route("/users", userRoutes);

app.get("/health", (c) => c.json({ status: "ok", service: "user-service" }));

export default {
  port: process.env.PORT ?? 3001,
  fetch: app.fetch,
};
