import type { APIRoute } from "astro";

import { LOCALES } from "../../i18n";
import { absolute } from "../../lib/addresses";
import { securityTxt } from "../../lib/well-known";
import { SITE } from "../../site";

export const GET: APIRoute = () =>
  new Response(securityTxt(SITE.securityContact, absolute("/.well-known/security.txt"), LOCALES, new Date()), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
