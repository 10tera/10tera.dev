/**
 * 粒子で描く抽象画の点を計算する。
 * シード固定の擬似乱数を使うので、何度ビルドしても同じ絵になる。
 * トップの絵・favicon・OGP 画像で同じ計算を使い回す。
 */
export type Tone = "ink" | "accent" | "rust" | "ochre";

export interface Dot {
  x: number;
  y: number;
  r: number;
  tone: Tone;
  opacity: number;
}

export const COLORS: Record<Tone, string> = {
  ink: "#1c1b19",
  accent: "#2b3a67",
  rust: "#b5523b",
  ochre: "#d9a441",
};

export const PAPER = "#f6f3ec";

interface Options {
  /** 正方形の一辺。620 を基準に、位置と粒の大きさを比例させる */
  size?: number;
  /** 流れる帯の粒の数 */
  flowCount?: number;
  /** 右上のかたまりの粒の数 */
  clusterCount?: number;
  /** 粒の大きさの倍率（小さく描くときに粒を太らせる） */
  radiusScale?: number;
  seed?: number;
}

const BASE = 620;

const createRandom = (seed: number) => {
  let state = seed;
  // 線形合同法
  const random = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
  // Box-Muller 法で正規分布の乱数を作る
  const gauss = () =>
    Math.sqrt(-2 * Math.log(random() + 1e-9)) *
    Math.cos(2 * Math.PI * random());
  return { random, gauss };
};

export const generateParticles = ({
  size = BASE,
  flowCount = 900,
  clusterCount = 320,
  radiusScale = 1,
  seed = 20261220,
}: Options = {}): Dot[] => {
  const { random, gauss } = createRandom(seed);
  const k = size / BASE;
  const dots: Dot[] = [];

  // 流れる帯：曲線に沿って、中央ほど広がるように散らす
  for (let i = 0; i < flowCount; i++) {
    const t = random();
    const cx = 40 + 540 * t;
    const cy = 330 + 150 * Math.sin(t * Math.PI * 1.6);
    const spread = 14 + 70 * Math.sin(Math.PI * t);
    const tone = random();
    dots.push({
      x: (cx + gauss() * spread * 0.6) * k,
      y: (cy + gauss() * spread) * k,
      r: (0.7 + random() * 1.9) * k * radiusScale,
      tone: tone < 0.08 ? "rust" : tone < 0.2 ? "accent" : "ink",
      opacity: 0.35 + random() * 0.55,
    });
  }

  // 右上の光のかたまり
  for (let i = 0; i < clusterCount; i++) {
    dots.push({
      x: (430 + gauss() * 42) * k,
      y: (170 + gauss() * 42) * k,
      r: (0.8 + random() * 2.2) * k * radiusScale,
      tone: random() < 0.7 ? "accent" : "ochre",
      opacity: 0.45 + random() * 0.5,
    });
  }

  return dots;
};

const round = (value: number) => Math.round(value * 10) / 10;

/** 点の配列を <circle> 要素の文字列にする（画像生成用） */
export const dotsToSvg = (dots: Dot[]) =>
  dots
    .map(
      (dot) =>
        `<circle cx="${round(dot.x)}" cy="${round(dot.y)}" r="${round(dot.r)}" fill="${COLORS[dot.tone]}" fill-opacity="${dot.opacity.toFixed(2)}"/>`,
    )
    .join("");
