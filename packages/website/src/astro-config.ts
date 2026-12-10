import { existsSync } from "node:fs";
import { isAbsolute, relative } from "node:path";
import { fileURLToPath } from "node:url";

import type { AstroConfig } from "astro";

import type { SiteConfig } from "./site-config.ts";

// What the integration reads of the site's Astro config, apart from the hooks that read it.

/** The settings of the Astro config the integration owns or depends on. */
export type OwnedSettings = Pick<AstroConfig, "base" | "i18n" | "site" | "trailingSlash"> & {
  build: Pick<AstroConfig["build"], "format">;
};

/** The error a site meets when its `astro.config.ts` sets what the integration owns. */
const ownedOption = (option: string, why: string): Error =>
  new Error(`Remove \`${option}\` from astro.config: @byarcadia-app/website ${why}.`);

/** Refuses an Astro config that sets what the integration owns, naming the setting. */
export const checkAstroConfig = (astro: OwnedSettings, config: SiteConfig): void => {
  // `updateConfig` concatenates arrays: a site's own `i18n` would end up as ["en","de","en","de"].
  if (astro.i18n !== undefined) {
    throw ownedOption("i18n", "derives it from the Site config's `locales`");
  }
  if (astro.site !== undefined && new URL(astro.site).origin !== config.url) {
    throw ownedOption("site", "sets it to the Site config's `url`");
  }
  if (astro.base !== "/") {
    throw ownedOption("base", "serves the site at the root of its `url`");
  }
  if (astro.trailingSlash === "never") {
    throw ownedOption("trailingSlash", 'serves every page with a trailing slash, as "always"');
  }
  if (astro.build.format !== "directory") {
    throw ownedOption("build.format", "writes each page to its folder's index.html");
  }
};

/**
 * The absolute path of the site's layout, which the injected pages render in: `layout` is relative to
 * the site's root. A layout that does not exist fails the build.
 */
export const resolveLayout = (root: URL, layout: string): string => {
  const path = isAbsolute(layout) ? layout : fileURLToPath(new URL(layout, root));
  if (!existsSync(path)) {
    throw new Error(
      `@byarcadia-app/website: the layout ${relative(fileURLToPath(root), path)} does not exist.`,
    );
  }
  return path;
};

/** The static pages among the resolved routes, by pathname; a 404 answers for any URL and is none. */
export const pagePathnames = (
  routes: ReadonlyArray<{ type: string; pathname?: string | undefined }>,
): string[] =>
  routes.flatMap(({ type, pathname }) =>
    type === "page" && pathname !== undefined && !/(^|\/)404\/?$/.test(pathname) ? [pathname] : [],
  );
