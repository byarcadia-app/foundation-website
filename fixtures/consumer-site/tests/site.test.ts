import { registerSiteTests } from "@byarcadia-app/website/testing";
import { describe, inject } from "vitest";

import { siteConfig } from "../src/site.config.ts";

// The whole built-site suite of the Package, against each build: the fixture's own components for the
// Guide, Legal and About pages, and the Package's.
describe("with the fixture's page components", () => {
  registerSiteTests({ config: siteConfig, siteDir: () => inject("siteDir") });
});

describe("with the Package's page components", () => {
  registerSiteTests({ config: siteConfig, siteDir: () => inject("packageComponentsDir") });
});
