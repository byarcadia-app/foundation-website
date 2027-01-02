import { readdirSync } from "node:fs";
import { basename } from "node:path";

import { describe, expect, it } from "vitest";

import { parseLocales, questions, slugOf, type Answers, type Parsed } from "../src/answers.ts";
import { collectAnswers, type Ask } from "../src/collect.ts";
import { badgeLocales, localeOf } from "../src/locales.ts";

const parse = (key: keyof Answers, input: string): Parsed<Answers[keyof Answers]> => {
  const question = questions.find((candidate) => candidate.key === key);
  if (question === undefined) {
    throw new Error(`no question ${key}`);
  }
  return question.parse(input);
};

const required = {
  "app-name": "Daylight Arc",
  "app-store-id": "6740000000",
  "provider-token": "118342",
  street: "ul. Przykładowa 1",
  locality: "00-001 Przykładowo",
  maker: "Dominik Woźniak",
  "maker-url": "https://github.com/dominikwozniak",
};

describe("the answers", () => {
  it("takes an App Store name of at most 30 characters, without quotes or Markdown signs", () => {
    expect(parse("appName", "  Daylight Arc ")).toEqual({ ok: true, value: "Daylight Arc" });
    expect(parse("appName", "Café & Co.")).toEqual({ ok: true, value: "Café & Co." });
    expect(parse("appName", "x".repeat(31))).toMatchObject({ ok: false });
    expect(parse("appName", 'The "Best" App')).toMatchObject({ ok: false });
    expect(parse("appName", "Under_score")).toMatchObject({ ok: false });
    expect(parse("appName", "1. Foo")).toMatchObject({ ok: false });
    expect(parse("appName", "1Password")).toMatchObject({ ok: true });
  });

  it("takes only the contact addresses the Site config's schema takes", () => {
    expect(parse("contact", "hello+site@daylight.app")).toMatchObject({ ok: true });
    for (const address of ["a.@x.com", ".a@x.com", "a..b@x.com", "a@-x.com", "a@x"]) {
      expect(parse("contact", address)).toMatchObject({ ok: false });
    }
  });

  it("takes an address part as people write it, without quotes or Markdown signs", () => {
    for (const part of ["ul. Przykładowa 12/3", "Przykładowo 485", "00-001 Saint-Jean-d'Arc"]) {
      expect(parse("street", part)).toEqual({ ok: true, value: part });
    }
    for (const part of ["", 'the "Mill"', "*1* Street", "1 [Street]", "x".repeat(61)]) {
      expect(parse("locality", part)).toMatchObject({ ok: false });
    }
  });

  it("refuses an app repository named with dots only", () => {
    expect(parse("appRepository", "owner/my.app")).toMatchObject({ ok: true });
    expect(parse("appRepository", "owner/..")).toMatchObject({ ok: false });
    expect(parse("appRepository", "owner/.")).toMatchObject({ ok: false });
  });

  it("reads a domain with or without its https scheme, lowercased", () => {
    expect(parse("domain", "https://Daylight.byarcadia.app/")).toEqual({
      ok: true,
      value: "daylight.byarcadia.app",
    });
    expect(parse("domain", "daylight")).toMatchObject({ ok: false });
    expect(parse("domain", "http://daylight.byarcadia.app")).toMatchObject({ ok: false });
  });

  it("takes digits only for the App Store ID and the provider token", () => {
    expect(parse("appStoreId", "6740000000")).toEqual({ ok: true, value: "6740000000" });
    expect(parse("appStoreId", "id6740000000")).toMatchObject({ ok: false });
    expect(parse("providerToken", "11 8342")).toMatchObject({ ok: false });
  });

  it("takes an https profile URL for the maker", () => {
    expect(parse("makerUrl", "https://github.com/x")).toEqual({
      ok: true,
      value: "https://github.com/x",
    });
    expect(parse("makerUrl", "http://github.com/x")).toMatchObject({ ok: false });
    // A TypeScript string holds it as written, so it carries no escape.
    expect(parse("makerUrl", String.raw`https://github.com/a\u`)).toMatchObject({ ok: false });
  });

  it("takes the Locales in their order, en among them, each once", () => {
    expect(parseLocales("en, de pl,de")).toEqual({ ok: true, value: ["en", "de", "pl"] });
    expect(parseLocales("de,pl")).toEqual({
      ok: false,
      error: "Expected en among the Locales: it lives at the root",
    });
    expect(parseLocales("en,xx")).toMatchObject({ ok: false });
  });

  it("slugs a name to lowercase ASCII words joined by hyphens", () => {
    expect(slugOf("Daylight Arc")).toBe("daylight-arc");
    expect(slugOf("Zażółć Gęślą!")).toBe("zazolc-gesla");
    expect(slugOf("  --  ")).toBe("");
  });
});

describe("the Locales", () => {
  it("names each Locale in itself, with its Open Graph form", () => {
    expect(localeOf("en")).toEqual({ code: "en", name: "English", openGraphLocale: "en_US" });
    expect(localeOf("de")).toEqual({ code: "de", name: "Deutsch", openGraphLocale: "de_DE" });
    expect(localeOf("pl")).toEqual({ code: "pl", name: "Polski", openGraphLocale: "pl_PL" });
  });

  it("knows no code that names no language", () => {
    expect(localeOf("xx")).toBeUndefined();
    expect(localeOf("en-US")).toBeUndefined();
  });
});

describe("collecting the answers", () => {
  it("takes the flags, and the defaults for the rest when no one can be asked", async () => {
    const answers = await collectAnswers(required, undefined);
    expect(answers).toEqual({
      appName: "Daylight Arc",
      directory: "daylight-arc-website",
      domain: "daylight-arc.byarcadia.app",
      appStoreId: "6740000000",
      providerToken: "118342",
      locales: ["en"],
      contact: "contact@byarcadia.app",
      street: "ul. Przykładowa 1",
      locality: "00-001 Przykładowo",
      maker: "Dominik Woźniak",
      makerUrl: "https://github.com/dominikwozniak",
      appRepository: "byarcadia-app/daylight-arc-app",
      project: "daylight-arc-website",
      category: "UtilitiesApplication",
    });
  });

  it("names every flag it lacks when no one can be asked", async () => {
    await expect(collectAnswers({ "app-name": "Daylight Arc" }, undefined)).rejects.toThrow(
      "Missing answers, with no terminal to ask: --app-store-id, --provider-token, --street, --locality, --maker, --maker-url",
    );
  });

  it("names only the cause when a default draws from a missing answer", async () => {
    const { "app-name": _, ...noName } = required;
    await expect(collectAnswers(noName, undefined)).rejects.toThrow(/to ask: --app-name$/);
  });

  it("offers no name-based default for a name with no ASCII letter or digit", async () => {
    await expect(collectAnswers({ ...required, "app-name": "日記" }, undefined)).rejects.toThrow(
      "to ask: --directory, --domain, --app-repository",
    );
  });

  it("names the Pages project after the folder the path resolves to", async () => {
    const here = await collectAnswers({ ...required, directory: "." }, undefined);
    expect(here.project).toBe(slugOf(basename(process.cwd())));
    const long = await collectAnswers({ ...required, directory: `${"a".repeat(57)}-b` }, undefined);
    expect(long.project).toBe("a".repeat(57));
  });

  it("refuses a malformed flag with the flag's name", async () => {
    await expect(collectAnswers({ ...required, locales: "de" }, undefined)).rejects.toThrow(
      '--locales "de": Expected en among the Locales',
    );
  });

  it("asks again until an answer parses, and takes the default for an empty one", async () => {
    const typed = ["", "en,de", ""];
    const asked: string[] = [];
    const ask: Ask = async (prompt) => {
      asked.push(prompt);
      if (prompt.startsWith("The app's Locales")) {
        return typed.shift() === "" ? "fr,de" : "en,de";
      }
      return "";
    };
    const answers = await collectAnswers(
      { ...required, "app-name": "Daylight Arc", directory: "site" },
      ask,
    );
    expect(answers.locales).toEqual(["en", "de"]);
    expect(answers.project).toBe("site");
    expect(asked.filter((prompt) => prompt.startsWith("The app's Locales"))).toHaveLength(2);
  });
});

describe("the Locales with a badge", () => {
  it("are those the website Package ships both badges of", () => {
    const shipped = readdirSync(new URL("../../website/src/assets/badges/", import.meta.url));
    expect(shipped.toSorted()).toEqual(
      badgeLocales.flatMap((code) => [`${code}-black.svg`, `${code}-white.svg`]).toSorted(),
    );
  });
});
