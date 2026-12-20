import type { APIRoute } from "astro";

import { faviconSvg, svgToPng } from "@/lib/icons";

/** iOS のホーム画面に追加したときのアイコン */
export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await svgToPng(faviconSvg(), 180)), {
    headers: { "Content-Type": "image/png" },
  });
