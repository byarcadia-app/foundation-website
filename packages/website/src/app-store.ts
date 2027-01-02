import { z } from "astro/zod";

import { appStoreUrl, withCampaign } from "./campaigns.ts";
import { aboutPath, isLegalKind } from "./legal.ts";
import { splitPathname } from "./locales.ts";
import type { Locale } from "./locales.ts";
import type { SiteConfig } from "./site-config.ts";

// The App Store CTA and the Campaign links. A campaign is named `site-<page type>-<placement>-<locale>`,
// such as `site-legal-header-de`, so App Store Connect counts each link of each page on its own.

const text = z.string().trim().min(1);

/** What a Locale's App Store CTA shows. */
export const appStoreDictionarySchema = z.object({
  /** The badge's alt text, in the words Apple's badge carries, such as `Download on the App Store`. */
  action: text,
  /** The label of the text link to the App Store, such as `Get the app`. */
  getApp: text,
  /** What the visitor learns before the tap, such as `One purchase, no subscription`. */
  purchase: text.optional(),
  /** The price as the App Store writes it in this Locale, such as `4,99 €`. Without it, none is named. */
  price: text.optional(),
});

/** The kind of page a link sits on. */
export type PageType = "landing" | "guides" | "about" | "legal" | "other";

/** Where a link to the App Store sits on its page: the header's "Get the app", the hero, or the close. */
export type Placement = "header" | "hero" | "close";

/** The kind of page at `pathname`, in any Locale: `/de/privacy/` → `legal`. */
export const pageTypeOf = (pathname: string, locales: readonly Locale[]): PageType => {
  const [section = ""] = splitPathname(pathname, locales).path.split("/");
  if (section === "") {
    return "landing";
  }
  if (section === "guides") {
    return "guides";
  }
  if (section === aboutPath) {
    return "about";
  }
  return isLegalKind(section) ? "legal" : "other";
};

/** The campaign of a link: `site-<page type>-<placement>-<locale>`. */
export const campaignName = (pageType: PageType, placement: Placement, locale: Locale): string =>
  `site-${pageType}-${placement}-${locale}`;

/** The app's App Store link for a placement on the page at `pathname`, as a Campaign link. */
export const appStoreLink = ({
  config,
  locales,
  locale,
  pathname,
  placement,
}: {
  config: Pick<SiteConfig, "appStoreId" | "providerToken">;
  locales: readonly Locale[];
  locale: Locale;
  pathname: string;
  placement: Placement;
}): string =>
  withCampaign(
    appStoreUrl(config.appStoreId),
    config.providerToken,
    campaignName(pageTypeOf(pathname, locales), placement, locale),
  );

/** An SVG's `viewBox`, in either quotes: its width and height follow its origin. */
const viewBox = /\sviewBox=["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/;

/**
 * The width of a badge `height` pixels tall, from its SVG's `viewBox`: Apple's artwork differs in
 * width by language, and a badge is never stretched. `undefined` without a `viewBox`.
 */
export const badgeWidth = (svg: string, height: number): number | undefined => {
  const [, width, boxHeight] = viewBox.exec(svg) ?? [];
  return width === undefined ? undefined : Math.round((height * Number(width)) / Number(boxHeight));
};

/** The line under the badge: the price, then what the purchase is. Empty when the Locale names neither. */
export const purchaseLine = ({
  price,
  purchase,
}: {
  price?: string | undefined;
  purchase?: string | undefined;
}): string => [price, purchase].filter(Boolean).join(" · ");
