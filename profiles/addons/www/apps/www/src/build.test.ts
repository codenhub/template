import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { LOCALES, routing } from "./i18n";

/**
 * The files the build must write at fixed addresses: Cloudflare's `404-page` handling looks for a `404.html` in the
 * missing path's nearest directory, and crawlers and agents look for the others at the root.
 */
const dist = join(import.meta.dirname, "../dist");

describe.skipIf(!existsSync(dist))("the build", () => {
  it.each(["robots.txt", "sitemap.xml", "llms.txt", ".well-known/security.txt"])("writes %s", (file) => {
    expect(existsSync(join(dist, file))).toBe(true);
  });

  it.each(LOCALES)("writes the %s home page and its 404.html", (locale) => {
    const home = routing.localize("/", locale);
    expect(existsSync(join(dist, home, "index.html"))).toBe(true);
    expect(existsSync(join(dist, home, "404.html"))).toBe(true);
  });
});
