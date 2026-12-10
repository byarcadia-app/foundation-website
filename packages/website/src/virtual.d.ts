// The modules the integration's Vite plugin serves. A Consumer Site gets the same declarations through
// `injectTypes`. An ambient module may not import a relative path, so each names its types by import().
/* oxlint-disable typescript/consistent-type-imports */
/// <reference types="astro/client" />

declare module "virtual:@byarcadia-app/website/config" {
  /** The parsed Site config. */
  export const config: import("./site-config.ts").SiteConfig;
  /** Every static page of the site, each in its Locale. */
  export const pages: readonly import("./routes.ts").Page[];
}

declare module "virtual:@byarcadia-app/website/layout" {
  /** The site's layout, or the Package's bare one. */
  const Layout: typeof import("./components/layout.astro").default;
  export default Layout;
}

declare module "virtual:@byarcadia-app/website/guide-page" {
  /** The site's `guidePage`, or the Package's article of a Guide page. */
  const GuidePage: typeof import("./components/guide-page.astro").default;
  export default GuidePage;
}

declare module "virtual:@byarcadia-app/website/guides-index" {
  /** The site's `guidesIndex`, or the Package's content of the Guides index. */
  const GuidesIndex: typeof import("./components/guides-index.astro").default;
  export default GuidesIndex;
}

declare module "virtual:@byarcadia-app/website/legal-page" {
  /** The site's `legalPage`, or the Package's article of a Legal page. */
  const LegalPage: typeof import("./components/legal-page.astro").default;
  export default LegalPage;
}

declare module "virtual:@byarcadia-app/website/about-page" {
  /** The site's `aboutPage`, or the Package's article of the About page. */
  const AboutPage: typeof import("./components/about-page.astro").default;
  export default AboutPage;
}
