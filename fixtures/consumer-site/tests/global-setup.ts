import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import type { TestProject } from "vitest/node";

declare module "vitest" {
  export interface ProvidedContext {
    /** The directory the shared build of the site wrote to. */
    siteDir: string;
    /** The directory of the build whose Guide, Legal and About pages render the Package's components. */
    packageComponentsDir: string;
  }
}

const run = promisify(execFile);
const root = fileURLToPath(new URL("..", import.meta.url));

const build = async (outDir: string, env: NodeJS.ProcessEnv = {}): Promise<void> => {
  await run("pnpm", ["exec", "astro", "build", "--outDir", outDir], {
    cwd: root,
    env: { ...process.env, ...env },
  });
};

// Builds the site twice, to temporary directories, before any test file runs: as it is, and with the
// Package's own components for the Guide page, the Guides index, the Legal pages and the About page.
// Every test reads that output, so a suite never builds again and never touches `dist/`. The builds
// run one after the other, as the CLI does: the programmatic `build()` cannot load the Astro config
// from inside a vitest process.
export default async function setup(project: TestProject): Promise<() => Promise<void>> {
  const siteDir = await mkdtemp(join(tmpdir(), "fixture-consumer-site-"));
  const packageComponentsDir = await mkdtemp(
    join(tmpdir(), "fixture-consumer-site-package-components-"),
  );
  const clean = async (): Promise<void> => {
    await rm(siteDir, { recursive: true, force: true });
    await rm(packageComponentsDir, { recursive: true, force: true });
  };
  try {
    await build(siteDir);
    await build(packageComponentsDir, { FIXTURE_COMPONENTS: "package" });
  } catch (error) {
    await clean();
    throw error;
  }
  project.provide("siteDir", siteDir);
  project.provide("packageComponentsDir", packageComponentsDir);

  return clean;
}
