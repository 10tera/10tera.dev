import { defineCollection } from "astro:content";
import { z } from "astro/zod";

import { articles as articleSources } from "@/data/articles";
import { fetchOgp, isImageAvailable, type Ogp } from "@/lib/ogp";

const articles = defineCollection({
  // ビルド時に各記事の OGP を取りにいく。取れなかった記事も URL だけで一覧に出す
  loader: async () =>
    Promise.all(
      articleSources.map(async (source) => {
        let ogp: Ogp = {};
        try {
          ogp = await fetchOgp(source.url);
        } catch (error) {
          console.warn(`[articles] ${String(error)}`);
        }
        let image = source.image ?? ogp.image;
        if (image && !(await isImageAvailable(image))) {
          console.warn(`[articles] サムネイルを取得できませんでした: ${image}`);
          image = undefined;
        }
        return {
          id: source.url,
          url: source.url,
          title: source.title ?? ogp.title ?? source.url,
          description: source.description ?? ogp.description,
          image,
          siteName:
            source.siteName ?? ogp.siteName ?? new URL(source.url).hostname,
          publishedAt: source.publishedAt ?? ogp.publishedAt,
        };
      }),
    ),
  schema: z.object({
    url: z.url(),
    title: z.string(),
    description: z.string().optional(),
    image: z.url().optional(),
    siteName: z.string(),
    publishedAt: z.coerce.date().optional(),
  }),
});

export const collections = { articles };
