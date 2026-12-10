import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import type { TestProject } from "vitest/node";

declare module "vitest" {
  export interface ProvidedContext {
    /** The directory the one shared build of the site wrote to. */
    siteDir: string;
  }
}

const run = promisify(execFile);

// Builds the site once, to a temporary directory, before any test file runs. Every test reads that
// output, so a suite never builds twice and never touches `dist/`. The build runs as the CLI does: the
// programmatic `build()` cannot load the Astro config from inside a vitest process.
export default async function setup(project: TestProject): Promise<() => Promise<void>> {
  const outDir = await mkdtemp(join(tmpdir(), "fixture-consumer-site-"));
  try {
    await run("pnpm", ["exec", "astro", "build", "--outDir", outDir], {
      cwd: fileURLToPath(new URL("..", import.meta.url)),
    });
  } catch (error) {
    await rm(outDir, { recursive: true, force: true });
    throw error;
  }
  project.provide("siteDir", outDir);

  return async () => {
    await rm(outDir, { recursive: true, force: true });
  };
}
