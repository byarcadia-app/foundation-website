import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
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
