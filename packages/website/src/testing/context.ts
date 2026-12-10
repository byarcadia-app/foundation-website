import type { SiteConfig } from "../site-config.ts";
import type { BuiltSite } from "./built-site.ts";

/** What a group of built-site checks reads: the site's parsed Site config and its build. */
export type SuiteContext = { config: SiteConfig; site: BuiltSite };
