// The modules the integration's Vite plugin serves. A Consumer Site gets the same declarations through
// `injectTypes`. An ambient module may not import a relative path, so each names its types by import().
/* oxlint-disable typescript/consistent-type-imports */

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
