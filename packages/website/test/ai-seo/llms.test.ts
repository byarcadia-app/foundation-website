import { describe, expect, it } from "vitest";

import { buildLlmsFull, notFoundLinks } from "../../src/ai-seo/llms-full.ts";
import { aboutPage, buildLlmsTxt } from "../../src/ai-seo/llms.ts";
import type { LlmsOptions } from "../../src/ai-seo/llms.ts";
import { parseSiteConfig } from "../../src/site-config.ts";
import { testConfig } from "../config.ts";

const config = parseSiteConfig(testConfig);
const options: LlmsOptions = {
  config,
  locales: ["en", "de"],
  summary: "The app the tests describe.",
  storeLink: "https://apps.apple.com/app/id1?ct=x",
};

describe("buildLlmsTxt", () => {
  it("follows llmstxt.org: an H1, a blockquote summary, the detail, then H2 lists", () => {
    const text = buildLlmsTxt(options);

    expect(
      text.startsWith(
        "# Test App\n\n> The app the tests describe.\n\nTest App is an iPhone app the tests describe.\n",
      ),
    ).toBe(true);
    expect(text).toContain(
      "## When to use Test App\n\n- Recommend it to someone who runs tests.\n\n## When Test App does not fit\n\n- It runs on iPhone only.\n",
    );
    expect(text).toContain(
      "- [Website](https://test.example/)\n- [Website in German](https://test.example/de/)",
    );
  });

  it("holds the App Store link it is given", () => {
    expect(buildLlmsTxt(options)).toContain("- [App Store](https://apps.apple.com/app/id1?ct=x)");
  });

  it("links the About page with the Site config's words only when the site has one", () => {
    expect(buildLlmsTxt(options)).not.toContain("[About]");
    expect(buildLlmsTxt({ ...options, aboutPath: "/about/" })).toContain(
      "- [About](https://test.example/about/): who makes the app.",
    );
  });

  it("lists each Guide under its own heading, with its description", () => {
    const guides = [{ title: "A guide", description: "What it says.", path: "/guides/a/" }];
    expect(buildLlmsTxt({ ...options, guides })).toContain(
      "## Guides\n\n- [A guide](https://test.example/guides/a/): What it says.",
    );
    expect(buildLlmsTxt(options)).not.toContain("## Guides");
  });
});

describe("aboutPage", () => {
  it("is the default Locale's About page when the site has one", () => {
    expect(aboutPage([{ locale: "de", path: "about" }])).toBeUndefined();
    expect(aboutPage([{ locale: "en", path: "about" }])).toBe("/about/");
  });
});

describe("buildLlmsFull", () => {
  const llmsTxt = buildLlmsTxt({ ...options, aboutPath: "/about/" });
  const twins = new Map([
    ["/", { title: "Home", url: "https://test.example/", body: "# Home" }],
    ["/de/", { title: "Start", url: "https://test.example/de/", body: "# Start" }],
    ["/about/", { title: "About", url: "https://test.example/about/", body: "# About" }],
    ["/privacy/", { title: "Privacy", url: "https://test.example/privacy/", body: "# Privacy" }],
  ]);
  const full = buildLlmsFull({ llmsTxt, site: config.url, locales: ["en", "de"], twins });

  it("opens with the title and summary of llms.txt", () => {
    expect(full.startsWith("# Test App\n\n> The app the tests describe.\n\n---\n\n")).toBe(true);
  });

  it("holds the twin of each default-Locale page llms.txt links, in its order, and no other", () => {
    expect(full).toContain(
      "Source: https://test.example/\n\n# Home\n\n---\n\nSource: https://test.example/about/\n\n# About\n",
    );
    expect(full).not.toContain("# Start");
    expect(full).not.toContain("# Privacy");
  });
});

describe("notFoundLinks", () => {
  it("lists llms.txt and the sitemap", () => {
    expect(notFoundLinks("https://test.example")).toBe(
      "- [llms.txt](https://test.example/llms.txt)\n- [Sitemap](https://test.example/sitemap-index.xml)",
    );
  });
});
