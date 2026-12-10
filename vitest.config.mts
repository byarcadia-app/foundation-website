import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // One project per Package and per fixture; each one's `vitest.config.mts` holds its own setup.
    projects: ["packages/*", "fixtures/*"],
  },
});
