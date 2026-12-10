import { registerSiteTests } from "@byarcadia-app/website/testing";
import { inject } from "vitest";

import { siteConfig } from "../src/site.config.ts";

// The Package's whole built-site suite, against the site's one build. A check of the site's own goes
// in another test file, with the readers `@byarcadia-app/website/testing` exports.
registerSiteTests({ config: siteConfig, siteDir: () => inject("siteDir") });
