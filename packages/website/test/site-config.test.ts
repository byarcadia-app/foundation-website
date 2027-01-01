import { describe, expect, it } from "vitest";

import { parseSiteConfig } from "../src/site-config.ts";
import type { SiteConfigInput } from "../src/site-config.ts";
import { testConfig } from "./config.ts";

/** A Site config with any field left out, at any depth: what a site written in JavaScript can pass. */
type Partly<T> = { [Key in keyof T]?: T[Key] extends object ? Partly<T[Key]> : T[Key] };

/** The error `parseSiteConfig` throws for `input`. */
const errorOf = (input: Partly<SiteConfigInput>): string => {
  try {
    // SAFETY: the test hands the parser a config with fields left out on purpose; the parser must
    // refuse it, which is what the test asserts.
    parseSiteConfig(input as SiteConfigInput);
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  throw new Error("parseSiteConfig accepted the input");
};

const { appName: _appName, ...withoutAppName } = testConfig;

describe("parseSiteConfig", () => {
  it("parses a valid Site config and keeps only the site's origin", () => {
    const config = parseSiteConfig({ ...testConfig, url: "https://test.example/" });
    expect(config.url).toBe("https://test.example");
    expect(Object.keys(config.locales)).toEqual(["en", "de"]);
  });

  it("names a missing field", () => {
    expect(errorOf(withoutAppName)).toMatch(/The Site config is invalid:[\s\S]*→ at appName/);
  });

  it("names each malformed field by its path", () => {
    const message = errorOf({
      ...testConfig,
      appStoreId: "id123",
      contact: "nobody",
      themeColors: { light: "white", dark: "#000000" },
    });
    expect(message).toContain("→ at appStoreId");
    expect(message).toContain("→ at contact");
    expect(message).toContain("→ at themeColors.light");
  });

  it("needs a postal address with both its parts", () => {
    const { postalAddress: _postalAddress, ...withoutAddress } = testConfig;
    expect(errorOf(withoutAddress)).toContain("→ at postalAddress");
    const message = errorOf({ ...testConfig, postalAddress: { street: " ", locality: "" } });
    expect(message).toContain("→ at postalAddress.street");
    expect(message).toContain("→ at postalAddress.locality");
  });

  it("takes a tax number of 10 digits, or none", () => {
    expect(parseSiteConfig(testConfig).taxId).toBeUndefined();
    expect(parseSiteConfig({ ...testConfig, taxId: "1234567890" }).taxId).toBe("1234567890");
    expect(errorOf({ ...testConfig, taxId: "123-456-78-90" })).toContain("→ at taxId");
  });

  it("refuses a URL that is not an https origin", () => {
    expect(errorOf({ ...testConfig, url: "http://test.example" })).toContain("→ at url");
    expect(errorOf({ ...testConfig, url: "https://test.example/site/" })).toContain("→ at url");
  });

  it("names a field missing in one Locale's dictionary", () => {
    const { de } = testConfig.locales;
    const message = errorOf({
      ...testConfig,
      locales: {
        ...testConfig.locales,
        de: { ...de, dictionary: { ...de.dictionary, notFound: { title: "x", text: "y" } } },
      },
    });
    expect(message).toContain("→ at locales.de.dictionary.notFound.back");
  });

  it("refuses a default title past 60 characters and a description past 160", () => {
    const { en } = testConfig.locales;
    const message = errorOf({
      ...testConfig,
      locales: {
        ...testConfig.locales,
        en: {
          ...en,
          dictionary: {
            ...en.dictionary,
            site: {
              ...en.dictionary.site,
              title: { ...en.dictionary.site.title, default: "x".repeat(61) },
              description: "x".repeat(161),
            },
          },
        },
      },
    });
    expect(message).toContain("→ at locales.en.dictionary.site.title.default");
    expect(message).toContain("→ at locales.en.dictionary.site.description");
  });

  it("refuses a title template without %s", () => {
    const { en } = testConfig.locales;
    const site = { ...en.dictionary.site, title: { default: "x", template: "Test App" } };
    const message = errorOf({
      ...testConfig,
      locales: { ...testConfig.locales, en: { ...en, dictionary: { ...en.dictionary, site } } },
    });
    expect(message).toContain("→ at locales.en.dictionary.site.title.template");
  });

  it("refuses Locales without the default one, en", () => {
    const { de } = testConfig.locales;
    expect(errorOf({ ...testConfig, locales: { de } })).toContain("→ at locales");
  });
});
