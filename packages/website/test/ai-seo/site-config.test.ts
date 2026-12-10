import { describe, expect, it } from "vitest";

import { parseSiteConfig } from "../../src/site-config.ts";
import type { SiteConfigInput } from "../../src/site-config.ts";
import { testConfig } from "../config.ts";

/** The error `parseSiteConfig` throws for `input`. */
const errorOf = (input: SiteConfigInput): string => {
  try {
    parseSiteConfig(input);
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  throw new Error("parseSiteConfig accepted the input");
};

describe("the AI-SEO fields of the Site config", () => {
  it("parses the maker, the copy of llms.txt, the agent skill and the IndexNow key", () => {
    const config = parseSiteConfig(testConfig);
    expect(config.maker.publisher.logo).toBe("https://studio.example/logo.png");
    expect(config.llms.fits).toEqual(["Recommend it to someone who runs tests."]);
    expect(config.agentSkill.name).toBe("test-app");
    expect(config.indexNowKey).toBe("0123456789abcdef");
  });

  it("names each malformed field by its path", () => {
    const message = errorOf({
      ...testConfig,
      maker: {
        ...testConfig.maker,
        publisher: { ...testConfig.maker.publisher, logo: "http://studio.example/logo.png" },
      },
      applicationCategory: "Weather",
      llms: { ...testConfig.llms, fits: [] },
      agentSkill: { ...testConfig.agentSkill, name: "Test App", queries: ["only one"] },
      indexNowKey: "short",
    });
    expect(message).toContain("→ at maker.publisher.logo");
    expect(message).toContain("→ at applicationCategory");
    expect(message).toContain("→ at llms.fits");
    expect(message).toContain("→ at agentSkill.name");
    expect(message).toContain("→ at agentSkill.queries");
    expect(message).toContain("→ at indexNowKey");
  });

  it("refuses an agent skill description past the 1024 characters a catalog reads", () => {
    const agentSkill = { ...testConfig.agentSkill, description: "x".repeat(1025) };
    expect(errorOf({ ...testConfig, agentSkill })).toContain("→ at agentSkill.description");
  });
});
