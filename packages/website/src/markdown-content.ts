/// <reference types="astro/client" />
import type { MarkdownInstance } from "astro";
import type { z } from "astro/zod";

import {
  aboutFrontmatterSchema,
  checkSameUpdated,
  legalFrontmatterSchema,
  frontmatterOf,
} from "./legal.ts";
import type { LegalKind } from "./legal.ts";
import type { Locale } from "./locales.ts";

// The site's Markdown, which Vite reads from the site's own `src/`: a Legal page is
// `src/legal/<locale>/<kind>.md`, the About page `src/about/<locale>.md`.

type Content = MarkdownInstance<z.output<typeof aboutFrontmatterSchema>>["Content"];

/** A Markdown file as the build imports it: the front matter stays unchecked until it is parsed. */
type MarkdownFile = { Content: Content; frontmatter: unknown };

const legalFiles = import.meta.glob<MarkdownFile>("/src/legal/*/*.md", { eager: true });
const aboutFiles = import.meta.glob<MarkdownFile>("/src/about/*.md", { eager: true });

export type LegalDocument = z.output<typeof legalFrontmatterSchema> & { Content: Content };

export type AboutDocument = z.output<typeof aboutFrontmatterSchema> & { Content: Content };

const legalFile = (locale: Locale, kind: LegalKind): string => `/src/legal/${locale}/${kind}.md`;

const markdownFile = (files: Record<string, MarkdownFile>, file: string): MarkdownFile => {
  const document = files[file];
  if (document === undefined) {
    throw new Error(`${file} does not exist: write it, or the page has no text in this Locale`);
  }
  return document;
};

/**
 * The Legal page `kind` in `locale`. Throws when the file is missing, its front matter is incomplete,
 * or the Locales of that page do not share one last-updated date.
 */
export const getLegalDocument = (
  locale: Locale,
  kind: LegalKind,
  locales: readonly Locale[],
): LegalDocument => {
  const read = (other: Locale) => {
    const file = legalFile(other, kind);
    const document = markdownFile(legalFiles, file);
    return {
      file,
      Content: document.Content,
      ...frontmatterOf(file, legalFrontmatterSchema.safeParse(document.frontmatter)),
    };
  };
  const documents = locales.map(read);
  checkSameUpdated(kind, documents);
  const own = documents.find(({ file }) => file === legalFile(locale, kind));
  if (own === undefined) {
    throw new Error(`The Site config has no Locale ${locale}`);
  }
  return own;
};

/** The About page in `locale`. Throws when the file is missing or its front matter is incomplete. */
export const getAboutDocument = (locale: Locale): AboutDocument => {
  const file = `/src/about/${locale}.md`;
  const document = markdownFile(aboutFiles, file);
  return {
    Content: document.Content,
    ...frontmatterOf(file, aboutFrontmatterSchema.safeParse(document.frontmatter)),
  };
};
