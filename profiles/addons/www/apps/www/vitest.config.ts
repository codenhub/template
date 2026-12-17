import { defineConfig } from "vitest/config";

// The text, the generated files and the security headers. The pages themselves are checked by building them,
// and `src/headers.test.ts` reads the build when there is one.
export default defineConfig({
  test: { name: "www", include: ["src/**/*.test.ts"] },
});
