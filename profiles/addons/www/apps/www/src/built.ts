import { readdirSync } from "node:fs";
import { join } from "node:path";

/** The build's output, which the tests read after `astro build`; `pnpm verify` builds before it tests. */
export const dist = join(import.meta.dirname, "../dist");

/** Every HTML file under `dir`. */
export function htmlFiles(dir = dist): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? htmlFiles(join(dir, entry.name))
      : entry.name.endsWith(".html")
        ? [join(dir, entry.name)]
        : [],
  );
}
