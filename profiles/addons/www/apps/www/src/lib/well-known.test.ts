import { describe, expect, it } from "vitest";

import { llmsTxt, robotsTxt, securityTxt, sitemapXml } from "./well-known";

describe("robotsTxt", () => {
  it("allows every crawler and points at the sitemap", () => {
    expect(robotsTxt("https://example.com/sitemap.xml")).toBe(
      "User-agent: *\nAllow: /\n\nSitemap: https://example.com/sitemap.xml\n",
    );
  });
});

describe("sitemapXml", () => {
  const home = {
    alternates: [
      { locale: "en", href: "https://example.com/" },
      { locale: "pt-BR", href: "https://example.com/pt-BR/" },
    ],
    fallback: "https://example.com/",
  };

  it("lists each language's address once, with every alternate and x-default", () => {
    const xml = sitemapXml([home]);
    expect(xml.match(/<loc>[^<]+<\/loc>/g)).toEqual([
      "<loc>https://example.com/</loc>",
      "<loc>https://example.com/pt-BR/</loc>",
    ]);
    expect(xml.match(/hreflang="x-default"/g)).toHaveLength(2);
    expect(xml).toContain('hreflang="pt-BR" href="https://example.com/pt-BR/"');
  });

  it("escapes an address", () => {
    const page = {
      alternates: [{ locale: "en", href: "https://example.com/?a=1&b=2" }],
      fallback: "https://example.com/",
    };
    expect(sitemapXml([page])).toContain("<loc>https://example.com/?a=1&amp;b=2</loc>");
  });
});

describe("llmsTxt", () => {
  it("writes the name, the summary, and one list per section with links", () => {
    const text = llmsTxt("Acme", "A note-taking app.", {
      Pages: [{ title: "Home", href: "https://example.com/", description: "What Acme is." }],
      Optional: [],
    });
    expect(text).toBe("# Acme\n\n> A note-taking app.\n\n## Pages\n\n- [Home](https://example.com/): What Acme is.\n");
  });
});

describe("securityTxt", () => {
  it("gives the contact, the canonical address, and an expiry a year away", () => {
    const text = securityTxt(
      "https://github.com/acme/acme/security/advisories/new",
      "https://example.com/.well-known/security.txt",
      ["en", "pt-BR"],
      new Date("2026-12-17T12:00:00.000Z"),
    );
    expect(text).toBe(
      [
        "Contact: https://github.com/acme/acme/security/advisories/new",
        "Expires: 2027-12-17T12:00:00Z",
        "Preferred-Languages: en, pt-BR",
        "Canonical: https://example.com/.well-known/security.txt",
        "",
      ].join("\n"),
    );
  });
});
