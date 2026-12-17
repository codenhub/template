/**
 * English, the source every other language translates. A key is a dotted name for where the text appears;
 * `{name}` is a value the page fills in.
 */
export const en = {
  "meta.title": "{{name}}",
  "meta.description": "{{description}}",
  "meta.notFoundTitle": "Page not found · {{name}}",

  skip: "Skip to content",
  "header.home": "{{name}}, home",
  "nav.label": "Main",
  "nav.source": "Source",

  "home.title": "{{name}}",
  "home.lede": "{{description}}",
  "home.cta": "See the source",

  "notFound.title": "Page not found",
  "notFound.body": "The address may be mistyped, or the page may have moved.",
  "notFound.home": "Go to the home page",

  "footer.rights": "© {year} {{holder}}.",
  "footer.language": "Language",
} as const;
