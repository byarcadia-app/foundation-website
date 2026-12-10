import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // One project per fixture; each one's `vitest.config.mts` holds its own setup. A Package joins
    // when it has tests.
    projects: ["fixtures/*"],
  },
});
