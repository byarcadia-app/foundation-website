import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, describe, expect, it } from "vitest";

import type { Answers } from "../src/answers.ts";
import { createSite, fill, REFERENCE_WHEN } from "../src/create-site.ts";

const template = fileURLToPath(new URL("../template", import.meta.url));
const oxfmt = fileURLToPath(new URL("../../../node_modules/.bin/oxfmt", import.meta.url));
const work = mkdtempSync(join(tmpdir(), "create-website-test-"));

afterAll(() => {
  rmSync(work, { recursive: true, force: true });
});

const answers = (directory: string, overrides: Partial<Answers> = {}): Answers => ({
  directory: join(work, directory),
  appName: "Daylight Arc",
  domain: "daylight.byarcadia.app",
  appStoreId: "6740000000",
  providerToken: "118342",
  locales: ["en", "de", "pl"],
  contact: "contact@byarcadia.app",
  street: "ul. Przykładowa 1",
  locality: "00-001 Przykładowo",
  maker: "Dominik Woźniak",
  makerUrl: "https://github.com/dominikwozniak",
  appRepository: "byarcadia-app/daylight-arc-app",
  project: "daylight-arc-website",
  category: "WeatherApplication",
  ...overrides,
});

const options = { indexNowKey: "0123456789abcdef0123456789abcdef", today: "2026-12-10" };

describe("a site from the template", () => {
  const { target } = createSite(template, answers("daylight-arc-website"), options);
  const read = (path: string): string => readFileSync(join(target, path), "utf8");
  const routedTo = (skill: string): string[] =>
    read("AGENTS.md")
      .split("\n")
      .filter((line) => line.startsWith("|") && line.includes(`\`${skill}\``))
      .map((line) => line.split("|")[1]?.trim() ?? "");

  it("restores the dotfiles a tarball cannot carry", () => {
    expect(read(".gitignore")).toContain("node_modules/");
    expect(existsSync(join(target, "_gitignore"))).toBe(false);
  });

  it("links CLAUDE.md to AGENTS.md at the root and in references/", () => {
    expect(readlinkSync(join(target, "CLAUDE.md"))).toBe("AGENTS.md");
    expect(readlinkSync(join(target, "references/CLAUDE.md"))).toBe("AGENTS.md");
  });

  it("writes the Site config from the answers", () => {
    const config = read("src/site.config.ts");
    expect(config).toContain('appName: "Daylight Arc",');
    expect(config).toContain('url: "https://daylight.byarcadia.app",');
    expect(config).toContain('appStoreId: "6740000000",');
    expect(config).toContain('providerToken: "118342",');
    expect(config).toContain('name: "Dominik Woźniak",');
    expect(config).toContain('sameAs: ["https://github.com/dominikwozniak"],');
    expect(config).toContain('applicationCategory: "WeatherApplication",');
    expect(config).toContain('name: "daylight-arc",');
    expect(config).toContain('indexNowKey: "0123456789abcdef0123456789abcdef",');
    expect(config).toContain(
      [
        'import { de } from "./i18n/de.ts";',
        'import { en } from "./i18n/en.ts";',
        'import { pl } from "./i18n/pl.ts";',
      ].join("\n"),
    );
    expect(config).toContain(
      [
        '    en: { name: "English", openGraphLocale: "en_US", dictionary: en },',
        '    de: { name: "Deutsch", openGraphLocale: "de_DE", dictionary: de },',
        '    pl: { name: "Polski", openGraphLocale: "pl_PL", dictionary: pl },',
      ].join("\n"),
    );
  });

  it("writes the postal address into the Site config and every About page", () => {
    expect(read("src/site.config.ts")).toContain('street: "ul. Przykładowa 1",');
    expect(read("src/site.config.ts")).toContain('locality: "00-001 Przykładowo",');
    for (const code of ["en", "de", "pl"]) {
      expect(read(`src/about/${code}.md`)).toContain("ul. Przykładowa 1, 00-001 Przykładowo");
    }
  });

  it("gives every Locale its dictionary, Landing, Legal and About Markdown and Open Graph image", () => {
    for (const code of ["de", "pl"]) {
      expect(read(`src/i18n/${code}.ts`)).toContain(`export const ${code}: SiteDictionary = {`);
      expect(read(`src/i18n/${code}.ts`)).toContain("bindingNotice: {");
      expect(read(`src/pages/${code}/index.astro`)).toContain("<Landing />");
      expect(read(`src/about/${code}.md`)).toBe(read("src/about/en.md"));
      expect(read(`src/legal/${code}/privacy.md`)).toBe(read("src/legal/en/privacy.md"));
      expect(read(`src/legal/${code}/terms.md`)).toBe(read("src/legal/en/terms.md"));
      expect(existsSync(join(target, `public/og/${code}.png`))).toBe(true);
    }
    expect(read("src/i18n/index.ts")).toContain("= { en, de, pl };");
    expect(read("src/legal/en/privacy.md")).toContain('updated: "2026-12-10"');
  });

  it("points the References at the app, and its router at the same clone", () => {
    expect(JSON.parse(read(".ai/references.json"))).toMatchObject({
      references: [
        {
          dir: "daylight-arc-app",
          repository: "https://github.com/byarcadia-app/daylight-arc-app",
          when: REFERENCE_WHEN,
        },
      ],
    });
    expect(read("references/AGENTS.md")).toContain(`| \`daylight-arc-app\` | ${REFERENCE_WHEN} |`);
  });

  it("routes words to the copy skill and the look to the design skill", () => {
    expect(routedTo("byarcadia-app-website-copy")).toEqual([
      "words: write or review the texts of the Landing, the About page or the FAQ",
    ]);
    expect(routedTo("byarcadia-app-website-design")).toEqual([
      "the look: a page, a section, colour, type, motion; before the `impeccable` skill",
    ]);
  });

  it("deploys to the Pages project, and its README points at the infrastructure playbook", () => {
    expect(read(".github/workflows/deploy.yaml")).toContain(
      "--project-name=daylight-arc-website --branch=main",
    );
    expect(read("README.md")).toContain(
      ".agents/skills/byarcadia-app-website-new/references/playbook.md",
    );
    expect(read("README.md")).toContain(
      "https://github.com/byarcadia-app/foundation-website/blob/main/packages/website/skills/byarcadia-app-website-new/references/playbook.md",
    );
  });

  it("names the package after its folder and leaves no placeholder", () => {
    expect(JSON.parse(read("package.json"))).toMatchObject({ name: "daylight-arc-website" });
    const texts = readdirSync(target, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.endsWith(".png"))
      .map((entry) => join(entry.parentPath, entry.name));
    expect(texts.length).toBeGreaterThan(30);
    expect(texts.filter((path) => /%%[A-Z_]+%%/.test(readFileSync(path, "utf8")))).toEqual([]);
  });

  it("refuses a folder that holds anything", () => {
    const full = join(work, "full");
    mkdirSync(full);
    writeFileSync(join(full, "notes.md"), "mine");
    expect(() => createSite(template, answers("full"), options)).toThrow("is not empty");
  });

  it("leaves the folder empty when writing the site fails, so a rerun can use it", () => {
    // A template without `_gitignore` fails once the copy is written.
    const broken = join(work, "broken-template");
    mkdirSync(broken);
    writeFileSync(join(broken, "AGENTS.md"), "# Site\n");
    expect(() => createSite(broken, answers("half"), options)).toThrow();
    expect(readdirSync(join(work, "half"))).toEqual([]);
  });
});

/** Writes a site and runs its own format check on it, which throws on a file it would change. */
const formatted = (directory: string, overrides: Partial<Answers>): void => {
  const { target } = createSite(template, answers(directory, overrides), options);
  execFileSync(oxfmt, ["--check", "--disable-nested-config", "."], { cwd: target, stdio: "pipe" });
};

describe("the format of a created site", () => {
  it("passes the site's format check with the shortest answers", () => {
    expect(() =>
      formatted("short", {
        appName: "A",
        maker: "Bo",
        street: "A 1",
        locality: "B",
        domain: "a.io",
        appRepository: "o/a",
        locales: ["en"],
      }),
    ).not.toThrow();
  });

  it("passes the site's format check with the longest answers and many Locales", () => {
    expect(() =>
      formatted("long", {
        appName: "W".repeat(30),
        maker: "M".repeat(40),
        street: "S".repeat(60),
        locality: "L".repeat(60),
        makerUrl: `https://example.com/${"p".repeat(60)}`,
        contact: `${"c".repeat(60)}@byarcadia.app`,
        domain: `${"d".repeat(48)}.byarcadia.app`,
        appRepository: `byarcadia-app/${"r".repeat(60)}`,
        locales: [
          "en",
          "de",
          "pl",
          "fr",
          "es",
          "it",
          "pt",
          "nl",
          "sv",
          "nb",
          "da",
          "fi",
          "id",
          "ja",
        ],
      }),
    ).not.toThrow();
  });
});

describe("filling a placeholder", () => {
  it("fails on a placeholder the answers do not fill", () => {
    expect(() => fill("name: %%UNKNOWN%%", { "%%APP_NAME%%": "x" }, "a.ts")).toThrow(
      "a.ts holds a placeholder with no value: %%UNKNOWN%%",
    );
  });

  it("inserts a value as it is, a dollar sign included", () => {
    expect(fill("%%APP_NAME%%", { "%%APP_NAME%%": "$& App" }, "a.ts")).toBe("$& App");
  });
});
