/**
 * The text of the files crawlers, agents, and researchers look for at fixed addresses: `robots.txt`,
 * `sitemap.xml`, `llms.txt`, and `.well-known/security.txt`. Each `src/pages/` endpoint calls one of these with the
 * site's routes and text, so every file follows the pages and none is edited by hand.
 */

/** One page in every language: each language's absolute address. */
export interface LocalizedPage {
  readonly alternates: readonly { readonly locale: string; readonly href: string }[];
  /** The address of the default language's version, which search engines get as `x-default`. */
  readonly fallback: string;
}

/** `robots.txt`: everything may be crawled, and the sitemap is at `sitemapHref`. */
export function robotsTxt(sitemapHref: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${sitemapHref}\n`;
}

/**
 * `sitemap.xml`: every page in each language, each listing the page's other languages as alternates, as Google
 * reads `hreflang` in a sitemap. Not-found pages are left out by not being passed.
 */
export function sitemapXml(pages: readonly LocalizedPage[]): string {
  const urls = pages.flatMap((page) => {
    const links = [
      ...page.alternates.map(
        ({ locale, href }) => `<xhtml:link rel="alternate" hreflang="${escapeXml(locale)}" href="${escapeXml(href)}"/>`,
      ),
      `<xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(page.fallback)}"/>`,
    ].join("");
    return page.alternates.map(({ href }) => `<url><loc>${escapeXml(href)}</loc>${links}</url>`);
  });
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${urls.join("\n")}\n</urlset>\n`
  );
}

/** A link in `llms.txt`: its title, its absolute address, and what a reader finds there. */
export interface LlmsLink {
  readonly title: string;
  readonly href: string;
  readonly description: string;
}

/**
 * `llms.txt` (https://llmstxt.org): the site's name, its one-sentence summary, and links to what an agent should
 * read, in Markdown, under one heading per section.
 */
export function llmsTxt(
  name: string,
  summary: string,
  sections: Readonly<Record<string, readonly LlmsLink[]>>,
): string {
  const body = Object.entries(sections)
    .filter(([, links]) => links.length > 0)
    .map(
      ([heading, links]) =>
        `## ${heading}\n\n${links.map((link) => `- [${link.title}](${link.href}): ${link.description}`).join("\n")}\n`,
    );
  return [`# ${name}\n`, `> ${summary}\n`, ...body].join("\n");
}

/**
 * `.well-known/security.txt` (RFC 9116): where to report a vulnerability, the page's own address, and an expiry a
 * year after `now`. Built on every deploy, so a site that is deployed keeps a valid file, and one left for a year
 * says, correctly, that nobody may be watching the contact.
 */
export function securityTxt(contact: string, canonical: string, languages: readonly string[], now: Date): string {
  const expires = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
  return [
    `Contact: ${contact}`,
    `Expires: ${expires.toISOString().replace(/\.\d{3}Z$/, "Z")}`,
    `Preferred-Languages: ${languages.join(", ")}`,
    `Canonical: ${canonical}`,
    "",
  ].join("\n");
}

function escapeXml(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
