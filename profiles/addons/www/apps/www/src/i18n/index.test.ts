import { describe, expect, it, vi } from "vitest";

import { createSiteI18n, DEFAULT_LOCALE, LOCALES, pageI18n, routing, type MessageKey } from "./index";

/** A message's arguments, such as `year` in "© {year}". */
const argumentsOf = (text: string) => [...text.matchAll(/\{(\w+)/g)].map((match) => match[1]).toSorted();

describe("dictionaries", () => {
  const i18n = createSiteI18n();

  // The type check already refuses a missing key; this catches what a cast would hide.
  it.each(LOCALES)("%s has exactly the default language's keys", async (locale) => {
    const source = Object.keys(await i18n.loadLocale(DEFAULT_LOCALE)).toSorted();
    expect(Object.keys(await i18n.loadLocale(locale)).toSorted()).toEqual(source);
  });

  it.each(LOCALES)("%s has no empty text", async (locale) => {
    const empty = Object.entries(await i18n.loadLocale(locale)).filter(([, text]) => text.trim() === "");
    expect(empty).toEqual([]);
  });

  it.each(LOCALES)("%s asks for the same values as the default language", async (locale) => {
    const source: Readonly<Record<string, string>> = await i18n.loadLocale(DEFAULT_LOCALE);
    const dictionary: Readonly<Record<string, string>> = await i18n.loadLocale(locale);
    for (const [key, text] of Object.entries(source)) {
      expect([key, argumentsOf(dictionary[key] ?? "")]).toEqual([key, argumentsOf(text)]);
    }
  });

  it.each(LOCALES)("%s has only valid messages", async (locale) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const page = await pageI18n(locale);
    for (const key of Object.keys(await page.loadLocale(locale))) {
      page.t(key as MessageKey);
    }
    const invalid = warn.mock.calls.filter(([text]) => String(text).startsWith("[I18n] Invalid message"));
    warn.mockRestore();
    expect(invalid).toEqual([]);
  });
});

describe("pageI18n", () => {
  it("translates in the page's language, with its values filled", async () => {
    expect((await pageI18n("pt-BR")).t("notFound.home")).toBe("Ir para o início");
    expect((await pageI18n("en")).t("footer.rights", { year: 2030 })).toMatch(/^© 2030 /);
  });

  it("fails on a key no dictionary has", async () => {
    const i18n = await pageI18n("en");
    expect(() => i18n.t("nope" as MessageKey)).toThrow(/Missing translation "nope"/);
  });
});

describe("routing", () => {
  it("puts the default language at the root and every other one under its prefix", () => {
    expect(routing.localizeAll("/").map(({ locale, pathname }) => [locale, pathname])).toEqual([
      ["en", "/"],
      ["pt-BR", "/pt-BR/"],
    ]);
  });
});
