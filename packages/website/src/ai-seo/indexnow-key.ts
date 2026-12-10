import type { APIRoute } from "astro";
import { config } from "virtual:@byarcadia-app/website/config";

// The route the integration injects at `/<key>.txt`: IndexNow reads the key there to trust the URLs a
// deploy sends.
export const GET: APIRoute = () =>
  new Response(config.indexNowKey, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
