import { defaultLocale } from "../locales.ts";
import type { Locale } from "../locales.ts";
import type { Twin } from "./markdown-twin.ts";

// `llms-full.txt`: the title and summary of `llms.txt`, then the Markdown twin of every page of the
// default Locale it links to, in its order.

const inOtherLocale = (pathname: string, locales: readonly Locale[]): boolean =>
  locales.some((locale) => locale !== defaultLocale && pathname.startsWith(`/${locale}/`));

export const buildLlmsFull = ({
  llmsTxt,
  site,
  locales,
  twins,
}: {
  llmsTxt: string;
  site: string;
  locales: readonly Locale[];
  /** The twins of the built pages, by their URL's pathname. */
  twins: ReadonlyMap<string, Twin>;
}): string => {
  const { origin } = new URL(site);
  const pathnames = Array.from(llmsTxt.matchAll(/\]\(([^)\s]+)\)/g), ([, link = ""]) =>
    URL.canParse(link) ? [new URL(link)] : [],
  )
    .flat()
    .filter((url) => url.origin === origin && !inOtherLocale(url.pathname, locales))
    .map((url) => url.pathname);
  const pages = [...new Set(pathnames)].flatMap((pathname) => {
    const twin = twins.get(pathname);
    return twin ? [`Source: ${twin.url ?? new URL(pathname, site).href}\n\n${twin.body}`] : [];
  });
  const intro = llmsTxt.split("\n\n").slice(0, 2).join("\n\n");

  return `${[intro, ...pages].join("\n\n---\n\n")}\n`;
};

/** What an agent that followed a dead link reads under the 404's text: the two lists of every page. */
export const notFoundLinks = (site: string): string =>
  [
    `- [llms.txt](${new URL("llms.txt", site).href})`,
    `- [Sitemap](${new URL("sitemap-index.xml", site).href})`,
  ].join("\n");
