import type { APIRoute } from "astro";

import { localizedPage } from "../lib/addresses";
import { sitemapXml } from "../lib/well-known";
import { PAGES } from "../routes";

export const GET: APIRoute = () =>
  new Response(sitemapXml(Object.values(PAGES).map(localizedPage)), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
