import sharp from "sharp";

import { dotsToSvg, generateParticles, PAPER } from "@/lib/particles";

/**
 * favicon 用の SVG。小さく表示しても絵が分かるよう、
 * 粒を減らして太らせ、かたまりと帯を枠いっぱいに寄せる。
 */
export const faviconSvg = () => {
  const size = 64;
  const dots = generateParticles({
    size,
    flowCount: 34,
    clusterCount: 22,
    radiusScale: 9,
    seed: 11,
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="14" fill="${PAPER}"/><g transform="translate(-2 2)">${dotsToSvg(dots)}</g></svg>`;
};

/** OGP 画像用の SVG（1200×630）。トップの絵を中央に置く */
export const ogImageSvg = () => {
  const width = 1200;
  const height = 630;
  const artSize = 560;
  const dots = generateParticles({ size: artSize, radiusScale: 1.2 });
  const x = (width - artSize) / 2;
  // 粒は計算上の枠より少し下にはみ出すので、上寄せにする
  const y = 12;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="${PAPER}"/><g transform="translate(${x} ${y})">${dotsToSvg(dots)}</g></svg>`;
};

export const svgToPng = (svg: string, size?: number) => {
  const image = sharp(Buffer.from(svg));
  return (size ? image.resize(size, size) : image).png().toBuffer();
};
