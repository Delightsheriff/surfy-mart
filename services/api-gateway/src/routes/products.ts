import { Hono } from "hono";
import type { GatewayVariables } from "../types";
import { authMiddleware } from "../middleware/auth";
import { proxyRequest } from "../proxy/client";
import { services } from "../config/services";

export const productRoutes = new Hono<{ Variables: GatewayVariables }>();

// Public
productRoutes.get("/products", (c) =>
  proxyRequest(`${services.product}/products`, c.req.raw)
);

productRoutes.get("/products/:id", (c) =>
  proxyRequest(`${services.product}/products/${c.req.param("id")}`, c.req.raw)
);

productRoutes.get("/categories", (c) =>
  proxyRequest(`${services.product}/categories`, c.req.raw)
);

// Protected — overwrite any client-supplied x-user-id with the JWT-extracted value
productRoutes.post("/products", authMiddleware, (c) => {
  const { sub, email } = c.get("user");
  return proxyRequest(`${services.product}/products`, c.req.raw, {
    "x-user-id":    sub,
    "x-user-email": email,
  });
});

productRoutes.patch("/products/:id", authMiddleware, (c) => {
  const { sub, email } = c.get("user");
  return proxyRequest(`${services.product}/products/${c.req.param("id")}`, c.req.raw, {
    "x-user-id":    sub,
    "x-user-email": email,
  });
});

productRoutes.delete("/products/:id", authMiddleware, (c) => {
  const { sub, email } = c.get("user");
  return proxyRequest(`${services.product}/products/${c.req.param("id")}`, c.req.raw, {
    "x-user-id":    sub,
    "x-user-email": email,
  });
});

productRoutes.post("/categories", authMiddleware, (c) => {
  const { sub, email } = c.get("user");
  return proxyRequest(`${services.product}/categories`, c.req.raw, {
    "x-user-id":    sub,
    "x-user-email": email,
  });
});
