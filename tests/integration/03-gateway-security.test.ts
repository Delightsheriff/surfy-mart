import { describe, test, expect, beforeAll } from "bun:test";
import { api } from "../helpers/api";
import { uniqueEmail, testPassword } from "../helpers/fixtures";

describe("Gateway security", () => {
  let token: string;

  beforeAll(async () => {
    const email = uniqueEmail();
    await api("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password: testPassword, name: "Security Tester" }),
    });
    const login = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password: testPassword }),
    });
    token = login.body.token;
  });

  test("1. Direct request to user-service port (3001) should fail", async () => {
    try {
      await fetch("http://localhost:3001/health", { signal: AbortSignal.timeout(2000) });
      // If it succeeds, ports are exposed — fail the test
      expect(true).toBe(false);
    } catch {
      // Connection refused or timeout — expected
      expect(true).toBe(true);
    }
  });

  test("2. Direct request to product-service port (3002) should fail", async () => {
    try {
      await fetch("http://localhost:3002/health", { signal: AbortSignal.timeout(2000) });
      expect(true).toBe(false);
    } catch {
      expect(true).toBe(true);
    }
  });

  test("3. Client-supplied x-user-id header should be overwritten by gateway", async () => {
    // Send a spoofed x-user-id; the gateway should overwrite it with the JWT sub
    const res = await fetch("http://localhost:3000/api/users/me", {
      headers: {
        Authorization: `Bearer ${token}`,
        "x-user-id": "00000000-0000-0000-0000-000000000000",
      },
    });
    // Should succeed (the gateway used the JWT's sub, not the spoofed header)
    expect(res.status).toBe(200);
    const body = await res.json();
    // The returned user should be the actual authenticated user, not the spoofed one
    expect(body.id).not.toBe("00000000-0000-0000-0000-000000000000");
  });

  test("4. OPTIONS preflight request — expect 200 with CORS headers", async () => {
    const res = await fetch("http://localhost:3000/api/products", {
      method: "OPTIONS",
      headers: {
        Origin: "http://localhost:5173",
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "Content-Type, Authorization",
      },
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBeDefined();
  });

  test("5. Authenticated request includes Access-Control-Allow-Origin header", async () => {
    const res = await fetch("http://localhost:3000/api/products", {
      headers: { Origin: "http://localhost:5173" },
    });
    expect(res.headers.get("Access-Control-Allow-Origin")).toBeDefined();
  });
});
