export function uniqueEmail() {
  return `test-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`;
}

export function uniqueCategoryName() {
  return `Category-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const testPassword = "Password123!";

export function expiredToken() {
  // A well-formed but expired JWT (exp in 1970) — HS256, secret: "test"
  return "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0IiwiZW1haWwiOiJ0ZXN0QHRlc3QuY29tIiwiZXhwIjoxfQ.invalid";
}
