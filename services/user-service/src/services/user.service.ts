import { eq } from "drizzle-orm";
import { db } from "../db";
import { users, type NewUser, type PublicUser } from "../db/schema";

function omitPassword(user: typeof users.$inferSelect): PublicUser {
  const { passwordHash: _, ...rest } = user;
  return rest;
}

export async function createUser(data: NewUser): Promise<PublicUser> {
  const [user] = await db.insert(users).values(data).returning();
  return omitPassword(user!);
}

export async function getUserById(id: string): Promise<PublicUser | null> {
  const [user] = await db.select().from(users).where(eq(users.id, id));
  return user ? omitPassword(user) : null;
}

export async function getUserByEmailWithPassword(email: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  return user ?? null;
}

export async function updateUser(
  id: string,
  data: Partial<Pick<NewUser, "email" | "name">>
): Promise<PublicUser | null> {
  const [user] = await db
    .update(users)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(users.id, id))
    .returning();
  return user ? omitPassword(user) : null;
}

export async function deleteUser(id: string): Promise<PublicUser | null> {
  const [user] = await db.delete(users).where(eq(users.id, id)).returning();
  return user ? omitPassword(user) : null;
}
