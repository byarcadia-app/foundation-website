import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { inject } from "vitest";

// What a test reads of the built site: the files the build wrote, never how the build made them.

const siteDir = (): string => inject("siteDir");

/** Whether the build wrote the file at `path`, such as `index.html`. */
export const exists = (path: string): boolean => existsSync(join(siteDir(), path));

/** The text of the file at `path` in the build output. */
export const read = (path: string): string => readFileSync(join(siteDir(), path), "utf8");

/** The text of the file at `path` in the build with the Package's own page components. */
export const readPackageComponents = (path: string): string =>
  readFileSync(join(inject("packageComponentsDir"), path), "utf8");
