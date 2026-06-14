import { describe, test, expect } from "bun:test";
import { api } from "../helpers/api";
import { uniqueEmail, testPassword } from "../helpers/fixtures";

describe("Auth flow", () => {
  const email = uniqueEmail();

  test("1. Register a new user — expect 201, no password_hash", async () => {
    const { status, body } = await api("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password: testPassword, name: "Test User" }),
    });
    expect(status).toBe(201);
    expect(body.email).toBe(email);
    expect(body.passwordHash).toBeUndefined();
    expect(body.password_hash).toBeUndefined();
  });

  test("2. Register same email again — expect 409", async () => {
    const { status } = await api("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password: testPassword, name: "Test User" }),
    });
    expect(status).toBe(409);
  });

  test("3. Register with missing fields — expect 400", async () => {
    const { status } = await api("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email: "bad@example.com" }),
    });
    expect(status).toBe(400);
  });

  test("4. Login with correct credentials — expect 200, token returned", async () => {
    const { status, body } = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password: testPassword }),
    });
    expect(status).toBe(200);
    expect(typeof body.token).toBe("string");
  });

  test("5. Login with wrong password — expect 401 'invalid credentials'", async () => {
    const { status, body } = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password: "wrongpassword" }),
    });
    expect(status).toBe(401);
    expect(body.error.toLowerCase()).toContain("invalid credentials");
  });

  test("6. Login with nonexistent email — expect 401, same message as wrong password", async () => {
    const { status, body } = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: uniqueEmail(), password: testPassword }),
    });
    expect(status).toBe(401);
    expect(body.error.toLowerCase()).toContain("invalid credentials");
  });

  test("7. GET /api/users/me with valid token — expect 200", async () => {
    const loginRes = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password: testPassword }),
    });
    const token: string = loginRes.body.token;

    const { status, body } = await api("/api/users/me", { token });
    expect(status).toBe(200);
    expect(body.email).toBe(email);
    expect(body.passwordHash).toBeUndefined();
  });

  test("8. GET /api/users/me with no token — expect 401", async () => {
    const { status } = await api("/api/users/me");
    expect(status).toBe(401);
  });

  test("9. GET /api/users/me with malformed token — expect 401", async () => {
    const { status } = await api("/api/users/me", { token: "not.a.jwt" });
    expect(status).toBe(401);
  });

  test("10. GET /api/users/me with expired token — expect 401", async () => {
    const expired = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0IiwiZW1haWwiOiJ0ZXN0QGV4YW1wbGUuY29tIiwiZXhwIjoxfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
    const { status } = await api("/api/users/me", { token: expired });
    expect(status).toBe(401);
  });
});
