import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * The content security policy in public/_headers allows scripts and styles from the site's own files only, so a
 * built page must hold no inline script, `<style>` element, or `style` attribute: the browser would refuse it, and
 * nothing shows that in `astro dev`, which does not apply `_headers`.
 */
const app = join(import.meta.dirname, "..");
const headers = readFileSync(join(app, "public/_headers"), "utf8");
const policy = /^\s*Content-Security-Policy: (.+)$/m.exec(headers)?.[1] ?? "";
const directive = (name: string) => new RegExp(`(?:^|;\\s*)${name} ([^;]+)`).exec(policy)?.[1]?.trim();

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? htmlFiles(join(dir, entry.name))
      : entry.name.endsWith(".html")
        ? [join(dir, entry.name)]
        : [],
  );
}

/** Each inline thing the policy refuses in `html`: executable inline scripts, style elements and attributes. */
function inlineCode(html: string): string[] {
  const scripts = [...html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script[^>]*>/gi)]
    .filter(([, attributes = ""]) => !/\ssrc=/i.test(attributes) && !/type="application\/ld\+json"/i.test(attributes))
    .map(([tag]) => tag.slice(0, 80));
  const styles = [...html.matchAll(/<style[\s>]|\sstyle=/gi)].map(([match]) => match.trim());
  return [...scripts, ...styles];
}

describe("Content-Security-Policy", () => {
  it("allows scripts and styles from this site alone", () => {
    expect(directive("script-src")).toBe("'self'");
    expect(directive("style-src")).toBe("'self'");
  });

  // After `astro build`, as `pnpm verify` runs it before the tests, the built pages are checked too.
  const dist = join(app, "dist");
  it.skipIf(!existsSync(dist))("matches every built page", () => {
    const refused = htmlFiles(dist).flatMap((file) =>
      inlineCode(readFileSync(file, "utf8")).map((code) => [file, code]),
    );
    expect(refused).toEqual([]);
  });
});
