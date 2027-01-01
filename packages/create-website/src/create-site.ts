import { randomBytes } from "node:crypto";
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, extname, join, resolve } from "node:path";

import { slugOf, type Answers } from "./answers.ts";
import { localeOf, type Locale } from "./locales.ts";
import {
  dictionaryIndex,
  localeDictionary,
  localeEntries,
  localeImports,
  localeLanding,
  referencesTable,
} from "./render.ts";

// Writes a Consumer Site from the template: copies it, restores the dotfiles a tarball cannot carry,
// fills every placeholder from the answers, and writes the files each Locale needs.

/** The files a tarball drops or renames, kept in the template under another name. */
const DOTFILES: Readonly<Record<string, string>> = { _gitignore: ".gitignore" };

/** The files the placeholders are filled in; the rest is copied as it is. */
const TEXT = new Set([".astro", ".css", ".json", ".md", ".mts", ".svg", ".ts", ".yaml", ""]);

/** What the References' table says the app's clone is for. */
export const REFERENCE_WHEN =
  "describing an app feature or screen, reusing the app's copy, translations, Locales or terms, taking the site's look from the app's tokens and design boards, or checking a site claim against the app's code";

/** A placeholder of the template: its name in capitals between two pairs of percent signs. */
const PLACEHOLDER = /%%[A-Z_]+%%/g;

/** Every file under `dir`, as paths relative to it. */
const filesOf = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1));

const pad = (value: number): string => String(value).padStart(2, "0");

/** The local day, as the Legal pages' `updated` writes it. */
const today = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

/** The value of each placeholder of the template. */
export const placeholdersOf = (
  answers: Answers,
  locales: readonly Locale[],
  options: { indexNowKey: string; today: string },
): Record<string, string> => {
  const [, appDir = ""] = answers.appRepository.split("/");
  const packageName = slugOf(basename(resolve(answers.directory))) || "website";
  const values = {
    APP_NAME: answers.appName,
    APP_SLUG: slugOf(answers.appName) || packageName,
    DOMAIN: answers.domain,
    APP_STORE_ID: answers.appStoreId,
    PROVIDER_TOKEN: answers.providerToken,
    CONTACT: answers.contact,
    STREET: answers.street,
    LOCALITY: answers.locality,
    MAKER_NAME: answers.maker,
    MAKER_URL: answers.makerUrl,
    CATEGORY: answers.category,
    INDEXNOW_KEY: options.indexNowKey,
    PROJECT: answers.project,
    APP_REPOSITORY: answers.appRepository,
    APP_DIR: appDir,
    REFERENCE_WHEN,
    REFERENCES_TABLE: referencesTable([[`\`${appDir}\``, REFERENCE_WHEN]]),
    TODAY: options.today,
    PACKAGE_NAME: packageName,
  };
  return {
    // A block of code stands in the template as a comment line, so the template stays valid
    // TypeScript; the block replaces the whole line, its indent included.
    "// %%LOCALE_IMPORTS%%": localeImports(locales),
    "    // %%LOCALES%%": localeEntries(locales, "    "),
    ...Object.fromEntries(Object.entries(values).map(([name, value]) => [`%%${name}%%`, value])),
  };
};

/** `text` with every placeholder filled; a placeholder with no value is an error in the template. */
export const fill = (
  text: string,
  values: Readonly<Record<string, string>>,
  file: string,
): string => {
  let filled = text;
  for (const [placeholder, value] of Object.entries(values)) {
    filled = filled.replaceAll(placeholder, () => value);
  }
  const left = filled.match(PLACEHOLDER);
  if (left !== null) {
    throw new Error(`${file} holds a placeholder with no value: ${left.join(", ")}`);
  }
  return filled;
};

/** Writes the site of `answers` from `templateDir`. The target must be missing or empty. */
export const createSite = (
  templateDir: string,
  answers: Answers,
  options: { indexNowKey?: string; today?: string } = {},
): { target: string; locales: Locale[] } => {
  const target = resolve(answers.directory);
  if (existsSync(target) && readdirSync(target).length > 0) {
    throw new Error(`${target} is not empty: give the site a new folder`);
  }
  const locales = answers.locales.map((code) => {
    const locale = localeOf(code);
    if (locale === undefined) {
      throw new Error(`No language the runtime knows has the code ${code}`);
    }
    return locale;
  });
  const values = placeholdersOf(answers, locales, {
    indexNowKey: options.indexNowKey ?? randomBytes(16).toString("hex"),
    today: options.today ?? today(),
  });

  try {
    writeSite(templateDir, target, { locales, values });
  } catch (error) {
    // The folder was empty or absent, so all it holds is this run's: a rerun finds it empty again.
    for (const entry of existsSync(target) ? readdirSync(target) : []) {
      rmSync(join(target, entry), { recursive: true, force: true });
    }
    throw error;
  }
  return { target, locales };
};

/** Copies the template to `target` and fills it, writing each Locale's own files. */
const writeSite = (
  templateDir: string,
  target: string,
  { locales, values }: { locales: Locale[]; values: Readonly<Record<string, string>> },
): void => {
  cpSync(templateDir, target, { recursive: true });
  for (const [kept, restored] of Object.entries(DOTFILES)) {
    renameSync(join(target, kept), join(target, restored));
  }

  const write = (path: string, text: string): void => {
    mkdirSync(dirname(join(target, path)), { recursive: true });
    writeFileSync(join(target, path), text);
  };
  const others = locales.filter(({ code }) => code !== "en");
  for (const locale of others) {
    write(`src/i18n/${locale.code}.ts`, localeDictionary(locale));
    write(`src/pages/${locale.code}/index.astro`, localeLanding);
    write(`src/about/${locale.code}.md`, readFileSync(join(target, "src/about/en.md"), "utf8"));
    for (const page of ["privacy", "terms"]) {
      const english = readFileSync(join(target, `src/legal/en/${page}.md`), "utf8");
      write(`src/legal/${locale.code}/${page}.md`, english);
    }
    copyFileSync(join(target, "public/og/en.png"), join(target, `public/og/${locale.code}.png`));
  }
  write("src/i18n/index.ts", dictionaryIndex(locales));

  for (const file of filesOf(target)) {
    if (TEXT.has(extname(file))) {
      const path = join(target, file);
      writeFileSync(path, fill(readFileSync(path, "utf8"), values, file));
    }
  }
  symlinkSync("AGENTS.md", join(target, "CLAUDE.md"));
  symlinkSync("AGENTS.md", join(target, "references/CLAUDE.md"));
};
