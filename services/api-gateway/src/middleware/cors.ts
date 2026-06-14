import { cors } from "hono/cors";

const origins = process.env.ALLOWED_ORIGINS?.split(",").map((o) => o.trim()) ?? ["*"];

export const corsMiddleware = cors({
  origin: origins.length === 1 && origins[0] === "*" ? "*" : origins,
  allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowHeaders: ["Content-Type", "Authorization"],
});
