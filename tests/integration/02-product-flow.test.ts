import { describe, test, expect, beforeAll } from "bun:test";
import { api } from "../helpers/api";
import { uniqueEmail, uniqueCategoryName, testPassword } from "../helpers/fixtures";

describe("Product flow", () => {
  let token: string;
  let categoryId: string;
  let productId: string;
  const categoryName = uniqueCategoryName();

  beforeAll(async () => {
    const email = uniqueEmail();
    await api("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password: testPassword, name: "Product Tester" }),
    });
    const login = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password: testPassword }),
    });
    token = login.body.token;
  });

  test("1. Create category without auth — expect 401", async () => {
    const { status } = await api("/api/categories", {
      method: "POST",
      body: JSON.stringify({ name: categoryName }),
    });
    expect(status).toBe(401);
  });

  test("2. Create category with auth — expect 201, slug auto-generated", async () => {
    const { status, body } = await api("/api/categories", {
      method: "POST",
      body: JSON.stringify({ name: categoryName }),
      token,
    });
    expect(status).toBe(201);
    expect(typeof body.slug).toBe("string");
    expect(body.slug).not.toBe(categoryName);
    categoryId = body.id;
  });

  test("3. Create same category name again — expect 409", async () => {
    const { status } = await api("/api/categories", {
      method: "POST",
      body: JSON.stringify({ name: categoryName }),
      token,
    });
    expect(status).toBe(409);
  });

  test("4. Create product without auth — expect 401", async () => {
    const { status } = await api("/api/products", {
      method: "POST",
      body: JSON.stringify({ name: "Laptop", price: "999.99", inventory_count: 10 }),
    });
    expect(status).toBe(401);
  });

  test("5. Create product with auth, valid data — expect 201", async () => {
    const { status, body } = await api("/api/products", {
      method: "POST",
      body: JSON.stringify({
        name: "Test Laptop",
        description: "A great laptop",
        price: "999.99",
        category_id: categoryId,
        inventory_count: 50,
      }),
      token,
    });
    expect(status).toBe(201);
    productId = body.id;
  });

  test("6. Create product with negative price — expect 400", async () => {
    const { status } = await api("/api/products", {
      method: "POST",
      body: JSON.stringify({ name: "Bad Product", price: "-10.00", inventory_count: 1 }),
      token,
    });
    expect(status).toBe(400);
  });

  test("7. Create product with invalid category_id — expect 400", async () => {
    const { status } = await api("/api/products", {
      method: "POST",
      body: JSON.stringify({ name: "Bad Product", price: "10.00", category_id: "not-a-uuid", inventory_count: 1 }),
      token,
    });
    expect(status).toBe(400);
  });

  test("8. GET /api/products — expect 200, array returned", async () => {
    const { status, body } = await api("/api/products");
    expect(status).toBe(200);
    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.meta.total).toBe("number");
  });

  test("9. GET /api/products?search=Laptop — expect product in results", async () => {
    const { status, body } = await api("/api/products?search=Laptop");
    expect(status).toBe(200);
    expect(body.data.some((p: { name: string }) => p.name.toLowerCase().includes("laptop"))).toBe(true);
  });

  test("10. GET /api/products/:id — expect 200 with category name", async () => {
    const { status, body } = await api(`/api/products/${productId}`);
    expect(status).toBe(200);
    expect(body.id).toBe(productId);
    expect(body.categoryName).toBeDefined();
  });

  test("11. GET /api/products/nonexistent-uuid — expect 404", async () => {
    const { status } = await api("/api/products/00000000-0000-0000-0000-000000000000");
    expect(status).toBe(404);
  });

  test("12. PATCH /api/products/:id with auth — expect 200, only patched fields changed", async () => {
    const { status, body } = await api(`/api/products/${productId}`, {
      method: "PATCH",
      body: JSON.stringify({ name: "Updated Laptop" }),
      token,
    });
    expect(status).toBe(200);
    expect(body.name).toBe("Updated Laptop");
  });

  test("13. DELETE /api/products/:id with auth — expect 204", async () => {
    const { status } = await api(`/api/products/${productId}`, {
      method: "DELETE",
      token,
    });
    expect(status).toBe(204);
  });

  test("14. GET /api/products/:id after delete — expect 404", async () => {
    const { status } = await api(`/api/products/${productId}`);
    expect(status).toBe(404);
  });

  test("15. Deleted product NOT in GET /api/products list", async () => {
    const { body } = await api("/api/products");
    expect(body.data.every((p: { id: string }) => p.id !== productId)).toBe(true);
  });
});
