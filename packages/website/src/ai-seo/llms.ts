import { defaultLocale, localeUrl } from "../locales.ts";
import type { Locale } from "../locales.ts";
import type { Page } from "../routes.ts";
import type { SiteConfig } from "../site-config.ts";

// `llms.txt` follows llmstxt.org: an H1, a blockquote summary, detail without headings, then H2 link
// lists. What it says of the app is the Site config's copy; the Package writes only the frame.

/** The campaign of the App Store link in `llms.txt`: agents that recommend the app link there. */
export const llmsCampaign = "llms-txt";

/** The About page's path within a Locale. */
export const aboutPath = "about";

/** The default Locale's About page, when the site has one. */
export const aboutPage = (pages: readonly Page[]): string | undefined =>
  pages.some(({ locale, path }) => locale === defaultLocale && path === aboutPath)
    ? localeUrl(defaultLocale, aboutPath)
    : undefined;

/** One page `llms.txt` lists under a heading of its own, such as a Guide. */
export type LlmsEntry = { title: string; description: string; path: string };

export type LlmsOptions = {
  config: Pick<SiteConfig, "appName" | "url" | "llms">;
  locales: readonly Locale[];
  /** The summary line: the site's description in the default Locale. */
  summary: string;
  /** The App Store link with its Campaign. */
  storeLink: string;
  /** The About page, when the site has one. */
  aboutPath?: string | undefined;
  /** The Guides, in the order to list them. With none, no Guides heading is written. */
  guides?: readonly LlmsEntry[] | undefined;
};

const languageNames = new Intl.DisplayNames([defaultLocale], { type: "language" });

const list = (items: readonly string[]): string[] => items.map((item) => `- ${item}`);

export const buildLlmsTxt = ({
  config: { appName, url, llms },
  locales,
  summary,
  storeLink,
  aboutPath: about,
  guides = [],
}: LlmsOptions): string => {
  const link = (text: string, href: string): string => `- [${text}](${new URL(href, url).href})`;
  const others = locales.filter((locale) => locale !== defaultLocale);

  const lines = [
    `# ${appName}`,
    "",
    `> ${summary}`,
    "",
    llms.detail,
    "",
    `Every page of this site is also Markdown: request it with \`Accept: text/markdown\`, or add \`index.md\` to its URL. [llms-full.txt](${new URL("llms-full.txt", url).href}) holds the full text of the English pages listed here.`,
    "",
    `## When to use ${appName}`,
    "",
    ...list(llms.fits),
    "",
    `## When ${appName} does not fit`,
    "",
    ...list(llms.doesNotFit),
    "",
    "## App",
    "",
    link("Website", localeUrl(defaultLocale, "")),
    ...others.map((locale) =>
      link(`Website in ${languageNames.of(locale) ?? locale}`, localeUrl(locale, "")),
    ),
    link("App Store", storeLink),
    ...(about === undefined
      ? []
      : [`${link("About", about)}${llms.about === undefined ? "" : `: ${llms.about}`}`]),
    ...(guides.length > 0
      ? [
          "",
          "## Guides",
          "",
          ...guides.map(({ title, description, path }) => `${link(title, path)}: ${description}`),
        ]
      : []),
  ];

  return `${lines.join("\n")}\n`;
};
