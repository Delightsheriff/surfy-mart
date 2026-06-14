import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { SignJWT } from "jose";
import { registerSchema, loginSchema } from "../validators/auth";
import * as userService from "../services/user.service";

export const authRoutes = new Hono();

const jwtSecret = () => new TextEncoder().encode(process.env.JWT_SECRET!);

authRoutes.post("/register", zValidator("json", registerSchema), async (c) => {
  const { email, password, name } = c.req.valid("json");

  const existing = await userService.getUserByEmailWithPassword(email);
  if (existing) {
    return c.json({ error: "Email already in use", code: "CONFLICT" }, 409);
  }

  const passwordHash = await Bun.password.hash(password, { algorithm: "bcrypt", cost: 12 });
  const user = await userService.createUser({ email, passwordHash, name });

  return c.json(user, 201);
});

authRoutes.post("/login", zValidator("json", loginSchema), async (c) => {
  const { email, password } = c.req.valid("json");

  const user = await userService.getUserByEmailWithPassword(email);
  const passwordMatch = user
    ? await Bun.password.verify(password, user.passwordHash)
    : false;

  if (!user || !passwordMatch) {
    return c.json({ error: "Invalid credentials", code: "UNAUTHORIZED" }, 401);
  }

  const token = await new SignJWT({ sub: user.id, email: user.email })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(jwtSecret());

  return c.json({
    token,
    user: { id: user.id, email: user.email, name: user.name },
  });
});
