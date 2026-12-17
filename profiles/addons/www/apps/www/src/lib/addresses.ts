import { DEFAULT_LOCALE, routing } from "../i18n";
import { SITE } from "../site";
import type { LocalizedPage } from "./well-known";

/** `path`, such as `/pt-BR/`, as an absolute address on the site's canonical origin. */
export function absolute(path: string): string {
  return new URL(path, SITE.url).href;
}

/** A page's absolute address in every language, and the default language's one, for alternates and the sitemap. */
export function localizedPage(path: string): LocalizedPage {
  const alternates = routing.localizeAll(path).map(({ locale, pathname }) => ({ locale, href: absolute(pathname) }));
  return { alternates, fallback: absolute(routing.localize(path, DEFAULT_LOCALE)) };
}
