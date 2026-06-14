export type { PublicUser } from "../db/schema";

export type JwtPayload = {
  sub: string;
  email: string;
};
