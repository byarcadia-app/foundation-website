import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import {
  agentDiscoveryFiles,
  ardManifest,
  skillMd,
  skillPath,
  skillsIndex,
} from "../../src/ai-seo/agent-discovery.ts";
import { parseSiteConfig } from "../../src/site-config.ts";
import { testConfig } from "../config.ts";

const config = parseSiteConfig(testConfig);
const llmsTxt = "# Test App\n\n> The app the tests describe.\n";

describe("skillMd", () => {
  it("puts the Site config's name and description in front matter above llms.txt", () => {
    expect(skillMd(config, llmsTxt)).toBe(
      `---\nname: test-app\ndescription: "Facts and links for Test App. Use when someone asks about Test App."\n---\n\n${llmsTxt}`,
    );
  });
});

describe("skillsIndex", () => {
  it("lists the skill with the SHA-256 digest of the exact file", () => {
    const skill = skillMd(config, llmsTxt);
    const { $schema, skills } = skillsIndex(config, skill);

    expect($schema).toBe("https://schemas.agentskills.io/discovery/0.2.0/schema.json");
    expect(skills).toEqual([
      {
        name: "test-app",
        type: "skill-md",
        description: config.agentSkill.description,
        url: "/.well-known/agent-skills/test-app/SKILL.md",
        digest: `sha256:${createHash("sha256").update(skill, "utf8").digest("hex")}`,
      },
    ]);
  });
});

describe("ardManifest", () => {
  it("names the host by its did:web and points the entry at the skill with the queries", () => {
    const { specVersion, host, entries } = ardManifest(config);

    expect(specVersion).toBe("1.0");
    expect(host).toEqual({ displayName: "Test App", identifier: "did:web:test.example" });
    expect(entries).toEqual([
      {
        identifier: "urn:air:test.example:skills:test-app",
        displayName: "Test App",
        description: config.agentSkill.description,
        type: "application/agent-skills+md",
        url: "https://test.example/.well-known/agent-skills/test-app/SKILL.md",
        representativeQueries: ["what is Test App", "an iPhone app for tests"],
      },
    ]);
  });
});

describe("agentDiscoveryFiles", () => {
  it("writes the skill, its index and the same manifest at both ARD paths", () => {
    const written = new Map(
      agentDiscoveryFiles(config, llmsTxt).map(({ path, content }) => [path, content]),
    );

    expect([...written.keys()]).toEqual([
      skillPath("test-app"),
      ".well-known/agent-skills/index.json",
      ".well-known/ard.json",
      ".well-known/ai-catalog.json",
    ]);
    expect(written.get(".well-known/ai-catalog.json")).toBe(written.get(".well-known/ard.json"));
  });
});
