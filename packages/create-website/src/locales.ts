// What the Site config holds for each Locale beyond its code, read from the runtime's locale data, so
// a site in any of its app's languages gets them without a table to keep.

/** One Locale of the Site config. */
export type Locale = {
  /** The language code, such as `de`. */
  code: string;
  /** The language by its own name, such as `Deutsch`. */
  name: string;
  /** The Locale in Open Graph's language_TERRITORY form, such as `de_DE`. */
  openGraphLocale: string;
};

/** The Locale of `code`, or undefined for a code that names no language the runtime knows. */
export const localeOf = (code: string): Locale | undefined => {
  if (!/^[a-z]{2,3}$/.test(code)) {
    return undefined;
  }
  const name = new Intl.DisplayNames([code], { type: "language", fallback: "none" }).of(code);
  const region = new Intl.Locale(code).maximize().region;
  if (name === undefined || name === code || region === undefined || !/^[A-Z]{2}$/.test(region)) {
    return undefined;
  }
  return {
    code,
    name: `${name.charAt(0).toLocaleUpperCase(code)}${name.slice(1)}`,
    openGraphLocale: `${code}_${region}`,
  };
};

/** The Locales whose App Store badges ship with `@byarcadia-app/website`. */
export const badgeLocales: readonly string[] = ["en", "de", "es", "fr", "nl", "pl"];

/** The Locales whose privacy claims the suite of `@byarcadia-app/website` checks. */
export const privacyLocales: readonly string[] = ["en", "de", "pl"];
