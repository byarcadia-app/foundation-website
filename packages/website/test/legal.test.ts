import { describe, expect, it } from "vitest";

import { legalRoutes } from "../src/legal-routes.ts";
import {
  aboutFrontmatterSchema,
  checkSameUpdated,
  englishVersionUrl,
  isLegalKind,
  legalFrontmatterSchema,
  frontmatterOf,
  splitBindingNotice,
  updatedLabel,
} from "../src/legal.ts";
import { parseSiteConfig } from "../src/site-config.ts";
import type { SiteConfigInput } from "../src/site-config.ts";
import { testConfig } from "./config.ts";

const valid = { title: "Terms", description: "The terms.", updated: "2026-12-02" };

describe("frontmatterOf", () => {
  it("reads the front matter of a Legal page", () => {
    expect(
      frontmatterOf("/src/legal/en/terms.md", legalFrontmatterSchema.safeParse(valid)),
    ).toEqual(valid);
  });

  it("names the file and the field of a missing description", () => {
    const { description: _description, ...without } = valid;
    expect(() =>
      frontmatterOf("/src/legal/en/terms.md", legalFrontmatterSchema.safeParse(without)),
    ).toThrow(/\/src\/legal\/en\/terms\.md: [\s\S]*→ at description/);
  });

  it("reads an unquoted date, which arrives as midnight UTC", () => {
    for (const updated of [new Date("2026-12-02"), "2026-12-02T00:00:00.000Z"]) {
      expect(
        frontmatterOf("terms.md", legalFrontmatterSchema.safeParse({ ...valid, updated })).updated,
      ).toBe("2026-12-02");
    }
  });

  it("refuses a last-updated date that is no ISO date", () => {
    for (const updated of ["2 December 2026", "2026-13-40", "2026-12-02T10:00:00Z", ""]) {
      expect(() =>
        frontmatterOf("terms.md", legalFrontmatterSchema.safeParse({ ...valid, updated })),
      ).toThrow("→ at updated");
    }
  });

  it("asks the About page for a title and a description and no date", () => {
    expect(
      frontmatterOf(
        "/src/about/en.md",
        aboutFrontmatterSchema.safeParse({ title: "About", description: "Who we are." }),
      ),
    ).toEqual({ title: "About", description: "Who we are." });
    expect(() => frontmatterOf("/src/about/en.md", aboutFrontmatterSchema.safeParse({}))).toThrow(
      "→ at title",
    );
  });
});

describe("updatedLabel", () => {
  it("writes the date in the Locale's long form, on the day it names in any time zone", () => {
    expect(updatedLabel("en", "2026-12-02")).toBe("December 2, 2026");
    expect(updatedLabel("de", "2026-12-02")).toBe("2. Dezember 2026");
    expect(updatedLabel("pl", "2026-12-02")).toBe("2 grudnia 2026");
  });
});

describe("checkSameUpdated", () => {
  it("accepts one date in every Locale", () => {
    expect(() =>
      checkSameUpdated("privacy", [
        { file: "/src/legal/en/privacy.md", updated: "2026-12-02" },
        { file: "/src/legal/de/privacy.md", updated: "2026-12-02" },
      ]),
    ).not.toThrow();
  });

  it("names each file and date when a Locale differs", () => {
    expect(() =>
      checkSameUpdated("terms", [
        { file: "/src/legal/en/terms.md", updated: "2026-12-02" },
        { file: "/src/legal/de/terms.md", updated: "2026-11-30" },
      ]),
    ).toThrow(
      "The terms page needs one last-updated date in every Locale. /src/legal/en/terms.md: 2026-12-02, /src/legal/de/terms.md: 2026-11-30",
    );
  });
});

describe("the binding notice", () => {
  it("splits around the link", () => {
    expect(splitBindingNotice("Dies ist eine Übersetzung. Verbindlich ist die {{link}}.")).toEqual([
      "Dies ist eine Übersetzung. Verbindlich ist die ",
      ".",
    ]);
  });

  it("links the English version of the page, whatever the Locale", () => {
    expect(englishVersionUrl("https://test.example", "privacy")).toBe(
      "https://test.example/privacy/",
    );
  });

  it("is required in every Locale but the default one", () => {
    const { de } = testConfig.locales;
    const { bindingNotice: _notice, ...legal } = de.dictionary.legal;
    const input: SiteConfigInput = {
      ...testConfig,
      locales: { ...testConfig.locales, de: { ...de, dictionary: { ...de.dictionary, legal } } },
    };
    expect(() => parseSiteConfig(input)).toThrow("→ at locales.de.dictionary.legal.bindingNotice");
  });

  it("must say where the link goes", () => {
    const { de } = testConfig.locales;
    const legal = {
      ...de.dictionary.legal,
      bindingNotice: { text: "Dies ist eine Übersetzung.", link: "englische Fassung" },
    };
    const input: SiteConfigInput = {
      ...testConfig,
      locales: { ...testConfig.locales, de: { ...de, dictionary: { ...de.dictionary, legal } } },
    };
    expect(() => parseSiteConfig(input)).toThrow(
      "→ at locales.de.dictionary.legal.bindingNotice.text",
    );
  });
});

describe("isLegalKind", () => {
  it("knows the Privacy Policy and the Terms", () => {
    expect(isLegalKind("privacy")).toBe(true);
    expect(isLegalKind("terms")).toBe(true);
    expect(isLegalKind("about")).toBe(false);
  });
});

describe("legalRoutes", () => {
  it("injects both Legal pages and the About page in every Locale, the default one at the root", () => {
    expect(legalRoutes(["en", "de"])).toEqual([
      { pattern: "/privacy", component: "legal-route" },
      { pattern: "/terms", component: "legal-route" },
      { pattern: "/about", component: "about-route" },
      { pattern: "/de/privacy", component: "legal-route" },
      { pattern: "/de/terms", component: "legal-route" },
      { pattern: "/de/about", component: "about-route" },
    ]);
  });
});
