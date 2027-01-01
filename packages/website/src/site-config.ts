import { z } from "astro/zod";

import { aiSeoConfigSchema } from "./ai-seo/site-config.ts";
import { appStoreDictionarySchema } from "./app-store.ts";
import { guidesDictionarySchema } from "./guides/dictionary.ts";
import { footerDictionarySchema, legalDictionarySchema } from "./legal.ts";
import { defaultLocale } from "./locales.ts";

// The Site config: the facts one Consumer Site gives the Package. The integration parses it at its
// boundary, so a missing or malformed field fails the build with the field's path.

const hexColor = z.string().regex(/^#[0-9a-f]{6}$/i, "Expected a colour such as #1f2a44");
const digits = z.string().regex(/^\d+$/, "Expected digits only");
const text = z.string().trim().min(1);

/** The strings the Package itself shows, per Locale. A site's own dictionary holds them beside its own. */
const dictionarySchema = z.object({
  site: z.object({
    title: z.object({
      // A search result shows about 60 characters of a title and cuts the rest.
      default: text.max(60),
      template: text.refine((value) => value.includes("%s"), {
        error: "Expected a template with %s where the page's title goes",
      }),
    }),
    // A search result shows about 155 characters of a description.
    description: text.max(160),
    /** The alt text of the Locale's Open Graph image. */
    imageAlt: text,
  }),
  languageSwitcher: z.object({ label: text }),
  notFound: z.object({ title: text, text, back: text }),
  appStore: appStoreDictionarySchema,
  footer: footerDictionarySchema,
  legal: legalDictionarySchema,
  guides: guidesDictionarySchema,
});

const localeSchema = z.object({
  /** The language by its own name, such as `Deutsch`: the language switcher shows it. */
  name: text,
  /** The Locale in Open Graph's language_TERRITORY form, such as `de_DE`. */
  openGraphLocale: z.string().regex(/^[a-z]{2,3}_[A-Z]{2}$/, "Expected a form such as de_DE"),
  dictionary: dictionarySchema,
});

const localeCode = z.string().regex(/^[a-z]{2,3}$/, "Expected a language code such as de");

const siteUrl = z
  .url({
    protocol: /^https$/,
    error: "Expected an https URL such as https://example.byarcadia.app",
  })
  .refine((value) => new URL(value).pathname === "/" && !value.includes("?"), {
    error: "Expected the site's origin, with no path or query",
  })
  .transform((value) => new URL(value).origin);

export const siteConfigSchema = z.object({
  /** The app's name, in one place: a rename is one edit. */
  appName: text,
  /** The site's origin, such as `https://example.byarcadia.app`. */
  url: siteUrl,
  /** The app's App Store ID, the digits of its App Store URL. */
  appStoreId: digits,
  /** The provider token of App Analytics, which every Campaign link carries. */
  providerToken: digits,
  /** The one address the site gives for questions. */
  contact: z.email(),
  /**
   * Where the maker is established, which the About page shows in every Locale: the law asks the
   * provider of a site for it. The country is not a field, as each Locale writes it in its language.
   */
  postalAddress: z.object({
    /** The street, or the village without one, and the number. */
    street: text,
    /** The postal code and the town. */
    locality: text,
  }),
  /** The tax number (NIP) of a registered business, which the About page shows too. */
  taxId: z
    .string()
    .regex(/^\d{10}$/, "Expected the 10 digits of the NIP")
    .optional(),
  /** The browser's `theme-color` in each colour scheme. */
  themeColors: z.object({ light: hexColor, dark: hexColor }),
  /** The content of Google Search Console's HTML tag. Without it, no tag is written. */
  searchConsoleVerification: text.optional(),
  /** The content of Bing Webmaster Tools' `msvalidate.01` tag. Without it, no tag is written. */
  bingVerification: text.optional(),
  /** The site's Locales, the app's own, in the order the language switcher lists them. */
  locales: z
    .record(localeCode, localeSchema)
    .refine((locales) => defaultLocale in locales, {
      error: `Expected the default Locale, ${defaultLocale}, which lives at the root`,
    })
    .superRefine((locales, context) => {
      // A translation of a Legal page says that the English version is binding.
      for (const [code, { dictionary }] of Object.entries(locales)) {
        if (code !== defaultLocale && dictionary.legal.bindingNotice === undefined) {
          context.addIssue({
            code: "custom",
            path: [code, "dictionary", "legal", "bindingNotice"],
            message:
              "Expected the notice that the English version is binding: this Locale's Legal pages are translations",
          });
        }
      }
    }),
  ...aiSeoConfigSchema,
});

/** The Site config as a site writes it. */
export type SiteConfigInput = z.input<typeof siteConfigSchema>;

/** The Site config as the Package reads it, once parsed. */
export type SiteConfig = z.output<typeof siteConfigSchema>;

/** The strings of one Locale that the Package shows. */
export type Dictionary = SiteConfig["locales"][string]["dictionary"];

/** Types a site's `site.config.ts`; the integration parses it. */
export const defineSiteConfig = (config: SiteConfigInput): SiteConfigInput => config;

/** The parsed Site config, or an error that names every field that is missing or malformed. */
export const parseSiteConfig = (input: SiteConfigInput): SiteConfig => {
  const result = siteConfigSchema.safeParse(input);
  if (!result.success) {
    throw new Error(`The Site config is invalid:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
};
