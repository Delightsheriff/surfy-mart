import { describe, test, expect } from "bun:test";
import { api } from "../helpers/api";

describe("Error handling", () => {
  test("1. Malformed JSON body — expect 400, not 500", async () => {
    const res = await fetch("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{ this is not json }",
    });
    expect(res.status).toBe(400);
  });

  test("2. Request to non-existent gateway route — expect 404", async () => {
    const { status } = await api("/api/does-not-exist");
    expect(status).toBe(404);
  });

  test("3. GET /health — expect 200 with correct service name", async () => {
    const { status, body } = await api("/health");
    expect(status).toBe(200);
    expect(body.status).toBe("ok");
    expect(body.service).toBe("api-gateway");
  });

  test("4. All error responses follow shape { error, code }", async () => {
    const responses = await Promise.all([
      api("/api/users/me"),                             // 401
      api("/api/products/00000000-0000-0000-0000-000000000000"), // 404
      api("/api/does-not-exist"),                       // 404
    ]);

    for (const { body } of responses) {
      expect(typeof body.error).toBe("string");
      expect(typeof body.code).toBe("string");
    }
  });

  test("5. Error responses do not leak stack traces", async () => {
    const { body } = await api("/api/users/me");
    expect(body.stack).toBeUndefined();
    expect(body.trace).toBeUndefined();
  });
});
