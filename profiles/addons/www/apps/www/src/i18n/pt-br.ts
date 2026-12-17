import type { en } from "./en";

/** Brazilian Portuguese, translated from en.ts: written for Brazil, not word for word. */
export const ptBR = {
  "meta.title": "{{name}}",
  "meta.description": "{{description}}",
  "meta.notFoundTitle": "Página não encontrada · {{name}}",

  skip: "Pular para o conteúdo",
  "header.home": "{{name}}, início",
  "nav.label": "Principal",
  "nav.source": "Código",

  "home.title": "{{name}}",
  "home.lede": "{{description}}",
  "home.cta": "Ver o código",

  "notFound.title": "Página não encontrada",
  "notFound.body": "O endereço pode estar errado, ou a página mudou de lugar.",
  "notFound.home": "Ir para o início",

  "footer.rights": "© {year} {{holder}}.",
  "footer.language": "Idioma",
} as const satisfies Record<keyof typeof en, string>;
