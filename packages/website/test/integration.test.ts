import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { checkAstroConfig, pagePathnames, resolveLayout } from "../src/astro-config.ts";
import type { OwnedSettings } from "../src/astro-config.ts";
import { website } from "../src/integration.ts";
import { parseSiteConfig } from "../src/site-config.ts";
import { testConfig } from "./config.ts";

const config = parseSiteConfig(testConfig);
const root = new URL("../", import.meta.url);
const plain: OwnedSettings = {
  base: "/",
  i18n: undefined,
  site: undefined,
  trailingSlash: "ignore",
  build: { format: "directory" },
};

describe("website", () => {
  it("fails with the field's name when the Site config is invalid", () => {
    expect(() =>
      website({
        config: { ...testConfig, appStoreId: "" },
        layout: "./src/components/layout.astro",
      }),
    ).toThrow(/The Site config is invalid:[\s\S]*→ at appStoreId/);
  });
});

describe("checkAstroConfig", () => {
  it("accepts an Astro config that leaves the integration's settings alone", () => {
    expect(() => checkAstroConfig(plain, config)).not.toThrow();
    expect(() =>
      checkAstroConfig(
        { ...plain, site: "https://test.example/", trailingSlash: "always" },
        config,
      ),
    ).not.toThrow();
  });

  it("refuses a site that sets i18n itself", () => {
    const i18n = {
      locales: ["en", "de"],
      defaultLocale: "en",
      routing: {
        prefixDefaultLocale: false,
        redirectToDefaultLocale: false,
        fallbackType: "redirect" as const,
      },
    };
    expect(() => checkAstroConfig({ ...plain, i18n }, config)).toThrow(
      "Remove `i18n` from astro.config: @byarcadia-app/website derives it from the Site config's `locales`.",
    );
  });

  it("refuses a site URL other than the Site config's", () => {
    expect(() => checkAstroConfig({ ...plain, site: "https://other.example" }, config)).toThrow(
      "Remove `site` from astro.config",
    );
  });

  it("refuses a base other than the root", () => {
    expect(() => checkAstroConfig({ ...plain, base: "/app" }, config)).toThrow(
      "Remove `base` from astro.config",
    );
  });

  it("refuses a trailing slash policy of never and a file build format", () => {
    expect(() => checkAstroConfig({ ...plain, trailingSlash: "never" }, config)).toThrow(
      "Remove `trailingSlash` from astro.config",
    );
    expect(() => checkAstroConfig({ ...plain, build: { format: "file" } }, config)).toThrow(
      "Remove `build.format` from astro.config",
    );
  });
});

describe("resolveLayout", () => {
  it("resolves the site's layout against its root", () => {
    expect(resolveLayout(root, "./src/components/layout.astro")).toBe(
      fileURLToPath(new URL("src/components/layout.astro", root)),
    );
  });

  it("fails the build on a layout that does not exist, naming it", () => {
    expect(() => resolveLayout(root, "./src/layouts/missing.astro")).toThrow(
      "@byarcadia-app/website: the layout src/layouts/missing.astro does not exist.",
    );
  });
});

describe("pagePathnames", () => {
  it("keeps the static pages and leaves out endpoints, dynamic routes and the 404s", () => {
    expect(
      pagePathnames([
        { type: "page", pathname: "/" },
        { type: "page", pathname: "/de" },
        { type: "page", pathname: "/404" },
        { type: "page", pathname: "/de/404" },
        { type: "page" },
        { type: "endpoint", pathname: "/robots.txt" },
      ]),
    ).toEqual(["/", "/de"]);
  });
});
