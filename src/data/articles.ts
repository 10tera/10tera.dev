/**
 * 外部サイトに書いた記事の一覧。
 * URL を足すだけで、ビルド時に OGP（タイトル・説明・画像・公開日）を取りにいく。
 * OGP がうまく取れない記事は、title や publishedAt を手で書くとそちらが優先される。
 */
export interface ArticleSource {
  url: string;
  title?: string;
  description?: string;
  image?: string;
  siteName?: string;
  /** ISO 8601 形式（例: 2026-12-20） */
  publishedAt?: string;
}

export const articles: ArticleSource[] = [
  { url: "https://note.com/10tera/n/n7178a7eb454c" },
  { url: "https://zenn.dev/10tera/articles/5d0109142be96c" },
  { url: "https://zenn.dev/10tera/articles/fa82f0617ecf1b" },
  {
    url: "https://speakerdeck.com/10tera/subpath-importsdeshi-merumotukusheng-huo",
  },
];
