---
status: DRAFT
last_updated: 2026-12-17
scope: The public website in `apps/www`: its audience, decisions, pages, languages, content, and delivery.
---

# Website

The public website presents {{name}} at <https://{{domain}}>. It lives in [`apps/www`](../../apps/www), and follows the [website guidelines](../guidelines/website.md); this document records what this site is, and any exception it takes to them.

<!--
How to use this file. Delete this comment once the sections are filled in.

- Write who the site is for and what it must make them do, then the decisions that follow from it, each with its reason and the alternatives rejected.
- A rule every site follows belongs in the guidelines, not here. Record here only what is this site's: its pages, its copy rules, its look, and its exceptions.
- Move the status to APPROVED once the maintainer approves the design and the copy, and to IMPLEMENTED once the site matches it.
-->

## Audience

<!-- Who reads the site, what they already know, and what they should do after reading it, such as install, request a quote, or sign up. -->

## Decisions

<!-- What this site decided and why, with the alternatives rejected, such as its languages, its one visual effect, or analytics. Each exception to the guidelines is listed here, as docs/guidelines/documentation.md describes. -->

## Pages

| Path      | Page                                                                     |
| --------- | ------------------------------------------------------------------------ |
| `/`       | The home page, in English.                                               |
| `/pt-BR/` | The home page, in Portuguese.                                            |
| any other | The 404 page of the path's language: `/pt-BR/…` gets the Portuguese one. |

<!-- Each page's sections, in order, with what each one says and why it is there. -->

## Copy

<!-- Which language is the source, who approves the copy, and where each claim comes from, such as a document in docs/ or the latest release. -->

## Look

<!-- The brand's colors, type, and imagery as this site applies them, with a link to docs/guidelines/brand.md, and the effects it uses and where each is allowed. -->

## Delivery

<!-- The domain, how `www` is redirected, and how the site is deployed: by hand with `pnpm --filter @<scope>/www deploy`, or by Cloudflare's Git integration on every push to `main`. -->
