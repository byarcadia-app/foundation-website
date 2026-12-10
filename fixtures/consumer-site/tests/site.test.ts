import { registerSiteTests } from "@byarcadia-app/website/testing";
import { describe, inject } from "vitest";

import { siteConfig } from "../src/site.config.ts";

// The whole built-site suite of the Package, against each build: the fixture's own Guide page and
// index components, and the Package's.
describe("with the fixture's Guide components", () => {
  registerSiteTests({ config: siteConfig, siteDir: () => inject("siteDir") });
});

describe("with the Package's Guide components", () => {
  registerSiteTests({ config: siteConfig, siteDir: () => inject("packageGuidesDir") });
});
