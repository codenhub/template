import type { APIRoute } from "astro";

import { absolute } from "../lib/addresses";
import { robotsTxt } from "../lib/well-known";

export const GET: APIRoute = () =>
  new Response(robotsTxt(absolute("/sitemap.xml")), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
