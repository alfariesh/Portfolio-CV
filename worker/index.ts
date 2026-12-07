// Cloudflare serves files in dist/ without running this Worker, and page
// navigations to any other path get 404.html (not_found_handling in
// wrangler.jsonc). So this only runs for /media/* (run_worker_first) and for a
// request that matches no file and is not a browser navigation: a stale chunk,
// or a crawler probing a dead URL.
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

// The excerpts are a couple of megabytes at most, so reading one whole to cut
// a range out of it is cheap.
async function ranged(request: Request, env: Env) {
  const response = await env.ASSETS.fetch(request);
  if (response.status !== 200 || request.method !== "GET") return response;

  const headers = new Headers(response.headers);
  headers.set("Accept-Ranges", "bytes");
  const [, from, to] = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") ?? "") ?? [];
  if (!from && !to) return new Response(response.body, { headers });

  const file = await response.arrayBuffer();
  const size = file.byteLength;
  // "bytes=-500" asks for the last 500 bytes.
  const start = from ? Number(from) : Math.max(0, size - Number(to));
  const end = from && to ? Math.min(Number(to), size - 1) : size - 1;
  if (start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(file.slice(start, end + 1), { status: 206, headers });
}

export default {
  fetch(request: Request, env: Env) {
    if (new URL(request.url).pathname.startsWith("/media/")) return ranged(request, env);
    // A hashed file from an older build. Answer an uncacheable 404: through
    // the asset store it would carry the /assets/* rule from _headers and be
    // cached as immutable for a year, breaking that file after a rollback.
    if (new URL(request.url).pathname.startsWith("/assets/")) {
      return new Response("Not found", {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }
    // Anything else gets what a browser would: 404.html with a 404 status.
    return env.ASSETS.fetch(request);
  },
};
