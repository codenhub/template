---
status: IMPLEMENTED
last_updated: 2026-12-17
scope: The standards every public website of the project follows, in `apps/www`: its stack, structure, assets, pages, languages, generated files, headers, accessibility, performance, and delivery.
---

# Website guidelines

These are the standards the project's public website follows, so it is built, structured, and delivered the same way as every other site made from the template. What the site says, its pages, and its design are in its [specification](../specs/website.md); this guideline is how any site is made, and the specification is what this one is.

The standards come from four sites that grew apart before this guideline existed: each had something the others lacked, such as a README, its documentation, a sitemap, or optimized images. Each rule below says why, so a project that needs to depart from one can weigh what it gives up and record an [exception](documentation.md#exceptions).

## Stack

- **Astro, with static output.** Every page is an HTML file built ahead of time, with no JavaScript unless an interactive part needs it, and Astro's locale routing gives each language its own address. Rejected: a server-rendered framework, which adds a runtime to run and pay for to serve pages that change only when the code does; and plain Vite and HTML, which has no locale routing or components, so each site rebuilt them by hand.
- **The codenhub packages.** `@codenhub/styles` for layout, type, buttons, and forms, themed to the brand through its tokens; `frisket` to ship only the classes the pages use; `@codenhub/icons` for icons, inlined as SVG at build time; and `@codenhub/i18n` for the dictionaries and the localized routes. Hand-written CSS is for what no package class covers. Rejected: Tailwind and hand-written component CSS, which rebuilt, in hundreds of lines per site, what the packages give, and an icon font or sprite, which ships icons no page uses.
- **A Cloudflare Worker serving static assets.** See [Delivery](#delivery).

## Structure

The site is the workspace member `apps/www`, the package `@<scope>/www`. A project with more than one site names each after the host it serves, such as `apps/docs`. Its [README](../../apps/www/README.md) lists what each directory holds, and its `AGENTS.md` the traps of the stack.

- **Pages are thin.** A file under `src/pages/` only renders its page's component in one language, so a page's markup exists once, in `src/components/`, whatever the number of languages.
- **Logic lives in `.ts` modules with tests,** not in `.astro` frontmatter: the formatter does not read `.astro` files, and a test cannot import one.
- **One layout** in `src/layouts/` holds the document every page shares, so the head is written once.
- **Prototypes stay out of the repository.** A prototype is written to be thrown away; once its design is approved, the specification records what was approved, with screenshots when words are not enough, and the prototype leaves with the branch that made it. A committed prototype is read as a source of code and keeps the dependencies and shortcuts it was allowed.

## Assets

- **Images and files a page uses live in `src/assets/` and are imported,** so the build optimizes them and names each after its content, which lets them be cached for good. A raster image goes through `astro:assets` (`<Image>` or `<Picture>`), which writes AVIF and WebP at the sizes the layout uses, with its width and height set so nothing shifts while it loads, and `loading="lazy"` below the first screen.
- **The brand's own files are read from where the project keeps them,** such as a root `assets/` directory, never copied into the app, so a change to the brand reaches the site without a second copy to update.
- **`public/` holds only files whose address is fixed,** such as `_headers`. Rejected: images in `public/`, which the build copies as they are, unoptimized and under a name that does not change with their content, so they can never be cached for long.

## Every page

The layout gives every page:

- `lang` on `<html>`, a title and a description in the page's language, `color-scheme`, and the favicon.
- A canonical address, and an alternate address for each language with `x-default` pointing at the default language's page. A not-found page has neither, and has `noindex`.
- Open Graph and Twitter tags, and JSON-LD for the site and who publishes it.
- A skip link to `<main>`, the header, the page, and the footer, as landmarks.
- One `<h1>`.

## Languages

- **The default language at the root, every other one under its own prefix,** such as `/pt-BR/`, with `hreflang` alternates on every page and in the sitemap.
- **No redirect by `Accept-Language`.** A visitor gets the language of the address they opened, and search engines see each language at its own address. Rejected: a redirect script in the head, which a static host can only run in the browser, so it must be inline, needs its own exception in the content security policy, and sends a visitor who followed a link to a page they did not ask for.
- **A language select in the footer** opens the same page in the chosen language, at the same section: a section's `id` is the same in every language. Without JavaScript it is a list of links.
- **Every language has every text.** The dictionaries are typed against the default language, so a missing key fails the type check, and a test checks that no text is empty and every language asks for the same values.

## Generated files

The build writes, from the routes and the text, never by hand:

| Address                     | Holds                                                                                                      |
| --------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `/robots.txt`               | Every crawler may read everything, and where the sitemap is.                                               |
| `/sitemap.xml`              | Every page in every language, each with its alternates.                                                    |
| `/llms.txt`                 | What the site is and the links an agent should read ([llmstxt.org](https://llmstxt.org)).                  |
| `/.well-known/security.txt` | Where to report a vulnerability, as `SECURITY.md` says, with an expiry a year after each build (RFC 9116). |
| `/apple-touch-icon.png`     | The favicon as a 180 × 180 PNG on white, for the home screen of Apple's devices, which take no SVG icon.   |
| `404.html` in each language | Not found, in that language, which Cloudflare serves for a missing address under the language's prefix.    |

Rejected: these files written by hand in `public/`. A sitemap edited by hand misses the next page, and a missing file is noticed only by the crawler that looks for it. Also rejected: a web app manifest, which makes a site installable as an app, which a marketing site is not.

## Search and sharing

- A title and description per page and language, written for a person reading a search result.
- A social image, 1200 × 630 PNG, as `og:image` and `twitter:image` with `summary_large_image`, once the brand has one. Until then the card is `summary`: a generic picture is worse than none.
- Copy states only what is true of what ships today. A claim waits until it holds.

## Security headers

`public/_headers` gives every response:

- A content security policy that allows only the site's own files: `default-src 'none'`, then `'self'` for scripts, styles, images, fonts, and connections; no forms, no `<base>`, no framing. The build therefore inlines nothing: no inline script, `<style>`, `style` attribute, or `data:` URL. A test reads the built pages for any of them, since nothing shows a refused script in `astro dev`. JSON-LD is data, which the policy does not cover.
- `Strict-Transport-Security: max-age=31536000`, so a returning visitor's browser goes straight to HTTPS instead of first asking over plain HTTP, where the redirect could be intercepted. Rejected: `includeSubDomains` and `preload`, which break any subdomain the owner still serves over HTTP, and preload takes months to undo.
- `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin`, and a `Permissions-Policy` that turns off what the site does not use.
- Caching: files under `/_astro/` are named after their content and kept for a year; pages are revalidated on every visit.

A site that measures a gain from inlining its stylesheet, such as a faster first paint on a slow phone, may inline it and allow `'unsafe-inline'` for styles, recorded in its specification with the measurement.

## Privacy

No third parties by default: no analytics, cookies, embeds, font services, or tracking pixels, and every request goes to the site's own domain. The site then needs no consent banner, and the policy can stay at `'self'`. Adding one is a decision the specification records, with what it collects. Cloudflare's own traffic analytics count visits without a script.

## Accessibility

- WCAG 2.2 AA: contrast, a visible focus, landmarks, one `<h1>`, and every control usable by keyboard and screen reader.
- Every page works with JavaScript off. A script adds to a page that is already complete.
- `prefers-reduced-motion` stops every animation, and the page shows its finished state.

## Performance

- Lighthouse on a simulated mid-range phone scores at least 95 in every category, Largest Contentful Paint is under 2.5 s, and Cumulative Layout Shift is 0. Checked before launch and after a change to layout, scripts, fonts, or images.
- Fonts are self-hosted as WOFF2, subset to the characters the languages use, with `font-display: swap`, and the one the first screen uses is preloaded.
- JavaScript loads as modules after the content, and an effect does nothing until it is near the viewport.

## Delivery

- **Static assets on a Worker.** `wrangler.jsonc` serves `dist/` with each language's `404.html`, on the project's domain only: `workers_dev` and `preview_urls` are off, so no copy of the site sits on another address. A request for a built file runs no code, so a page view costs no Worker request. Code is added under `worker/` only when the site needs a server, such as logging requests for missing pages.
- **`www` redirects to the bare domain,** or the reverse, with a 301 from a redirect rule in Cloudflare, so the canonical addresses hold.
- **Deploying** is `pnpm --filter @<scope>/www deploy`, or Cloudflare's Git integration on every push to `main`, in which case a merge to `main` is a deployment. The specification says which.

## Tests

Vitest covers the parts with logic: the dictionaries, the generated files, and the content security policy against the build. The build tests also follow every link and `src` in the built pages to the site's own addresses, and fail on one with no file, as renaming a page leaves behind. A `#fragment` is not checked: telling an element's `id` from the same text elsewhere takes an HTML parser, a dependency for a link that still lands on the right page. A page's look is checked by building it and looking at it, at the bars above, at 360 px wide and on a desktop, in the light and dark themes.
