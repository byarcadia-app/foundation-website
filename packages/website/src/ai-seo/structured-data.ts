import { appStoreUrl } from "../campaigns.ts";
import { aboutPath } from "../legal.ts";
import { defaultLocale, localeUrl } from "../locales.ts";
import type { Locale } from "../locales.ts";
import type { SiteConfig } from "../site-config.ts";

// The JSON-LD of the site: one `@graph` per page, with stable `@id`s so another page's graph (an
// Article, an AboutPage) points at the same nodes. The Landing's graph holds the WebSite, the
// MobileApplication, the author, the publisher and, when the Landing has questions, the FAQPage.

export type JsonLdValue = string | number | boolean | null | JsonLdValue[] | JsonLdNode;

export type JsonLdNode = { [key: string]: JsonLdValue };

export type JsonLdGraph = { "@context": "https://schema.org"; "@graph": JsonLdNode[] };

/** One question of the FAQ and its answer, as the page shows them. */
export type FaqItem = { question: string; answer: string };

/** The facts every graph reads from the Site config. */
export type GraphConfig = Pick<
  SiteConfig,
  "appName" | "url" | "appStoreId" | "applicationCategory" | "appSameAs" | "maker"
>;

export type GraphOptions = {
  config: GraphConfig;
  locale: Locale;
  /** The one-line description of the app in the Locale. */
  description: string;
};

/** The `@id`s of the nodes every page shares. The maker is one person and studio in every Locale. */
export const graphIds = (site: string, locale: Locale) => {
  const homeUrl = new URL(localeUrl(locale, ""), site).href;
  const makerUrl = new URL(localeUrl(defaultLocale, ""), site).href;
  return {
    homeUrl,
    website: `${homeUrl}#website`,
    app: `${homeUrl}#app`,
    author: `${makerUrl}#author`,
    publisher: `${makerUrl}#publisher`,
  };
};

type Ids = ReturnType<typeof graphIds>;

const appNode = (ids: Ids, { config, description }: GraphOptions): JsonLdNode => ({
  "@type": "MobileApplication",
  "@id": ids.app,
  name: config.appName,
  description,
  url: ids.homeUrl,
  applicationCategory: config.applicationCategory,
  operatingSystem: "iOS",
  installUrl: appStoreUrl(config.appStoreId),
  // The App Store page is the app's one identity every site has; its own profiles follow.
  sameAs: [appStoreUrl(config.appStoreId), ...(config.appSameAs ?? [])],
  author: { "@id": ids.author },
  publisher: { "@id": ids.publisher },
});

const authorNode = (ids: Ids, { config }: GraphOptions): JsonLdNode => {
  const { name, jobTitle, sameAs } = config.maker.author;
  return {
    "@type": "Person",
    "@id": ids.author,
    name,
    jobTitle,
    // Every site has an About page: the default Locale's tells who makes the app.
    url: new URL(localeUrl(defaultLocale, aboutPath), config.url).href,
    sameAs,
  };
};

const publisherNode = (ids: Ids, { config }: GraphOptions): JsonLdNode => {
  const { name, url, logo, sameAs } = config.maker.publisher;
  return {
    "@type": "Organization",
    "@id": ids.publisher,
    name,
    url,
    logo,
    sameAs,
    founder: { "@id": ids.author },
  };
};

/** The app and its maker: every page's graph carries them, so each `@id` it points to resolves in it. */
export const appAndMaker = (options: GraphOptions): JsonLdNode[] => {
  const ids = graphIds(options.config.url, options.locale);
  return [appNode(ids, options), authorNode(ids, options), publisherNode(ids, options)];
};

const faqPageNode = (ids: Ids, locale: Locale, faq: readonly FaqItem[]): JsonLdNode => ({
  "@type": "FAQPage",
  "@id": `${ids.homeUrl}#faq`,
  url: ids.homeUrl,
  inLanguage: locale,
  isPartOf: { "@id": ids.website },
  about: { "@id": ids.app },
  mainEntity: faq.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
});

/** The graph of the Landing in `options.locale`, with its FAQ as a FAQPage when it has questions. */
export const landingGraph = (
  options: GraphOptions & { faq?: readonly FaqItem[] | undefined },
): JsonLdGraph => {
  const ids = graphIds(options.config.url, options.locale);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": ids.website,
        url: ids.homeUrl,
        name: options.config.appName,
        description: options.description,
        inLanguage: options.locale,
        publisher: { "@id": ids.publisher },
      },
      ...appAndMaker(options),
      ...(options.faq?.length ? [faqPageNode(ids, options.locale, options.faq)] : []),
    ],
  };
};

/**
 * The graph of the About page in `options.locale`: an AboutPage about the app whose main entity is its
 * author, then the app and its maker.
 */
export const aboutGraph = (options: GraphOptions & { title: string }): JsonLdGraph => {
  const ids = graphIds(options.config.url, options.locale);
  const url = new URL(localeUrl(options.locale, aboutPath), options.config.url).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${url}#about`,
        url,
        name: options.title,
        inLanguage: options.locale,
        about: { "@id": ids.app },
        mainEntity: { "@id": ids.author },
      },
      ...appAndMaker(options),
    ],
  };
};

const unsafe: Record<string, string> = {
  "<": "\\u003c",
  ">": "\\u003e",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
};

/**
 * JSON for the inside of a `<script type="application/ld+json">`. It escapes what could end the script
 * element (`</script>`, `<!--`) and the two line separators JavaScript reads as line breaks. The result
 * is still valid JSON with the same value.
 */
export const serializeJsonLd = (data: JsonLdValue): string =>
  JSON.stringify(data).replaceAll(/[<>&\u2028\u2029]/g, (char) => unsafe[char] ?? char);
