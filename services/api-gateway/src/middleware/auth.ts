import { createMiddleware } from "hono/factory";
import { jwtVerify } from "jose";
import type { GatewayVariables } from "../types";

export const authMiddleware = createMiddleware<{ Variables: GatewayVariables }>(
  async (c, next) => {
    const authHeader = c.req.header("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return c.json({ error: "Missing or invalid Authorization header", code: "UNAUTHORIZED" }, 401);
    }

    const token = authHeader.slice(7);
    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);

    try {
      const { payload } = await jwtVerify(token, secret);
      c.set("user", { sub: payload.sub as string, email: payload.email as string });
      await next();
    } catch {
      return c.json({ error: "Invalid or expired token", code: "UNAUTHORIZED" }, 401);
    }
  }
);
