export interface Ogp {
  title?: string;
  description?: string;
  image?: string;
  siteName?: string;
  publishedAt?: string;
}

const USER_AGENT = "Mozilla/5.0 (compatible; OGP fetcher)";
const TIMEOUT_MS = 10_000;

/** ドメインごとの表示名。OGP の site_name より優先する */
const SITE_NAMES: Record<string, string> = {
  "note.com": "note",
  "zenn.dev": "Zenn",
  "qiita.com": "Qiita",
};

const decodeEntities = (text: string) =>
  text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(Number.parseInt(dec, 10)),
    )
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");

/** <meta> タグを property / name をキーにした Map にする */
const parseMetaTags = (html: string) => {
  const metas = new Map<string, string>();
  for (const [tag] of html.matchAll(/<meta\s[^>]*>/gi)) {
    const attrs = new Map<string, string>();
    for (const [, key, value] of tag.matchAll(/([a-z:-]+)\s*=\s*"([^"]*)"/gi)) {
      attrs.set(key.toLowerCase(), value);
    }
    const key = attrs.get("property") ?? attrs.get("name");
    const content = attrs.get("content");
    if (key && content !== undefined && !metas.has(key)) {
      metas.set(key, decodeEntities(content));
    }
  }
  return metas;
};

/**
 * 公開日を探す。OGP の article:published_time → JSON-LD の datePublished
 * → ページ内データの publishedAt / published_at（Zenn など）の順に見る
 */
const findPublishedAt = (html: string, metas: Map<string, string>) =>
  metas.get("article:published_time") ??
  html.match(/"datePublished"\s*:\s*"([^"]+)"/)?.[1] ??
  html.match(/"published_?[aA]t"\s*:\s*"([^"]+)"/)?.[1];

/** サイトごとに付く余計な文字（note の「｜著者名」など）を落とす */
const cleanTitle = (title: string, host: string) =>
  host === "note.com" ? title.replace(/｜[^｜]+$/, "") : title;

export const fetchOgp = async (url: string): Promise<Ogp> => {
  const host = new URL(url).hostname.replace(/^www\./, "");
  const res = await fetch(url, {
    headers: { "user-agent": USER_AGENT },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`OGP の取得に失敗しました（${res.status}）: ${url}`);
  }
  const html = await res.text();
  const metas = parseMetaTags(html);
  const rawTitle =
    metas.get("og:title") ??
    metas.get("twitter:title") ??
    html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1];

  return {
    title: rawTitle ? cleanTitle(decodeEntities(rawTitle), host) : undefined,
    description: metas.get("og:description") ?? metas.get("description"),
    image: metas.get("og:image") ?? metas.get("twitter:image"),
    siteName: SITE_NAMES[host] ?? metas.get("og:site_name") ?? host,
    publishedAt: findPublishedAt(html, metas),
  };
};

/**
 * 画像が実際に取得できるか確かめる。
 * サムネイルはビルド時にダウンロードして最適化するので、取れない画像を渡すとビルドが止まる
 */
export const isImageAvailable = async (url: string) => {
  try {
    const res = await fetch(url, {
      headers: { "user-agent": USER_AGENT },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    await res.body?.cancel();
    return (
      res.ok && (res.headers.get("content-type") ?? "").startsWith("image/")
    );
  } catch {
    return false;
  }
};
