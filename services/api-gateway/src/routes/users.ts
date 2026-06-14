import { Hono } from "hono";
import type { GatewayVariables } from "../types";
import { authMiddleware } from "../middleware/auth";
import { proxyRequest } from "../proxy/client";
import { services } from "../config/services";

export const userRoutes = new Hono<{ Variables: GatewayVariables }>();

// Public auth routes — no JWT validation
userRoutes.post("/auth/register", (c) =>
  proxyRequest(`${services.user}/auth/register`, c.req.raw)
);

userRoutes.post("/auth/login", (c) =>
  proxyRequest(`${services.user}/auth/login`, c.req.raw)
);

// Protected — validate JWT, forward extracted user context
userRoutes.get("/users/me", authMiddleware, (c) => {
  const { sub, email } = c.get("user");
  return proxyRequest(`${services.user}/users/me`, c.req.raw, {
    "x-user-id":    sub,
    "x-user-email": email,
  });
});
