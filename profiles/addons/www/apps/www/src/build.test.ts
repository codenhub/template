import { existsSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { dist, htmlFiles } from "./built";
import { LOCALES, routing } from "./i18n";
import { SITE } from "./site";

/**
 * The files the build must write at fixed addresses: Cloudflare's `404-page` handling looks for a `404.html` in the
 * missing path's nearest directory, and crawlers, agents, and Apple's devices look for the others at the root.
 */
describe.skipIf(!existsSync(dist))("the build", () => {
  it.each(["robots.txt", "sitemap.xml", "llms.txt", ".well-known/security.txt"])("writes %s", (file) => {
    expect(existsSync(join(dist, file))).toBe(true);
  });

  it.each(LOCALES)("writes the %s home page and its 404.html", (locale) => {
    const home = routing.localize("/", locale);
    expect(existsSync(join(dist, home, "index.html"))).toBe(true);
    expect(existsSync(join(dist, home, "404.html"))).toBe(true);
  });

  it("writes an opaque 180 × 180 apple-touch-icon.png", async () => {
    const icon = await sharp(join(dist, "apple-touch-icon.png")).metadata();
    expect(icon).toMatchObject({ format: "png", width: 180, height: 180, hasAlpha: false });
  });

  it("links only to addresses it has", () => {
    const broken = htmlFiles().flatMap((file) => {
      const html = readFileSync(file, "utf8");
      return [...html.matchAll(/\s(?:href|src)="([^"]*)"/gi)]
        .map(([, link = ""]) => link.replaceAll("&amp;", "&"))
        .filter((link) => !resolves(link, file, html))
        .map((link) => `${relative(dist, file)}: ${link}`);
    });
    expect(broken).toEqual([]);
  });
});

/**
 * Whether `link`, in the page `file` holding `html`, reaches a built file and, when it names one, an element's `id`.
 * Addresses on other sites are not checked. A link to a directory without its trailing slash counts as broken: it
 * works, but only through a redirect.
 */
function resolves(link: string, file: string, html: string): boolean {
  const page = new URL(
    relative(dist, file)
      .split(sep)
      .join("/")
      .replace(/(^|\/)index\.html$/, "$1"),
    SITE.url,
  );
  const url = new URL(link, page);
  if (url.origin !== page.origin) {
    return true;
  }
  const pathname = decodeURIComponent(url.pathname);
  const target = join(dist, pathname.endsWith("/") ? `${pathname}index.html` : pathname);
  // A directory is no file: `/pt-BR` without its slash is reached only through a redirect.
  if (!statSync(target, { throwIfNoEntry: false })?.isFile()) {
    return false;
  }
  const id = decodeURIComponent(url.hash.slice(1));
  if (id === "") {
    return true;
  }
  const content = target === file ? html : readFileSync(target, "utf8");
  // Only in an element's opening tag, outside comments, which may hold markup: text shows `<` as `&lt;`.
  const markup = content.replaceAll(/<!--[\s\S]*?-->/g, "");
  return [...markup.matchAll(/<[a-z][^>]*?\sid="([^"]*)"/gi)].some(([, value]) => value === id);
}
