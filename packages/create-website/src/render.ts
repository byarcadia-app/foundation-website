import type { Locale } from "./locales.ts";

// The files and blocks that depend on the number of Locales or on a value's length, written as the
// site's formatter writes them, so a created site passes its format check before its first edit.

const WIDTH = 100;

// A language code that is a reserved word in JavaScript cannot name its dictionary's export.
const RESERVED = new Set(["do", "if", "in", "for", "let", "new", "try", "var"]);

/** The name of the export that holds the dictionary of `code`. */
export const dictionaryName = (code: string): string =>
  RESERVED.has(code) ? `${code}Dictionary` : code;

/** The imports of the site config, one per Locale, in the formatter's order. */
export const localeImports = (locales: readonly Locale[]): string =>
  [...locales]
    .toSorted((left, right) => left.code.localeCompare(right.code))
    .map(({ code }) => `import { ${dictionaryName(code)} } from "./i18n/${code}.ts";`)
    .join("\n");

/** The entries of the Site config's `locales`, each on one line when it fits. */
export const localeEntries = (locales: readonly Locale[], indent: string): string =>
  locales
    .map(({ code, name, openGraphLocale }) => {
      const fields = [
        `name: ${JSON.stringify(name)}`,
        `openGraphLocale: ${JSON.stringify(openGraphLocale)}`,
        `dictionary: ${dictionaryName(code)}`,
      ];
      const line = `${indent}${code}: { ${fields.join(", ")} },`;
      return line.length <= WIDTH
        ? line
        : [
            `${indent}${code}: {`,
            ...fields.map((field) => `${indent}  ${field},`),
            `${indent}},`,
          ].join("\n");
    })
    .join("\n");

/** `src/i18n/index.ts`: every dictionary, and the lookup a page uses. */
export const dictionaryIndex = (locales: readonly Locale[]): string => {
  const imports = [
    ...locales.map(({ code }) => ({
      path: `./${code}.ts`,
      line: `import { ${dictionaryName(code)} } from "./${code}.ts";`,
    })),
    { path: "./dictionary.ts", line: 'import type { SiteDictionary } from "./dictionary.ts";' },
  ].toSorted((left, right) => left.path.localeCompare(right.path));
  const entries = locales.map(({ code }) =>
    code === dictionaryName(code) ? code : `${code}: ${dictionaryName(code)}`,
  );
  const declaration = "const dictionaries: Partial<Record<string, SiteDictionary>> = {";
  const oneLine = `${declaration} ${entries.join(", ")} };`;
  const object =
    oneLine.length <= WIDTH
      ? oneLine
      : [declaration, ...entries.map((entry) => `  ${entry},`), "};"].join("\n");
  return `${imports.map(({ line }) => line).join("\n")}

// Every Locale's dictionary, by its code.
${object}

/** The dictionary of \`locale\`, from \`Astro.currentLocale\`; the default Locale's for any other. */
export const dictionaryOf = (locale: string | undefined): SiteDictionary =>
  dictionaries[locale ?? "en"] ?? en;
`;
};

/** `src/i18n/<code>.ts` of a Locale other than `en`: the English copy, with the binding notice. */
export const localeDictionary = ({
  code,
  name,
}: Locale): string => `import type { SiteDictionary } from "./dictionary.ts";
import { en } from "./en.ts";

// ${name}: the English copy until the developer approves the English. Then write every string here
// natively from its meaning, with the app's own words for its screens.
export const ${dictionaryName(code)}: SiteDictionary = {
  ...en,
  legal: {
    ...en.legal,
    bindingNotice: {
      text: "This is a translation. The {{link}} is binding.",
      link: "English version",
    },
  },
};
`;

/** `src/pages/<code>/index.astro`: the Landing of a Locale other than `en`. */
export const localeLanding = `---
import Landing from "../../components/landing.astro";
---

<Landing />
`;

/** The References' router table: one row per Reference, each column padded to its widest cell. */
export const referencesTable = (rows: readonly (readonly [string, string])[]): string => {
  const all = [["dir", "reach for it when"], ...rows];
  const widths = [0, 1].map((column) =>
    // Every cell is ASCII: a folder name and the fixed line of its use.
    Math.max(3, ...all.map((row) => (row[column] ?? "").length)),
  );
  const line = (cells: readonly string[]): string =>
    `| ${cells.map((cell, column) => cell.padEnd(widths[column] ?? 0)).join(" | ")} |`;
  const [header = [], ...body] = all;
  return [line(header), line(widths.map((width) => "-".repeat(width))), ...body.map(line)].join(
    "\n",
  );
};
