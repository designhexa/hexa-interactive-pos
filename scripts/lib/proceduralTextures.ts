import { encodePNG } from './png';

/* Seamlessly tiling value-noise, so UV repeats never show a seam. */
function hash(x: number, y: number, seed: number) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const smooth = (t: number) => t * t * (3 - 2 * t);

function tileNoise(u: number, v: number, fx: number, fy: number, seed: number) {
  const x = u * fx;
  const y = v * fy;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = smooth(x - x0);
  const ty = smooth(y - y0);
  const w = (n: number, f: number) => ((n % f) + f) % f;
  const a = hash(w(x0, fx), w(y0, fy), seed);
  const b = hash(w(x0 + 1, fx), w(y0, fy), seed);
  const c = hash(w(x0, fx), w(y0 + 1, fy), seed);
  const d = hash(w(x0 + 1, fx), w(y0 + 1, fy), seed);
  return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
}

function fbm(u: number, v: number, fx: number, fy: number, seed: number, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += amp * tileNoise(u, v, fx * 2 ** o, fy * 2 ** o, seed + o * 17);
    norm += amp;
    amp *= 0.5;
  }
  return sum / norm;
}

type Height = (u: number, v: number) => number;

function toNormalMap(size: number, h: Height, strength: number): Uint8Array {
  const out = new Uint8Array(size * size * 3);
  const e = 1 / size;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const dx = (h(u + e, v) - h(u - e, v)) * strength;
      const dy = (h(u, v + e) - h(u, v - e)) * strength;
      const len = Math.hypot(dx, dy, 1);
      out.set([((-dx / len) * 0.5 + 0.5) * 255, ((-dy / len) * 0.5 + 0.5) * 255, ((1 / len) * 0.5 + 0.5) * 255], (y * size + x) * 3);
    }
  return out;
}

/** Baked-pastry crust: flaky laminated streaks (stretched along U) + blistering. Height in 0..1. */
const crustHeight: Height = (u, v) => {
  const layers = fbm(u, v, 4, 9, 7, 3); // soft lamination bands
  const flakes = fbm(u, v, 18, 18, 31, 3); // crisp flaky specks
  const blister = fbm(u, v, 8, 8, 91, 4); // oven blistering
  return layers * 0.25 + flakes * 0.4 + blister * 0.35;
};

/** Albedo detail: near-neutral grey so the configurator's tint (material.color) still drives the hue. */
function crustAlbedo(size: number) {
  const out = new Uint8Array(size * size * 3);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const h = crustHeight(u, v);
      const toasted = fbm(u, v, 5, 5, 3, 3); // uneven browning
      const g = Math.min(1, 0.62 + 0.3 * h + 0.2 * toasted);
      out.set([g * 255, g * 0.96 * 255, g * 0.9 * 255], (y * size + x) * 3);
    }
  return out;
}

const iceHeight: Height = (u, v) => fbm(u, v, 6, 6, 5, 4) * 0.7 + fbm(u, v, 2, 2, 8, 2) * 0.3;

export interface BakedTextures {
  crustAlbedo: Uint8Array;
  crustNormal: Uint8Array;
  iceNormal: Uint8Array;
}

export function bakeTextures(size = 256): BakedTextures {
  return {
    crustAlbedo: encodePNG(size, size, crustAlbedo(size)),
    crustNormal: encodePNG(size, size, toNormalMap(size, crustHeight, 1.7)),
    iceNormal: encodePNG(128, 128, toNormalMap(128, iceHeight, 1.6)),
  };
}
