import {
  LANGUAGES,
  privacyPromises,
  textsOfMarkdown,
} from "@byarcadia-app/scripts/privacy-promises";
import type { Language } from "@byarcadia-app/scripts/privacy-promises";
import { describe, expect, it } from "vitest";

import { skillPath } from "../ai-seo/agent-discovery.ts";
import { defaultLocale, splitPathname } from "../locales.ts";
import type { Locale } from "../locales.ts";
import type { SuiteContext } from "./context.ts";
import { pageTexts } from "./page-texts.ts";

// The built-site check of privacy claims: no text promises what the phone, a report or a vendor does
// with a person's data. The phrases are those an app's own texts are held to.

/** A true sentence that only reads like a privacy promise. */
export type PrivacyException = {
  /** The whole sentence, as the failure quotes it. It is excused on every page that holds it. */
  sentence: string;
  /** Why the sentence is true. */
  reason: string;
};

/** One text file of the build: the path it is served at, its Locale, and its text, one block per line. */
export type PrivacyText = { path: string; locale: Locale; text: string };

const claimsFile =
  "node_modules/@byarcadia-app/website/skills/byarcadia-app-website-sync/references/privacy-claims.md";

/** A failure names this many pages of a sentence; a footer's stands on every page. */
const maxPaths = 5;

/** The language whose phrases `locale` is held to, such as `de` for `de-AT`; `undefined` without any. */
export const phrasesOf = (locale: Locale): Language | undefined =>
  LANGUAGES.find((language) => language === locale.split("-")[0]);

type FoundPromise = { paths: string[]; holds: string };

/** Each sentence of `texts` that is a privacy promise, with its paths and a wording that holds. */
const promisesIn = (texts: readonly PrivacyText[]): Map<string, FoundPromise> => {
  const promises = new Map<string, FoundPromise>();
  for (const { path, locale, text } of texts) {
    const language = phrasesOf(locale);
    for (const { sentence, holds } of language ? privacyPromises(text, language) : []) {
      const promise = promises.get(sentence) ?? { paths: [], holds };
      promises.set(sentence, promise);
      if (!promise.paths.includes(path)) {
        promise.paths.push(path);
      }
    }
  }
  return promises;
};

/** One problem per sentence of `texts` that is a privacy promise and no exception covers. */
export const privacyProblems = (
  texts: readonly PrivacyText[],
  exceptions: readonly PrivacyException[],
): string[] => {
  const excused = new Set(exceptions.map(({ sentence }) => sentence));
  return [...promisesIn(texts)]
    .filter(([sentence]) => !excused.has(sentence))
    .map(([sentence, { paths, holds }]) => {
      const more = paths.length > maxPaths ? ` and ${paths.length - maxPaths} more` : "";
      return [
        `${paths.slice(0, maxPaths).join(", ")}${more}`,
        `  says: ${sentence}`,
        `  holds: ${holds}`,
        `  rule: ${claimsFile}`,
      ].join("\n");
    });
};

/** One problem per exception that gives no reason, or whose sentence no text holds as a promise. */
export const exceptionProblems = (
  texts: readonly PrivacyText[],
  exceptions: readonly PrivacyException[],
): string[] => {
  const promises = promisesIn(texts);
  return exceptions.flatMap(({ sentence, reason }) => [
    ...(reason.trim() === "" ? [`gives no reason: ${sentence}`] : []),
    ...(promises.has(sentence) ? [] : [`covers nothing, remove it: ${sentence}`]),
  ]);
};

/**
 * What fails the suite for a Locale nothing checks: a site names it in `privacyUnchecked` once a
 * person holds its claims to the rule. `undefined` for a checked Locale and a named one.
 */
export const uncheckedProblem = (
  locale: Locale,
  unchecked: readonly Locale[],
): string | undefined =>
  phrasesOf(locale) !== undefined || unchecked.includes(locale)
    ? undefined
    : [
        `The privacy claims in ${locale} are UNCHECKED: the suite has no phrases for ${locale}, so a false promise passes.`,
        `  Have a person read every sentence in ${locale} by the rule, then name the Locale:`,
        `  registerSiteTests({ …, privacyUnchecked: ["${locale}"] })`,
        `  rule: ${claimsFile}`,
      ].join("\n");

/** One problem per Locale of `unchecked` that the site lacks, or that the suite does check. */
export const staleUncheckedProblems = (
  locales: readonly Locale[],
  unchecked: readonly Locale[],
): string[] =>
  unchecked.flatMap((locale) => {
    if (!locales.includes(locale)) {
      return [`is no Locale of the site, remove it: ${locale}`];
    }
    return phrasesOf(locale) === undefined ? [] : [`is checked by the suite, remove it: ${locale}`];
  });

/**
 * Every page, then what an agent reads beside them: `llms.txt`, and the description and queries of the
 * agent skill, whose instructions are `llms.txt`. A page's twin says what the page says.
 */
export const builtTexts = ({ config, site: { files, read } }: SuiteContext): PrivacyText[] => {
  const locales = Object.keys(config.locales);
  const { name, description, queries } = config.agentSkill;
  return [
    ...files()
      .filter((file) => file.endsWith(".html"))
      .map((file) => {
        const path = `/${file.replace(/(^|\/)index\.html$/, "$1")}`;
        return { path, locale: splitPathname(path, locales).locale, text: pageTexts(read(file)) };
      }),
    {
      path: "/llms.txt",
      locale: defaultLocale,
      text: textsOfMarkdown(read("llms.txt"))
        .map(({ text }) => text)
        .join("\n"),
    },
    {
      path: `/${skillPath(name)}`,
      locale: defaultLocale,
      text: [description, ...queries].join("\n"),
    },
  ];
};

export const registerPrivacyTests = ({
  config,
  site,
  exceptions,
  unchecked,
}: SuiteContext & {
  exceptions: readonly PrivacyException[];
  unchecked: readonly Locale[];
}): void => {
  describe("privacy claims", () => {
    const locales = Object.keys(config.locales);
    for (const locale of locales) {
      const problem = uncheckedProblem(locale, unchecked);
      if (phrasesOf(locale) !== undefined) {
        it(`promises in ${locale} only what the app itself does`, () => {
          const own = builtTexts({ config, site }).filter((text) => text.locale === locale);
          expect(own).not.toEqual([]);
          expect(privacyProblems(own, exceptions).join("\n\n")).toBe("");
        });
      } else if (problem === undefined) {
        it.skip(`UNCHECKED: no phrases for ${locale}, a person holds its privacy claims`);
      } else {
        it(`UNCHECKED: no phrases for ${locale}`, () => {
          expect.fail(problem);
        });
      }
    }

    it("names as unchecked only Locales of the site that the suite has no phrases for", () => {
      expect(staleUncheckedProblems(locales, unchecked).join("\n")).toBe("");
    });

    it("gives every exception a reason and a sentence it covers", () => {
      expect(exceptionProblems(builtTexts({ config, site }), exceptions).join("\n")).toBe("");
    });
  });
};
