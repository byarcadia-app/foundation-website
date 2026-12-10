import { globSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

// An extraction from the Source Site turns its app facts into Site config fields. These are the
// Daylight Arc facts its shared modules carried: none may reach the code a Consumer Site runs.
const sourceSiteFacts = [
  /daylight/i,
  /golden hour/i,
  /#?f5f3ee/i,
  /#?0f1522/i,
  /6842135046/, // its App Store ID
  /127666065/, // the provider token its Campaign links carried
  /04624082b961f53646e3eacefe656e0f/, // its IndexNow key
];

const src = fileURLToPath(new URL("../src/", import.meta.url));

describe("the shipped code", () => {
  it("carries no fact of the Source Site's app", () => {
    const files = globSync("**/*.{ts,astro,css}", { cwd: src });
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const text = readFileSync(`${src}${file}`, "utf8");
      for (const fact of sourceSiteFacts) {
        expect(text, `${file} matches ${fact}`).not.toMatch(fact);
      }
    }
  });
});
