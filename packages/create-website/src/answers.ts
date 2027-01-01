import { basename, resolve } from "node:path";

import { localeOf } from "./locales.ts";

// The answers `pnpm create @byarcadia-app/website` asks for: the facts of the Site config only the
// developer holds, and the names the deploy and the References need. Each one is parsed where it
// enters, from a flag or a prompt, so the site the Scaffold writes never holds a malformed value.
// The length limits keep every line the template fills within the formatter's width.

/** The parsed answers. */
export type Answers = {
  directory: string;
  appName: string;
  domain: string;
  appStoreId: string;
  providerToken: string;
  locales: string[];
  contact: string;
  street: string;
  locality: string;
  maker: string;
  makerUrl: string;
  appRepository: string;
  project: string;
  category: string;
};

/** A parse that holds the value, or the reason the input is refused. */
export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

/** One question: its flag, its prompt, its default from the answers before it, and its parse. */
export type Question<K extends keyof Answers> = {
  key: K;
  flag: string;
  prompt: string;
  fallback?: (answers: Partial<Answers>) => string | undefined;
  /** The answer the default draws from, when it draws from one. */
  from?: keyof Answers;
  parse: (input: string) => Parsed<Answers[K]>;
};

const ok = <T>(value: T): Parsed<T> => ({ ok: true, value });
const refuse = <T>(error: string): Parsed<T> => ({ ok: false, error });

const matching =
  (pattern: RegExp, error: string, max: number) =>
  (input: string): Parsed<string> => {
    const value = input.trim();
    return value.length <= max && pattern.test(value) ? ok(value) : refuse(error);
  };

/** Lowercase words of ASCII letters and digits joined by hyphens, from any text. */
export const slugOf = (text: string): string =>
  text
    .normalize("NFKD")
    .replaceAll(/\p{M}/gu, "")
    .toLowerCase()
    // A letter with a stroke has no decomposition to strip.
    .replaceAll("ł", "l")
    .replaceAll("ø", "o")
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-+|-+$/g, "");

/** `make` of the app name's slug, or no default when the name has no ASCII letter or digit. */
const fromSlug =
  (make: (slug: string) => string) =>
  ({ appName }: Partial<Answers>): string | undefined => {
    const slug = appName === undefined ? "" : slugOf(appName);
    return slug === "" ? undefined : make(slug);
  };

// The address rule of the Site config's schema, zod's `email`, so the first build accepts it.
const email = /^(?:[\w'+-]+\.)*[\w'+-]*[\w+-]@(?:[A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;

// Markdown and TypeScript both hold an address part as written, so it carries no sign of either.
const addressPart = /^[\p{L}\p{N}][\p{L}\p{N} .,/'’-]*$/u;

const parseDomain = (input: string): Parsed<string> => {
  const value = input
    .trim()
    .toLowerCase()
    .replace(/^https:\/\//, "")
    .replace(/\/$/, "");
  const host = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;
  return value.length <= 60 && host.test(value)
    ? ok(value)
    : refuse("Expected a host name such as example.byarcadia.app, at most 60 characters");
};

const parseHttpsUrl = (input: string): Parsed<string> => {
  const value = input.trim();
  const url = URL.parse(value);
  return url?.protocol === "https:" && value.length <= 80 && !/["\s\\]/.test(value)
    ? ok(value)
    : refuse("Expected an https URL such as https://github.com/<you>, at most 80 characters");
};

export const parseLocales = (input: string): Parsed<string[]> => {
  const codes = [
    ...new Set(
      input
        .split(/[\s,]+/)
        .map((code) => code.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
  const unknown = codes.filter((code) => localeOf(code) === undefined);
  if (unknown.length > 0) {
    return refuse(`Expected language codes such as de or pl, not ${unknown.join(", ")}`);
  }
  if (!codes.includes("en")) {
    return refuse("Expected en among the Locales: it lives at the root");
  }
  return ok(codes);
};

/** The questions, in the order they are asked. */
export const questions: { [K in keyof Answers]: Question<K> }[keyof Answers][] = [
  {
    key: "appName",
    flag: "app-name",
    prompt: "The app's name, as the App Store shows it",
    parse: (input) => {
      const value = input.trim();
      // The App Store allows 30 characters; quotes and Markdown signs would break the files it
      // fills, and a name such as `1. Foo` would start a Markdown list.
      if (/^\p{N}+\.\s/u.test(value)) {
        return refuse("Expected a name that does not start as a numbered list, such as 1. Foo");
      }
      return value.length <= 30 && /^[\p{L}\p{N}][\p{L}\p{N} '’&.,:!+-]*$/u.test(value)
        ? ok(value)
        : refuse("Expected at most 30 letters, digits, spaces or ' ’ & . , : ! + -");
    },
  },
  {
    key: "directory",
    flag: "directory",
    prompt: "The folder to write the site to",
    fallback: fromSlug((slug) => `${slug}-website`),
    from: "appName",
    parse: matching(
      /^[\w./-]+$/,
      "Expected a path of letters, digits, dots, dashes or slashes",
      200,
    ),
  },
  {
    key: "domain",
    flag: "domain",
    prompt: "The site's domain",
    fallback: fromSlug((slug) => `${slug}.byarcadia.app`),
    from: "appName",
    parse: parseDomain,
  },
  {
    key: "appStoreId",
    flag: "app-store-id",
    prompt: "The App Store ID, the digits of the app's App Store URL",
    parse: matching(/^\d+$/, "Expected digits only", 15),
  },
  {
    key: "providerToken",
    flag: "provider-token",
    prompt: "The App Analytics provider token of this app, from App Store Connect",
    parse: matching(/^\d+$/, "Expected digits only", 15),
  },
  {
    key: "locales",
    flag: "locales",
    prompt: "The app's Locales, comma-separated, en among them",
    fallback: () => "en",
    parse: parseLocales,
  },
  {
    key: "contact",
    flag: "contact",
    prompt: "The one contact address the site gives",
    fallback: () => "contact@byarcadia.app",
    parse: matching(email, "Expected an email address such as contact@byarcadia.app", 80),
  },
  {
    key: "street",
    flag: "street",
    prompt: "The street or village and number of the maker's postal address, which the site shows",
    parse: matching(addressPart, "Expected at most 60 letters, digits, spaces or . , / ' ’ -", 60),
  },
  {
    key: "locality",
    flag: "locality",
    prompt: "The postal code and town of that address",
    parse: matching(addressPart, "Expected at most 60 letters, digits, spaces or . , / ' ’ -", 60),
  },
  {
    key: "maker",
    flag: "maker",
    prompt: "The maker: the name the App Store sells the app under",
    parse: matching(/^\p{L}[\p{L} '’.-]*$/u, "Expected at most 40 letters, spaces or ' ’ . -", 40),
  },
  {
    key: "makerUrl",
    flag: "maker-url",
    prompt: "A profile page of the maker, such as their GitHub",
    parse: parseHttpsUrl,
  },
  {
    key: "appRepository",
    flag: "app-repository",
    prompt: "The app's GitHub repository, as owner/name",
    fallback: fromSlug((slug) => `byarcadia-app/${slug}-app`),
    from: "appName",
    // The name is the References' folder too; GitHub refuses one of dots only, and so does this.
    parse: matching(
      /^[\w-]+\/(?!\.+$)[\w.-]+$/,
      "Expected owner/name, such as byarcadia-app/my-app",
      80,
    ),
  },
  {
    key: "project",
    flag: "project",
    prompt: "The Cloudflare Pages project",
    fallback: ({ directory }) =>
      directory === undefined
        ? undefined
        : slugOf(basename(resolve(directory)))
            .slice(0, 58)
            .replace(/-+$/, "") || "website",
    from: "directory",
    parse: matching(
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/,
      "Expected lowercase letters, digits and dashes, at most 58",
      58,
    ),
  },
  {
    key: "category",
    flag: "category",
    prompt: "The app's schema.org category, from its App Store category",
    fallback: () => "UtilitiesApplication",
    parse: matching(
      /^[A-Z][A-Za-z]*Application$/,
      "Expected a schema.org type such as WeatherApplication",
      40,
    ),
  },
];
