import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  indexNowBody,
  indexNowBodyOfBuild,
  keyOfBuild,
  sitemapLocs,
} from "../../src/ai-seo/indexnow.ts";

const site = { url: "https://test.example", key: "0123456789abcdef" };

describe("sitemapLocs", () => {
  it("reads every loc of a sitemap, in order", () => {
    const xml =
      "<urlset><url><loc>https://test.example/</loc></url><url><loc>https://test.example/de/</loc><lastmod>2026-12-01</lastmod></url></urlset>";
    expect(sitemapLocs(xml)).toEqual(["https://test.example/", "https://test.example/de/"]);
  });
});

describe("indexNowBody", () => {
  it("names the host, the key and the key file at the root, once per URL", () => {
    const home = "https://test.example/";
    expect(indexNowBody([home, home], site)).toEqual({
      host: "test.example",
      key: "0123456789abcdef",
      keyLocation: "https://test.example/0123456789abcdef.txt",
      urlList: [home],
    });
  });

  it("fails on a URL of another host", () => {
    expect(() => indexNowBody(["https://test-example.pages.dev/"], site)).toThrow(
      /test-example\.pages\.dev/,
    );
  });

  it("fails with no URL", () => {
    expect(() => indexNowBody([], site)).toThrow(/not 0/);
  });
});

describe("keyOfBuild", () => {
  it("finds the one root text file whose name is its content", () => {
    expect(
      keyOfBuild([
        { name: "robots.txt", content: "User-agent: *" },
        { name: "llms.txt", content: "# Test App" },
        { name: "0123456789abcdef.txt", content: "0123456789abcdef" },
      ]),
    ).toBe("0123456789abcdef");
  });

  it("fails without a key file, or with two", () => {
    expect(() => keyOfBuild([{ name: "robots.txt", content: "x" }])).toThrow(/found 0/);
    expect(() =>
      keyOfBuild([
        { name: "aaaaaaaa.txt", content: "aaaaaaaa" },
        { name: "bbbbbbbb.txt", content: "bbbbbbbb" },
      ]),
    ).toThrow(/found 2/);
  });
});

describe("a build", () => {
  let dir = "";

  beforeAll(async () => {
    dir = await mkdtemp(join(tmpdir(), "indexnow-"));
    await writeFile(join(dir, "0123456789abcdef.txt"), "0123456789abcdef");
    await writeFile(join(dir, "robots.txt"), "User-agent: *\n");
    await writeFile(
      join(dir, "sitemap-index.xml"),
      "<sitemapindex><sitemap><loc>https://test.example/sitemap-0.xml</loc></sitemap></sitemapindex>",
    );
    await writeFile(
      join(dir, "sitemap-0.xml"),
      "<urlset><url><loc>https://test.example/</loc></url><url><loc>https://test.example/de/</loc></url></urlset>",
    );
  });

  afterAll(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it("gives the body of its sitemap's URLs with its own key", async () => {
    expect(await indexNowBodyOfBuild(dir)).toEqual({
      host: "test.example",
      key: "0123456789abcdef",
      keyLocation: "https://test.example/0123456789abcdef.txt",
      urlList: ["https://test.example/", "https://test.example/de/"],
    });
  });

  it("prints that body with --dry-run and sends nothing", async () => {
    const cli = fileURLToPath(new URL("../../src/ai-seo/indexnow-cli.ts", import.meta.url));
    const { stdout } = await promisify(execFile)("node", [cli, dir, "--dry-run"]);
    expect(JSON.parse(stdout)).toEqual(await indexNowBodyOfBuild(dir));
  });
});
