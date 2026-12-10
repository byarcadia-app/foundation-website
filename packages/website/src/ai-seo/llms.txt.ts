import type { APIRoute } from "astro";
import { config, pages } from "virtual:@byarcadia-app/website/config";

import { appStoreUrl, withCampaign } from "../campaigns.ts";
import { defaultLocale } from "../locales.ts";
import { aboutPage, buildLlmsTxt, llmsCampaign } from "./llms.ts";

// The route the integration injects at `/llms.txt`. A site's own `src/pages/llms.txt.ts` wins.
export const GET: APIRoute = () =>
  new Response(
    buildLlmsTxt({
      config,
      locales: Object.keys(config.locales),
      summary: config.locales[defaultLocale]?.dictionary.site.description ?? "",
      storeLink: withCampaign(appStoreUrl(config.appStoreId), config.providerToken, llmsCampaign),
      aboutPath: aboutPage(pages),
    }),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
