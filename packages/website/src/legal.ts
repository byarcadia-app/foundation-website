import { z } from "astro/zod";

import { defaultLocale, localeUrl } from "./locales.ts";
import type { Locale } from "./locales.ts";

// The Legal pages and the About page: each is a Markdown file per Locale that the site writes, and the
// integration injects the page. These are the parts that need no build: the front matter, the date, the
// binding-English notice and the strings the footer links show.

/** The About page's path within a Locale. */
export const aboutPath = "about";

/** The Legal pages: a Markdown file per Locale at `src/legal/<locale>/<kind>.md`. */
export const legalKinds = ["privacy", "terms"] as const;

export type LegalKind = (typeof legalKinds)[number];

export const isLegalKind = (value: string): value is LegalKind =>
  legalKinds.some((kind) => kind === value);

const bindingLinkToken = "{{link}}";

const text = z.string().trim().min(1);

/** What a Locale's Legal pages show: the date's label, and for a translation the binding notice. */
export const legalDictionarySchema = z.object({
  lastUpdated: text,
  /**
   * The notice that the English version is binding, such as `This is a translation. The {{link}} is
   * binding.`: `{{link}}` becomes a link to the English page, worded as `link`. Every Locale but the
   * default one needs it.
   */
  bindingNotice: z
    .object({
      text: text.refine((value) => value.includes(bindingLinkToken), {
        message: `Expected the notice to place ${bindingLinkToken} where the link to the English version goes`,
      }),
      link: text,
    })
    .optional(),
});

/** The strings of the footer links that every page carries. */
export const footerDictionarySchema = z.object({
  /** The accessible name of the footer's list of links. */
  label: text,
  about: text,
  privacy: text,
  terms: text,
  contact: text,
});

const dayOf = (timestamp: string): string => timestamp.slice(0, 10);

/**
 * An ISO date. YAML reads an unquoted `2026-12-02` as midnight UTC, which Astro hands over as a
 * timestamp, so that form is the same date.
 */
const isoDate = z.union([
  z.iso.date(),
  z.iso
    .datetime()
    .regex(/T00:00:00(?:\.0+)?Z$/)
    .transform(dayOf),
  z.date().transform((date) => dayOf(date.toISOString())),
]);

/** The front matter of a Legal page. A missing field fails the build with the file's name. */
export const legalFrontmatterSchema = z.object({
  title: text,
  description: text,
  /** The ISO date of the last change, such as `2026-12-02`, quoted or not. */
  updated: isoDate,
});

/** The front matter of the About page. */
export const aboutFrontmatterSchema = z.object({
  title: text,
  description: text,
});

/** The front matter a schema parsed, or an error that names the file and each field at fault. */
export const frontmatterOf = <Value>(file: string, parsed: z.ZodSafeParseResult<Value>): Value => {
  if (!parsed.success) {
    throw new Error(`${file}: ${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
};

/** An ISO date as the reader's Locale writes it, in UTC so the day never moves with the build's zone. */
export const updatedLabel = (locale: Locale, iso: string): string =>
  new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso));

/** Fails when the Locales of one Legal page give different last-updated dates. */
export const checkSameUpdated = (
  kind: LegalKind,
  documents: ReadonlyArray<{ file: string; updated: string }>,
): void => {
  if (new Set(documents.map(({ updated }) => updated)).size > 1) {
    const dates = documents.map(({ file, updated }) => `${file}: ${updated}`).join(", ");
    throw new Error(`The ${kind} page needs one last-updated date in every Locale. ${dates}`);
  }
};

/** The binding notice around its link: the text before `{{link}}` and the text after it. */
export const splitBindingNotice = (notice: string): [before: string, after: string] => {
  const [before = "", ...rest] = notice.split(bindingLinkToken);
  return [before, rest.join(bindingLinkToken)];
};

/** The English version of a Legal page, which a translation names as binding. */
export const englishVersionUrl = (site: string, kind: LegalKind): string =>
  new URL(localeUrl(defaultLocale, kind), site).href;
