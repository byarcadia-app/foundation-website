import type { LegalKind } from "./legal.ts";
import type { Locale } from "./locales.ts";

// The visible part of a Legal page and the About page, which a site may render with its own components
// through `website({ legalPage, aboutPage })`. The Package's routes keep the layout, the head, the date
// check and the binding notice's text, and hand each component these props.

/**
 * The notice that opens a translated Legal page, split around its link: `before`, then `link` as the
 * words of a link to `href`, then `after`.
 */
export type BindingNotice = {
  /** The notice's text before the link, such as `This is a translation. The `. */
  before: string;
  /** The words of the link, such as `English version`. */
  link: string;
  /** The absolute URL of the English page, which is binding. */
  href: string;
  /** The notice's text after the link, such as ` is binding.`. */
  after: string;
};

/**
 * The props of the component that renders a Legal page's article: the site's `legalPage`, or the
 * Package's `legal-page.astro`. It renders the Markdown, which its default slot holds.
 */
export type LegalPageProps = {
  /** Which Legal page it is: `privacy` or `terms`. */
  kind: LegalKind;
  /** The page's Locale. */
  locale: Locale;
  /** The Markdown's `title`: the page's `<h1>`. */
  title: string;
  /** The ISO date of the last change, such as `2026-12-02`: the `datetime` of the date's `<time>`. */
  updated: string;
  /** `updated` as the Locale writes it, such as `December 2, 2026`: the text of that `<time>`. */
  updatedLabel: string;
  /** The binding notice, on a translation only: the component shows it before the Markdown. */
  notice?: BindingNotice | undefined;
};

/**
 * The props of the component that renders the About page's article: the site's `aboutPage`, or the
 * Package's `about-page.astro`. It renders the Markdown, which its default slot holds.
 */
export type AboutPageProps = {
  /** The page's Locale. */
  locale: Locale;
  /** The Markdown's `title`: the page's `<h1>`. */
  title: string;
};
