/**
 * The site's pages, by their canonical path, the same in every language; `routing.localize` in `./i18n` gives a
 * page's address in one. The sitemap, the language select, and the alternate links read this list, so a new page
 * is added here and in `src/pages/` in each language.
 */
export const PAGES = {
  home: "/",
} as const;

export type Page = keyof typeof PAGES;
