import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import * as userService from "../services/user.service";

export const userRoutes = new Hono();

const createSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
});

const updateSchema = z.object({
  email: z.string().email().optional(),
  name: z.string().min(1).optional(),
});

userRoutes.post("/", zValidator("json", createSchema), async (c) => {
  const body = c.req.valid("json");
  const user = await userService.createUser(body);
  return c.json(user, 201);
});

userRoutes.get("/:id", async (c) => {
  const user = await userService.getUserById(c.req.param("id"));
  if (!user) return c.json({ error: "User not found" }, 404);
  return c.json(user);
});

userRoutes.patch("/:id", zValidator("json", updateSchema), async (c) => {
  const user = await userService.updateUser(c.req.param("id"), c.req.valid("json"));
  if (!user) return c.json({ error: "User not found" }, 404);
  return c.json(user);
});

userRoutes.delete("/:id", async (c) => {
  const user = await userService.deleteUser(c.req.param("id"));
  if (!user) return c.json({ error: "User not found" }, 404);
  return c.json({ message: "User deleted" });
});
