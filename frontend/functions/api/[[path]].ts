// Cloudflare Pages Function: Same-origin proxy from /api/* to backend Cloudflare Worker
// Set API_ORIGIN in Cloudflare Pages environment variables (e.g., https://mpsc-talathi-mock-test-api.<subdomain>.workers.dev)
interface PagesEnv {
  API_ORIGIN?: string;
}

export async function onRequest(context: {
  request: Request;
  env: PagesEnv;
  params: { path?: string[] };
}): Promise<Response> {
  const { request, env } = context;
  const apiOrigin = env.API_ORIGIN?.replace(/\/$/, "");
  if (!apiOrigin) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: {
          code: "PROXY_NOT_CONFIGURED",
          message: "API_ORIGIN is not configured on Cloudflare Pages.",
        },
      }),
      { status: 503, headers: { "Content-Type": "application/json" } },
    );
  }

  const incomingUrl = new URL(request.url);
  const targetUrl = `${apiOrigin}${incomingUrl.pathname}${incomingUrl.search}`;

  const headers = new Headers(request.headers);
  headers.set("X-Forwarded-Host", incomingUrl.host);
  // Set Origin to match backend APP_ORIGIN validation
  headers.set("Origin", incomingUrl.origin);

  const response = await fetch(targetUrl, {
    method: request.method,
    headers,
    body: ["GET", "HEAD"].includes(request.method.toUpperCase())
      ? undefined
      : request.body,
    redirect: "manual",
  });

  const outHeaders = new Headers(response.headers);
  outHeaders.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: outHeaders,
  });
}
