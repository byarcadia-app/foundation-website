import { aboutPath, legalKinds } from "./legal.ts";
import { localeUrl } from "./locales.ts";
import type { Locale } from "./locales.ts";

/** A page the integration injects: its route pattern and the component in `components/` that renders it. */
export type InjectedPage = { pattern: string; component: "legal-route" | "about-route" };

/** The Legal pages and the About page of every Locale, such as `/privacy` and `/de/about`. */
export const legalRoutes = (locales: readonly Locale[]): InjectedPage[] =>
  locales
    .flatMap((locale) => [
      ...legalKinds.map((kind) => ({ locale, path: kind, component: "legal-route" as const })),
      { locale, path: aboutPath, component: "about-route" as const },
    ])
    .map(({ locale, path, component }) => ({
      // Astro's route patterns carry no trailing slash.
      pattern: localeUrl(locale, path).slice(0, -1),
      component,
    }));
