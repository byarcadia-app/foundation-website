import { describe, expect, it } from "vitest";

import { exists, read } from "./site.ts";

// The seam every later ticket tests through: the suite reads the built output, never the source.
describe("the built fixture site", () => {
  it("writes the Landing", () => {
    expect(exists("index.html")).toBe(true);
    expect(read("index.html")).toContain("<h1");
  });

  it("links a stylesheet that carries Tailwind's output", () => {
    const href = /<link rel="stylesheet" href="([^"]+)"/.exec(read("index.html"))?.[1];
    expect(href).toBeDefined();
    expect(read(href?.replace(/^\//, "") ?? "")).toContain(".text-2xl");
  });
});
