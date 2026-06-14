import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth";
import * as userService from "../services/user.service";
import type { JwtPayload } from "../types";

export const userRoutes = new Hono<{ Variables: { user: JwtPayload } }>();

const updateSchema = z.object({
  email: z.string().email().optional(),
  name: z.string().min(1).optional(),
});

userRoutes.get("/me", authMiddleware, async (c) => {
  const { sub } = c.get("user");
  const user = await userService.getUserById(sub);
  if (!user) return c.json({ error: "User not found", code: "NOT_FOUND" }, 404);
  return c.json(user);
});

userRoutes.get("/:id", async (c) => {
  const user = await userService.getUserById(c.req.param("id"));
  if (!user) return c.json({ error: "User not found", code: "NOT_FOUND" }, 404);
  return c.json(user);
});

userRoutes.patch("/:id", zValidator("json", updateSchema), async (c) => {
  const user = await userService.updateUser(c.req.param("id"), c.req.valid("json"));
  if (!user) return c.json({ error: "User not found", code: "NOT_FOUND" }, 404);
  return c.json(user);
});

userRoutes.delete("/:id", async (c) => {
  const user = await userService.deleteUser(c.req.param("id"));
  if (!user) return c.json({ error: "User not found", code: "NOT_FOUND" }, 404);
  return c.json({ message: "User deleted" });
});
