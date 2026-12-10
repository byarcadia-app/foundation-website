import type { APIRoute } from "astro";
import { config } from "virtual:@byarcadia-app/website/config";

import { robotsTxt } from "./hosting-files.ts";

// The route the integration injects at `/robots.txt`. A site's own `src/pages/robots.txt.ts` wins.
export const GET: APIRoute = () =>
  new Response(robotsTxt(config.url), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
