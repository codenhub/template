import type { APIRoute } from "astro";
import sharp from "sharp";

import favicon from "../assets/favicon.svg?raw";

/**
 * The home-screen icon on iPhones and iPads, which some chat apps also show beside a link: Apple's devices take no SVG
 * icon, and look for this one at the root. It is drawn from the favicon, so it changes with it. iOS fills a
 * transparent area with black and rounds the corners, so the mark sits on white with a margin.
 */
const SIZE = 180;
const MARK = 140;

export const GET: APIRoute = async () => {
  const svg = Buffer.from(favicon);
  // Rasterize at the mark's size, not the SVG's own, which may be a few pixels wide.
  const { width = MARK } = await sharp(svg).metadata();
  const margin = (SIZE - MARK) / 2;
  const png = await sharp(svg, { density: (72 * MARK) / width })
    .resize(MARK, MARK, { fit: "contain", background: "#ffffff" })
    .flatten({ background: "#ffffff" })
    .extend({ top: margin, bottom: margin, left: margin, right: margin, background: "#ffffff" })
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
