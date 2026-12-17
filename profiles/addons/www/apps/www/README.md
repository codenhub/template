# www

The public website of {{name}}, at <https://{{domain}}>: a static Astro site styled with `@codenhub/styles` and `@codenhub/icons`, served by a Cloudflare Worker. Every page works with JavaScript off; scripts only add to it.

```sh
pnpm --filter @{{slug}}/www dev
```

[Website guidelines](../../docs/guidelines/website.md) are the standards this site follows, and [Website](../../docs/specs/website.md) is what it holds.

| Path              | Holds                                                                                                                         |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `src/pages/`      | One file per page and language, which only renders its component in that language, and the generated files crawlers look for. |
| `src/components/` | The pages and their sections, the header, and the footer.                                                                     |
| `src/layouts/`    | The document every page shares: the head with its meta tags and structured data, the skip link, the header, and the footer.   |
| `src/i18n/`       | The text, one typed dictionary per language, and the localized routes. A key missing from a language fails the type check.    |
| `src/lib/`        | Logic with tests, such as the text of `robots.txt`, `sitemap.xml`, `llms.txt`, and `security.txt`.                            |
| `src/scripts/`    | The page scripts, each bundled into a file the content security policy allows.                                                |
| `src/styles/`     | The brand's theme for the packages, and the rules no package class covers.                                                    |
| `src/assets/`     | Images and other files a page imports, which the build optimizes and names after their content.                               |
| `src/site.ts`     | The name, the canonical address, and the links every page and generated file uses.                                            |
| `src/routes.ts`   | The pages, by their path in every language.                                                                                   |
| `public/_headers` | The security and cache headers for every response.                                                                            |
| `wrangler.jsonc`  | The Worker that serves `dist/`, and the domain it serves.                                                                     |

## Scripts

| Script         | Does                                                                                    |
| -------------- | --------------------------------------------------------------------------------------- |
| `dev`          | Serves the site with reloads. It does not apply `public/_headers`.                      |
| `build`        | Writes the site to `dist/`. `pnpm build` at the root runs it.                           |
| `preview`      | Builds, then serves `dist/` through the Worker locally, headers and 404 pages included. |
| `deploy:check` | Builds and checks the deploy without publishing.                                        |
| `deploy`       | Builds and publishes, with the Cloudflare credentials of whoever runs it.               |

## Adding a page

1. Add its path to `PAGES` in `src/routes.ts`, its title and description to every dictionary in `src/i18n/`, and their keys to `META` in `src/layouts/base.astro`, which the type check then requires.
2. Add its component to `src/components/`, rendering `layouts/base.astro` with the page's name.
3. Add one file per language under `src/pages/` that renders the component, as `index.astro` does.

The sitemap, `llms.txt`, the alternate links, and the language select pick it up from `PAGES`.
