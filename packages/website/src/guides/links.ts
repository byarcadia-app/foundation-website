import { localeUrl, splitPathname } from "../locales.ts";
import type { Locale } from "../locales.ts";
import type { Page } from "../routes.ts";
import { guidesFolder } from "./paths.ts";

// The links between Guides: `related` in the front matter and the links in the text. A link that names
// no Guide fails the build, so it never ships.

/** What the checks read of one Guide. */
export type LinkedGuide = {
  locale: Locale;
  slug: string;
  related: readonly string[];
  /** The Markdown of the Guide. */
  body: string;
};

/**
 * The slugs `guide` lists as related, checked against the slugs of its Locale. A slug that names no Guide
 * there, or the Guide itself, throws. Duplicates collapse; the order stays.
 */
export const resolveRelated = (
  guide: string,
  related: readonly string[],
  available: readonly string[],
): string[] => {
  const unknown = related.filter((slug) => slug === guide || !available.includes(slug));
  if (unknown.length > 0) {
    throw new Error(
      `The Guide "${guide}" lists related Guides that are not other Guides of its Locale: ${unknown.join(", ")}`,
    );
  }
  return [...new Set(related)];
};

/**
 * The site paths under a Guides index that a Guide's Markdown links, front matter left out: inline
 * links `[text](/guides/a/)` or `[text](/de/guides/a/#part)` and reference definitions
 * `[text]: /guides/a/`. Each comes without its query or fragment, with a trailing slash.
 */
export const guideLinks = (markdown: string): string[] => {
  const body = markdown.replace(/^---\r?\n[\s\S]*?\r?\n---/, "");
  const inline = /\]\(\s*<?(\/(?:[a-z]{2,3}\/)?guides(?:\/[^\s)>#?]*)?)(?=[\s)>#?]|$)/g;
  const reference =
    /^ {0,3}\[[^\]]+\]:\s*<?(\/(?:[a-z]{2,3}\/)?guides(?:\/[^\s>#?]*)?)(?=[\s>#?]|$)/gm;
  return [...body.matchAll(inline), ...body.matchAll(reference)].map(([, path = ""]) =>
    path.endsWith("/") ? path : `${path}/`,
  );
};

/**
 * Checks every Guide's links against the pages that exist: its `related` slugs against the other
 * Guides of its Locale, and each link of its text to a Guides path against `pages`. Throws one error
 * that names every broken link and its file.
 */
export const checkGuideLinks = (
  guides: readonly LinkedGuide[],
  pages: readonly Page[],
  locales: readonly Locale[],
): void => {
  const existing = new Set(pages.map(({ locale, path }) => localeUrl(locale, path)));
  const problems = guides.flatMap(({ locale, slug, related, body }) => {
    const file = `${guidesFolder}/${locale}/${slug}.md`;
    const available = guides.filter((other) => other.locale === locale).map((other) => other.slug);
    const relatedProblems: string[] = [];
    try {
      resolveRelated(slug, related, available);
    } catch (error) {
      relatedProblems.push(`${file}: ${error instanceof Error ? error.message : String(error)}`);
    }
    const linkProblems = guideLinks(body)
      .filter((path) => {
        const target = splitPathname(path, locales);
        return !existing.has(localeUrl(target.locale, target.path));
      })
      .map((path) => `${file}: the link ${path} names no Guide or Guides index that exists`);
    return [...relatedProblems, ...linkProblems];
  });
  if (problems.length > 0) {
    throw new Error(`Broken Guide links:\n${problems.map((line) => `  ${line}`).join("\n")}`);
  }
};
