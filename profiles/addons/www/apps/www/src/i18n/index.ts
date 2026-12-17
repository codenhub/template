import { createI18n, type TranslationKey } from "@codenhub/i18n";
import { createLocaleRouting } from "@codenhub/i18n/routing";

import { en } from "./en";
import { ptBR } from "./pt-br";

/** The site's languages, the default first: it is the source and lives at the root. */
export const LOCALES = ["en", "pt-BR"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE = "en" as const satisfies Locale;

export type MessageKey = TranslationKey<typeof en>;

/** Per language: its name in its own language, for the language select, and its Open Graph locale. */
export const LOCALE_INFO: Record<Locale, { name: string; og: string }> = {
  en: { name: "English", og: "en_US" },
  "pt-BR": { name: "Português", og: "pt_BR" },
};

/** Every language's text, for what reads all of it at build time, such as `llms.txt`. */
export const DICTIONARIES = { en, "pt-BR": ptBR } as const;

/**
 * The site's addresses: the default language at the root, every other one under its own prefix (`/pt-BR/`), each
 * page's path ending in a slash, as its folder's `index.html` is served.
 */
export const routing = createLocaleRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: "except-default",
  trailingSlash: "always",
});

/**
 * A translation manager. A manager speaks one language at a time, so each page makes its own with `pageI18n`
 * (node_modules/@codenhub/i18n/docs/server-rendering.md). A key no dictionary has fails the build instead of
 * shipping the key as text.
 */
export function createSiteI18n() {
  return createI18n({
    locales: LOCALES,
    defaultLocale: DEFAULT_LOCALE,
    // Every other language has the default's keys (each `satisfies` it); typing them as the default keeps the
    // values `t()` asks for, which the default's literal text says.
    loadLocale: (locale: Locale): typeof en => DICTIONARIES[locale] as typeof en,
    onMissingKey(key, locale) {
      throw new Error(`Missing translation "${key}" in ${locale}.`);
    },
  });
}

export type SiteI18n = ReturnType<typeof createSiteI18n>;

/** A new manager for one page, in `locale` and ready to translate. */
export async function pageI18n(locale: Locale): Promise<SiteI18n> {
  const i18n = createSiteI18n();
  await i18n.init({ locale });
  return i18n;
}
