import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    // A render runs the formatter over the whole site it writes.
    testTimeout: 30_000,
  },
});
