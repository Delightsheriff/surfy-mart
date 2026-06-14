export async function proxyRequest(
  targetUrl: string,
  req: Request,
  extraHeaders: Record<string, string> = {}
): Promise<Response> {
  // Forward original query string for GET requests (e.g. ?page=1&limit=10)
  const originalUrl = new URL(req.url);
  const target = new URL(targetUrl);
  target.search = originalUrl.search;

  try {
    const downstream = await fetch(target.toString(), {
      method: req.method,
      headers: {
        "Content-Type": req.headers.get("Content-Type") ?? "application/json",
        ...extraHeaders,
      },
      body: ["GET", "HEAD"].includes(req.method) ? undefined : await req.text(),
    });

    const body = await downstream.text();
    return new Response(body, {
      status: downstream.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(
      JSON.stringify({ error: "Service unavailable", code: "UPSTREAM_ERROR" }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    );
  }
}
