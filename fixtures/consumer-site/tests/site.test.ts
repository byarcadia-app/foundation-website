import { registerSiteTests } from "@byarcadia-app/website/testing";
import { inject } from "vitest";

import { siteConfig } from "../src/site.config.ts";

// The whole built-site suite of the Package, against the fixture's one build.
registerSiteTests({ config: siteConfig, siteDir: () => inject("siteDir") });
