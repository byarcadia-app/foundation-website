import { website } from "./integration.ts";

export { website };
export type { WebsiteOptions } from "./integration.ts";
export { defineSiteConfig, parseSiteConfig } from "./site-config.ts";
export type { Dictionary, SiteConfig, SiteConfigInput } from "./site-config.ts";
export { defaultLocale, localeUrl } from "./locales.ts";
export type { Locale } from "./locales.ts";
export type { Alternate, Page } from "./routes.ts";
export type { PageMeta } from "./head.ts";
export { serializeJsonLd } from "./ai-seo/structured-data.ts";
export type { FaqItem, JsonLdGraph, JsonLdNode, JsonLdValue } from "./ai-seo/structured-data.ts";
export { guideSchema, guidesLoader } from "./guides/schema.ts";
export type { GuideData } from "./guides/schema.ts";
export type { Guide } from "./guides/collection.ts";
export type { GuidePageProps, GuidesIndexProps } from "./guides/components.ts";
export { formatGuideDate, toIsoDate } from "./guides/dates.ts";
export type { LegalKind } from "./legal.ts";
export type { AboutPageProps, BindingNotice, LegalPageProps } from "./legal-components.ts";

export default website;
