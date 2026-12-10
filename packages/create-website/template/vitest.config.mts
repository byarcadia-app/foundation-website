import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globalSetup: ["tests/global-setup.ts"],
    include: ["src/**/*.test.ts", "tests/**/*.test.ts"],
    // The built-site suite runs a whole Astro build before its first assertion.
    testTimeout: 60_000,
    hookTimeout: 120_000,
  },
});
