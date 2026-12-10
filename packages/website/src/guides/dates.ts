import type { Locale } from "../locales.ts";

// A Guide's front matter writes a calendar day, `2026-12-02`, which YAML reads as midnight UTC. Every
// helper reads it in UTC, so the build's time zone never moves the day.

/** `2026-12-02`: the calendar day in UTC. */
export const toIsoDate = (date: Date): string => date.toISOString().slice(0, 10);

/** The day as a reader of `locale` writes it, such as `2. Dezember 2026`. */
export const formatGuideDate = (date: Date, locale: Locale): string =>
  new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(date);
