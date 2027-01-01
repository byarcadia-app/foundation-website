import { createHash } from "node:crypto";

import { z } from "astro/zod";
import { describe, expect, it } from "vitest";

import { ardPaths, skillPath, skillsIndexPath } from "../ai-seo/agent-discovery.ts";
import { indexNowBodyOfBuild, indexNowKeyFile } from "../ai-seo/indexnow.ts";
import { notFoundTwinFile } from "../ai-seo/integration.ts";
import { llmsCampaign } from "../ai-seo/llms.ts";
import { onRequest } from "../ai-seo/middleware.ts";
import { isNoindexPage, noindexListPath, pageUrlPath } from "../ai-seo/noindex.ts";
import { appStoreUrl, withCampaign } from "../campaigns.ts";
import { aboutPath } from "../legal.ts";
import { defaultLocale, localeUrl, splitPathname } from "../locales.ts";
import type { Locale } from "../locales.ts";
import type { SiteConfig } from "../site-config.ts";
import { decodeHtml, links, sitemapUrls, title } from "./built-site.ts";
import type { BuiltSite } from "./built-site.ts";

// The AI-SEO part of the built-site suite: what an assistant, an agent and a search engine read
// beyond the pages: `llms.txt`, the Markdown twins and the Function that serves them, the
// agent-discovery files, the JSON-LD and the IndexNow key.

const graphSchema = z.object({
  "@context": z.literal("https://schema.org"),
  "@graph": z.array(z.record(z.string(), z.unknown())),
});

/** Each JSON-LD script of a page, its JSON as the first group. */
export const jsonLdPattern = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;

/** Every JSON-LD graph of `html`, parsed. */
export const jsonLd = (html: string): Array<z.infer<typeof graphSchema>> =>
  [...html.matchAll(jsonLdPattern)].map(([, json = ""]) => graphSchema.parse(JSON.parse(json)));

const browserAccept =
  "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8";

const landingFile = (locale: Locale): string => `${localeUrl(locale, "").slice(1)}index.html`;

/** Where Cloudflare Pages serves the 404 of `locale`, beside its twin. */
const notFoundFile = (locale: Locale): string => notFoundTwinFile(locale).replace(/md$/, "html");

export const registerAiSeoTests = ({
  config,
  site,
  siteDir,
}: {
  config: SiteConfig;
  site: BuiltSite;
  siteDir: () => string;
}): void => {
  const { exists, read, files } = site;
  const locales = Object.keys(config.locales);
  const absolute = (path: string): string => new URL(path, config.url).href;
  const indexedPages = (): Array<{ url: string; pathname: string; file: string }> =>
    sitemapUrls(read("sitemap-0.xml")).map((url) => {
      const { pathname } = new URL(url);
      return { url, pathname, file: `${pathname.slice(1)}index.html` };
    });
  const html = (file: string, status = 200): Response =>
    new Response(read(file), { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
  const graphOf = (locale: Locale) => jsonLd(read(landingFile(locale)))[0]?.["@graph"] ?? [];
  const nodeOf = (locale: Locale, type: string) =>
    graphOf(locale).find((node) => node["@type"] === type);
  const { appName, llms, agentSkill } = config;

  describe("llms.txt", () => {
    it("opens with the app's name, the default Locale's description and the Site config's detail", () => {
      const summary = config.locales[defaultLocale]?.dictionary.site.description;
      expect(read("llms.txt").startsWith(`# ${appName}\n\n> ${summary}\n\n${llms.detail}\n`)).toBe(
        true,
      );
    });

    it("says when the app fits and when it does not, in the Site config's words", () => {
      const text = read("llms.txt");
      const section = (heading: string): string =>
        text.split(`## ${heading}\n\n`)[1]?.split("\n\n")[0] ?? "";
      expect(section(`When to use ${appName}`)).toBe(llms.fits.map((fit) => `- ${fit}`).join("\n"));
      expect(section(`When ${appName} does not fit`)).toBe(
        llms.doesNotFit.map((miss) => `- ${miss}`).join("\n"),
      );
    });

    it("links the Landing of every Locale and the App Store as the Campaign link llms-txt", () => {
      const text = read("llms.txt");
      for (const locale of locales) {
        expect(text, locale).toContain(`](${absolute(localeUrl(locale, ""))})`);
      }
      const store = withCampaign(
        appStoreUrl(config.appStoreId),
        config.providerToken,
        llmsCampaign,
      );
      expect(text).toContain(`- [App Store](${store})`);
    });

    it("links the About page", () => {
      expect(read("llms.txt")).toContain(
        `- [About](${absolute(localeUrl(defaultLocale, aboutPath))}`,
      );
    });
  });

  describe("llms-full.txt", () => {
    it("holds the intro of llms.txt, then the twin of each default-Locale page it links", () => {
      const full = read("llms-full.txt");
      const intro = read("llms.txt").split("\n\n").slice(0, 2).join("\n\n");
      expect(full.startsWith(`${intro}\n\n---\n\n`)).toBe(true);
      expect(full).toContain(`Source: ${absolute("/")}\n\n`);
      for (const locale of locales.filter((other) => other !== defaultLocale)) {
        expect(full).not.toContain(`Source: ${absolute(localeUrl(locale, ""))}`);
      }
    });

    it("is kept out of the index", () => {
      expect(read("_headers")).toContain("/llms-full.txt\n  X-Robots-Tag: noindex");
    });
  });

  describe("Markdown twins", () => {
    it("writes the twin of every page of the sitemap beside it, with its title and URL", () => {
      const pages = indexedPages();
      expect(pages.length).toBeGreaterThan(0);
      for (const { url, file } of pages) {
        const twin = read(file.replace(/html$/, "md"));
        expect(twin, file).toContain(`\nurl: ${url}\n`);
        expect(twin, file).toContain(`title: ${JSON.stringify(title(read(file)))}\n`);
      }
    });

    it("links every page of the sitemap to its twin as rel=alternate", () => {
      for (const { pathname, file } of indexedPages()) {
        expect(links(read(file), "alternate"), file).toContainEqual({
          href: `${pathname}index.md`,
        });
      }
    });

    it.each(locales)("writes the 404 twin of %s where the Function looks for it", (locale) => {
      const twin = read(notFoundTwinFile(locale));
      expect(twin).toContain(`- [llms.txt](${absolute("llms.txt")})`);
      expect(links(read(notFoundFile(locale)), "alternate")).toEqual([]);
    });

    it.each(locales)("keeps the 404 twin of %s out of the index", (locale) => {
      expect(read("_headers")).toContain(`/${notFoundTwinFile(locale)}\n  X-Robots-Tag: noindex`);
    });
  });

  describe("the Pages Function", () => {
    /** What Cloudflare Pages answers for `pathname` from the build: the file, or the nearest 404. */
    const serve = (pathname: string): Response => {
      const file = pathname.endsWith("/") ? `${pathname.slice(1)}index.html` : pathname.slice(1);
      if (exists(file)) {
        return file.endsWith(".html") ? html(file) : new Response(read(file));
      }
      return html(notFoundFile(splitPathname(pathname, locales).locale), 404);
    };
    const request = (pathname: string, accept: string, next?: () => Promise<Response>) =>
      onRequest({
        request: new Request(absolute(pathname), { headers: { Accept: accept } }),
        env: {
          ASSETS: {
            fetch: async ({ pathname: path }) =>
              exists(path.slice(1))
                ? new Response(read(path.slice(1)))
                : new Response(null, { status: 404 }),
          },
        },
        next: next ?? (async () => serve(pathname)),
      });

    it.each(locales)("answers text/markdown with the twin of the Landing in %s", async (locale) => {
      const response = await request(localeUrl(locale, ""), "text/markdown");
      expect(response.status).toBe(200);
      expect(response.headers.get("Content-Type")).toBe("text/markdown; charset=utf-8");
      expect(await response.text()).toBe(read(landingFile(locale).replace(/html$/, "md")));
    });

    it("answers a browser with the page, linking its twin, llms.txt and the ARD manifest", async () => {
      const response = await request("/", browserAccept);
      expect(await response.text()).toBe(read("index.html"));
      expect(response.headers.get("Vary")).toBe("Accept");
      expect(response.headers.get("Link")).toContain('</index.md>; rel="alternate"');
    });

    it("lists every noindex page of the build, and no indexable one", () => {
      const pages = files().filter((file) => /(^|\/)(index|404)\.html$/.test(file));
      const noindex = pages.filter((file) => isNoindexPage(read(file)));
      expect(noindex.length).toBeGreaterThan(0);
      const listed: unknown = JSON.parse(read(noindexListPath.slice(1)));
      expect(listed).toEqual(noindex.map(pageUrlPath).toSorted());
      for (const { pathname } of indexedPages()) {
        expect(listed, pathname).not.toContain(pathname);
      }
    });

    it("leaves the twin link off a noindex page", async () => {
      const listed = z.array(z.string()).parse(JSON.parse(read(noindexListPath.slice(1))));
      expect(listed).toContain(pageUrlPath(notFoundFile(defaultLocale)));
      for (const path of listed) {
        // Whatever the page's file, the Function sees an HTML page that answers 200.
        const response = await request(path, browserAccept, async () => html("index.html"));
        expect(response.headers.get("Link") ?? "", path).not.toContain('rel="alternate"');
      }
    });

    it("keeps the twin link on every indexable page", async () => {
      for (const { pathname } of indexedPages()) {
        const response = await request(pathname, browserAccept);
        expect(response.headers.get("Link") ?? "", pathname).toContain(
          `<${pathname}index.md>; rel="alternate"; type="text/markdown"`,
        );
      }
    });

    it.each(locales)(
      "answers a missing page of %s with its Markdown 404, noindex",
      async (locale) => {
        const response = await request(localeUrl(locale, "no-such-page"), "text/markdown");
        expect(response.status).toBe(404);
        expect(response.headers.get("X-Robots-Tag")).toBe("noindex");
        expect(await response.text()).toBe(read(notFoundTwinFile(locale)));
      },
    );
  });

  describe("agent discovery", () => {
    const skillFile = skillPath(agentSkill.name);

    it("writes the site's skill: its name and description, then llms.txt", () => {
      const skill = read(skillFile);
      expect(skill).toMatch(new RegExp(`^---\\nname: ${agentSkill.name}\\ndescription: `));
      expect(skill).toContain(`description: ${JSON.stringify(agentSkill.description)}\n`);
      expect(skill.endsWith(`---\n\n${read("llms.txt")}`)).toBe(true);
    });

    it("lists the skill in the index with the digest of the exact file", () => {
      const digest = createHash("sha256").update(read(skillFile), "utf8").digest("hex");
      expect(JSON.parse(read(skillsIndexPath))).toMatchObject({
        skills: [{ name: agentSkill.name, url: `/${skillFile}`, digest: `sha256:${digest}` }],
      });
    });

    it("writes the ARD manifest at both paths, pointing at the skill with the Site config's queries", () => {
      const [ard = "", catalog] = ardPaths.map(read);
      expect(catalog).toBe(ard);
      expect(JSON.parse(ard)).toMatchObject({
        host: { displayName: appName, identifier: `did:web:${new URL(config.url).hostname}` },
        entries: [{ url: absolute(skillFile), representativeQueries: agentSkill.queries }],
      });
    });
  });

  describe("structured data", () => {
    it.each(locales)("holds the WebSite, the app and its maker on the Landing in %s", (locale) => {
      const home = absolute(localeUrl(locale, ""));
      const maker = absolute(localeUrl(defaultLocale, ""));
      expect(graphOf(locale).map((node) => [node["@type"], node["@id"]])).toEqual(
        expect.arrayContaining([
          ["WebSite", `${home}#website`],
          ["MobileApplication", `${home}#app`],
          ["Person", `${maker}#author`],
          ["Organization", `${maker}#publisher`],
        ]),
      );
    });

    it.each(locales)("describes the app and its maker from the Site config in %s", (locale) => {
      const { author, publisher } = config.maker;
      expect(nodeOf(locale, "MobileApplication")).toMatchObject({
        name: appName,
        applicationCategory: config.applicationCategory,
        operatingSystem: "iOS",
        installUrl: appStoreUrl(config.appStoreId),
        sameAs: [appStoreUrl(config.appStoreId), ...(config.appSameAs ?? [])],
      });
      expect(nodeOf(locale, "Person")).toMatchObject({ name: author.name, sameAs: author.sameAs });
      expect(nodeOf(locale, "Organization")).toMatchObject({
        name: publisher.name,
        logo: publisher.logo,
        sameAs: publisher.sameAs,
      });
    });

    it.each(locales)("asks no question in the FAQPage of %s the page does not show", (locale) => {
      const page = decodeHtml(read(landingFile(locale)).split("</head>")[1] ?? "");
      const questions = z
        .array(z.object({ name: z.string(), acceptedAnswer: z.object({ text: z.string() }) }))
        .parse(nodeOf(locale, "FAQPage")?.mainEntity ?? []);
      for (const { name, acceptedAnswer } of questions) {
        expect(page).toContain(name);
        expect(page).toContain(acceptedAnswer.text);
      }
    });

    it("writes JSON-LD that cannot end its script element early", () => {
      const scripts = [...read("index.html").matchAll(jsonLdPattern)];
      expect(scripts.length).toBeGreaterThan(0);
      for (const [, json] of scripts) {
        expect(json).not.toMatch(/[<>&]/);
      }
    });
  });

  describe("IndexNow", () => {
    it("serves the key as its own text file at the root", () => {
      expect(read(indexNowKeyFile(config.indexNowKey))).toBe(config.indexNowKey);
    });

    it("sends the sitemap's URLs with the key a deploy finds in this build", async () => {
      expect(await indexNowBodyOfBuild(siteDir())).toEqual({
        host: new URL(config.url).host,
        key: config.indexNowKey,
        keyLocation: absolute(indexNowKeyFile(config.indexNowKey)),
        urlList: indexedPages().map(({ url }) => url),
      });
    });
  });

  describe("AI-SEO files and the Pages Function", () => {
    it("runs no AI-SEO file through the Function, and every twin through it", () => {
      const exclude = z
        .object({ exclude: z.array(z.string()) })
        .parse(JSON.parse(read("_routes.json"))).exclude;
      const covered = (file: string): boolean =>
        exclude.some((rule) =>
          rule.endsWith("*") ? `/${file}`.startsWith(rule.slice(0, -1)) : rule === `/${file}`,
        );
      const staticFiles = [
        "llms.txt",
        "llms-full.txt",
        indexNowKeyFile(config.indexNowKey),
        ...files().filter((file) => file.startsWith(".well-known/")),
      ];
      expect(staticFiles.filter((file) => !covered(file))).toEqual([]);
      expect(files().filter((file) => file.endsWith("index.md") && covered(file))).toEqual([]);
    });
  });
};
