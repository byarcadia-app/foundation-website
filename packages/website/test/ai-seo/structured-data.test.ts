import { describe, expect, it } from "vitest";

import {
  aboutGraph,
  graphIds,
  landingGraph,
  serializeJsonLd,
} from "../../src/ai-seo/structured-data.ts";
import type { JsonLdNode } from "../../src/ai-seo/structured-data.ts";
import { parseSiteConfig } from "../../src/site-config.ts";
import { testConfig } from "../config.ts";

const config = parseSiteConfig(testConfig);

const graphOf = (options: Partial<Parameters<typeof landingGraph>[0]> = {}): JsonLdNode[] =>
  landingGraph({ config, locale: "de", description: "Beschreibung", ...options })["@graph"];

const nodeOf = (nodes: JsonLdNode[], type: string): JsonLdNode | undefined =>
  nodes.find((node) => node["@type"] === type);

describe("serializeJsonLd", () => {
  it("escapes what could end the script element and keeps the value", () => {
    const data = {
      name: "</script><script>alert(1)</script>",
      note: "a & b <!-- c",
      line: `x${String.fromCodePoint(0x2028)}y`,
    };
    const json = serializeJsonLd(data);

    expect(json).not.toMatch(/[<>&\u2028\u2029]/);
    expect(JSON.parse(json)).toEqual(data);
  });
});

describe("landingGraph", () => {
  it("holds the four types with the stable ids of the Locale, the maker's at the root", () => {
    expect(graphOf().map((node) => [node["@type"], node["@id"]])).toEqual([
      ["WebSite", "https://test.example/de/#website"],
      ["MobileApplication", graphIds(config.url, "de").app],
      ["Person", "https://test.example/#author"],
      ["Organization", "https://test.example/#publisher"],
    ]);
  });

  it("describes the app from the Site config, with the App Store page as installUrl", () => {
    expect(nodeOf(graphOf(), "MobileApplication")).toMatchObject({
      name: "Test App",
      description: "Beschreibung",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "iOS",
      installUrl: "https://apps.apple.com/app/id1234567890",
      sameAs: ["https://apps.apple.com/app/id1234567890"],
    });
  });

  it("lists the app's own profiles after its App Store page", () => {
    const graph = graphOf({
      config: { ...config, appSameAs: ["https://www.instagram.com/test-app/"] },
    });
    expect(nodeOf(graph, "MobileApplication")?.sameAs).toEqual([
      "https://apps.apple.com/app/id1234567890",
      "https://www.instagram.com/test-app/",
    ]);
  });

  it("gives the publisher its logo and profiles, and makes the author its founder", () => {
    expect(nodeOf(graphOf(), "Organization")).toEqual({
      "@type": "Organization",
      "@id": "https://test.example/#publisher",
      name: "Test Studio",
      url: "https://studio.example",
      logo: "https://studio.example/logo.png",
      sameAs: ["https://github.com/test-studio"],
      founder: { "@id": "https://test.example/#author" },
    });
  });

  it("points the author at the default Locale's About page in every Locale", () => {
    expect(nodeOf(graphOf({ locale: "de" }), "Person")).toMatchObject({
      name: "Test Maker",
      url: "https://test.example/about/",
      sameAs: ["https://github.com/test-maker"],
    });
  });

  it("adds the FAQ as a FAQPage of questions with accepted answers, in the Locale", () => {
    const faq = [{ question: "Kann ich?", answer: "Ja." }];
    expect(nodeOf(graphOf({ faq }), "FAQPage")).toEqual({
      "@type": "FAQPage",
      "@id": "https://test.example/de/#faq",
      url: "https://test.example/de/",
      inLanguage: "de",
      isPartOf: { "@id": "https://test.example/de/#website" },
      about: { "@id": "https://test.example/de/#app" },
      mainEntity: [
        {
          "@type": "Question",
          name: "Kann ich?",
          acceptedAnswer: { "@type": "Answer", text: "Ja." },
        },
      ],
    });
  });

  it("writes no FAQPage without questions", () => {
    expect(nodeOf(graphOf(), "FAQPage")).toBeUndefined();
    expect(nodeOf(graphOf({ faq: [] }), "FAQPage")).toBeUndefined();
  });
});

describe("aboutGraph", () => {
  const graph = aboutGraph({
    config,
    locale: "de",
    description: "Beschreibung",
    title: "Über uns",
  });

  it("opens with the AboutPage of the Locale, about the app, its main entity the author", () => {
    expect(graph["@graph"][0]).toEqual({
      "@type": "AboutPage",
      "@id": "https://test.example/de/about/#about",
      url: "https://test.example/de/about/",
      name: "Über uns",
      inLanguage: "de",
      about: { "@id": "https://test.example/de/#app" },
      mainEntity: { "@id": "https://test.example/#author" },
    });
  });

  it("holds the app and its maker, so every id it points at resolves in it", () => {
    expect(graph["@graph"].map((node) => [node["@type"], node["@id"]])).toEqual([
      ["AboutPage", "https://test.example/de/about/#about"],
      ["MobileApplication", "https://test.example/de/#app"],
      ["Person", "https://test.example/#author"],
      ["Organization", "https://test.example/#publisher"],
    ]);
  });
});
