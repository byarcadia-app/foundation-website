import { describe, expect, it } from "vitest";

import { applyChanges, templateChanges } from "../scripts/template-versions.ts";

const template = {
  dependencies: { "@byarcadia-app/website": "0.0.0", astro: "7.4.13" },
  devDependencies: { skills: "1.10.0", vitest: "5.1.2" },
};

describe("the template's dependency versions", () => {
  it("takes the website Package's version and the workspace's pins, keeping its own for the rest", () => {
    const changes = templateChanges(template, "0.3.0", [
      { dependencies: { astro: "7.5.0", "@byarcadia-app/website": "workspace:*" } },
      { devDependencies: { vitest: "5.2.0", astro: "7.4.0" } },
    ]);
    expect(changes).toEqual([
      { name: "@byarcadia-app/website", from: "0.0.0", to: "0.3.0" },
      { name: "astro", from: "7.4.13", to: "7.5.0" },
      { name: "vitest", from: "5.1.2", to: "5.2.0" },
    ]);
  });

  it("changes nothing when every version already matches", () => {
    expect(templateChanges(template, "0.0.0", [{ dependencies: { astro: "7.4.13" } }])).toEqual([]);
  });

  it("rewrites only the line that pins each changed dependency", () => {
    const text = '{\n  "dependencies": {\n    "astro": "7.4.13",\n    "skills": "1.10.0"\n  }\n}\n';
    expect(applyChanges(text, [{ name: "astro", from: "7.4.13", to: "7.5.0" }])).toBe(
      '{\n  "dependencies": {\n    "astro": "7.5.0",\n    "skills": "1.10.0"\n  }\n}\n',
    );
    expect(() => applyChanges(text, [{ name: "vite", from: "1.0.0", to: "2.0.0" }])).toThrow(
      'The template\'s package.json has no line "vite": "1.0.0"',
    );
  });
});
