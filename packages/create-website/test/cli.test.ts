import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const cli = fileURLToPath(new URL("../src/cli.ts", import.meta.url));
const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");

describe("the CLI's --help", () => {
  it("gives the start command the README gives, with the first-party scope's release-age exclusion", () => {
    const start = /^pnpm .*create @byarcadia-app\/website$/m.exec(readme)?.[0];
    expect(start).toBe(
      "pnpm --config.minimumReleaseAgeExclude='@byarcadia-app/*' create @byarcadia-app/website",
    );

    const help = execFileSync(process.execPath, [cli, "--help"], { encoding: "utf8" });
    expect(help.split("\n")[0]).toBe(`Usage: ${String(start)} [directory] [options]`);
  });
});

/** What the CLI prints after it writes a site in `locales`. */
const outputOf = (locales: string): string => {
  const dir = mkdtempSync(join(tmpdir(), "cli-"));
  const answers = {
    "app-name": "Sample App",
    "app-store-id": "1000000001",
    "provider-token": "100001",
    street: "ul. Przykładowa 1",
    locality: "00-001 Przykładowo",
    maker: "Sample Maker",
    "maker-url": "https://github.com/sample-maker",
    directory: join(dir, "site"),
    locales,
  };
  const flags = Object.entries(answers).flatMap(([flag, value]) => [`--${flag}`, value]);
  try {
    return execFileSync(process.execPath, [cli, ...flags], { encoding: "utf8" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

describe("the CLI's closing words", () => {
  it("say which Locales fail the Gate until a person has read them", () => {
    expect(outputOf("en,de,fr,es")).toContain("has no phrases for fr, es,");
  });

  it("say nothing of it for Locales the privacy check knows", () => {
    expect(outputOf("en,de,pl")).not.toContain("UNCHECKED");
  });
});
