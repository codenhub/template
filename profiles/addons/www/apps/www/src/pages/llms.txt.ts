import type { APIRoute } from "astro";

import { DEFAULT_LOCALE, DICTIONARIES, LOCALE_INFO, LOCALES, routing } from "../i18n";
import { absolute } from "../lib/addresses";
import { llmsTxt } from "../lib/well-known";
import { PAGES } from "../routes";
import { SITE } from "../site";

/**
 * `llms.txt`, in the default language: what the site is, and where an agent reads more. A page added to
 * `../routes` is listed here in every language; add a section for documentation or guides when the project has them.
 */
export const GET: APIRoute = () => {
  const text = DICTIONARIES[DEFAULT_LOCALE];
  const pages = Object.values(PAGES).flatMap((path) =>
    LOCALES.map((locale) => ({
      title: `${DICTIONARIES[locale]["meta.title"]} (${LOCALE_INFO[locale].name})`,
      href: absolute(routing.localize(path, locale)),
      description: DICTIONARIES[locale]["meta.description"],
    })),
  );
  const body = llmsTxt(SITE.name, text["meta.description"], {
    Pages: pages,
    Source: [{ title: "Repository", href: SITE.repository, description: "The source code and its documentation." }],
  });
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
