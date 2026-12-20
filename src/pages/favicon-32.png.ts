import type { APIRoute } from "astro";

import { faviconSvg, svgToPng } from "@/lib/icons";

/** SVG の favicon に対応していないブラウザ向け */
export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await svgToPng(faviconSvg(), 32)), {
    headers: { "Content-Type": "image/png" },
  });
