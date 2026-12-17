import lucide from "@codenhub/icons/data/lucide";
import icons from "@codenhub/icons/vite";
import styles from "@codenhub/styles/frisket";
import { defineConfig } from "astro/config";
import frisket from "frisket/vite";

import { SITE } from "./src/site";

// The website (docs/guidelines/website.md): static pages, one set per language, served as a Worker's static
// assets (wrangler.jsonc).
export default defineConfig({
  site: SITE.url,
  output: "static",
  // `preserve` writes `src/pages/pt-BR/404.astro` to `pt-BR/404.html`, where the Worker's `404-page` handling finds
  // it for a missing page under `/pt-BR/`; the default `directory` format would write `pt-BR/404/index.html`.
  // `never` keeps every stylesheet a file, so the content security policy in `public/_headers` allows styles from
  // 'self' alone.
  build: { format: "preserve", inlineStylesheets: "never" },
  vite: {
    // Nothing is inlined as a `data:` URL or an inline script, for the same policy.
    build: { assetsInlineLimit: 0 },
    plugins: [
      // Trims the `@codenhub/styles` import in src/styles/site.css to the classes the site's files name.
      frisket({ sources: [styles()] }),
      // Every literal `<i class="ic-…">` in a page becomes an inline <svg> at build time.
      icons({ mode: "svg", defaultPrefix: "lucide", families: [lucide] }),
    ],
  },
});
