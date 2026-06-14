const BASE_URL = process.env.GATEWAY_URL ?? "http://localhost:3000";

type ApiOptions = RequestInit & { token?: string };

export async function api(path: string, options: ApiOptions = {}) {
  const { token, ...fetchOptions } = options;
  const res = await fetch(`${BASE_URL}${path}`, {
    ...fetchOptions,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(fetchOptions.headers as Record<string, string> | undefined),
    },
  });

  const body = await res.json().catch(() => null);
  return { status: res.status, body };
}
