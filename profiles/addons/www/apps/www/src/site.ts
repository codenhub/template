/**
 * What the site says about itself everywhere: in the head of every page, in the structured data, and in the
 * generated files (`robots.txt`, `sitemap.xml`, `llms.txt`, `security.txt`). Text a visitor reads in a language
 * lives in `./i18n` instead.
 */
export const SITE = {
  /** The name the site and its social cards show. */
  name: "{{name}}",
  /** The canonical origin, without a trailing slash. Every absolute link the site writes starts with it. */
  url: "https://{{domain}}",
  /** The source repository, linked from the footer, the structured data, and `llms.txt`. */
  repository: "https://github.com/{{owner}}/{{slug}}",
  /** Where a vulnerability is reported, for `security.txt`: the same place SECURITY.md names. */
  securityContact: "https://github.com/{{owner}}/{{slug}}/security/advisories/new",
} as const;
