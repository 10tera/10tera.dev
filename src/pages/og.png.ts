import type { APIRoute } from "astro";

import { ogImageSvg, svgToPng } from "@/lib/icons";

/** SNS でシェアされたときのサムネイル（1200×630） */
export const GET: APIRoute = async () =>
  new Response(new Uint8Array(await svgToPng(ogImageSvg())), {
    headers: { "Content-Type": "image/png" },
  });
