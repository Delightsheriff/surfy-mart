import { Hono } from "hono";
import { userRoutes } from "./routes/user.routes";

const app = new Hono();

app.route("/users", userRoutes);

app.get("/health", (c) => c.json({ status: "ok" }));

export default {
  port: process.env.PORT ?? 3001,
  fetch: app.fetch,
};
