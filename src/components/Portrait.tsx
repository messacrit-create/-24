import { memo, useMemo } from 'react';
import { mulberry32 } from '../game/data';
import type { PixelLook } from '../game/visitors';

/* Пиксельные портреты 64×64: каждый посетитель собирается из прямоугольников по сетке */
export type R = [number, number, number, number, string];

export const Rects = memo(function Rects({ rs }: { rs: R[] }) {
  return <>{rs.map((r, i) => <rect key={i} x={r[0]} y={r[1]} width={r[2]} height={r[3]} fill={r[4]} />)}</>;
});

export const OUT = '#0a070c';

const SKINS = [
  { base: '#c99a7c', shade: '#96695a', hi: '#e2bc9c', deep: '#5c3840' },
  { base: '#c0846c', shade: '#8e5650', hi: '#d8a488', deep: '#562e36' },
  { base: '#bca678', shade: '#8a7858', hi: '#d6c498', deep: '#4c4438' },
  { base: '#bcc0b0', shade: '#889088', hi: '#d8dccc', deep: '#465052' },
  { base: '#9ea496', shade: '#707a72', hi: '#bcc2b2', deep: '#3a4444' },
  { base: '#a67858', shade: '#785040', hi: '#c2967a', deep: '#40262c' },
];
const HAIRS = [
  { base: '#1c181e', shade: '#0e0c12', hi: '#3a3440' },
  { base: '#3a2a22', shade: '#221814', hi: '#5a4234' },
  { base: '#6a4a30', shade: '#42301e', hi: '#8e6844' },
  { base: '#a08a58', shade: '#6e5e3c', hi: '#c4b078' },
  { base: '#8a3a22', shade: '#582416', hi: '#b45a34' },
  { base: '#7c7c78', shade: '#54545a', hi: '#a4a49c' },
  { base: '#b8b8ae', shade: '#84848a', hi: '#d8d8cc' },
];

function rgb(h: string): number[] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a: string, b: string, t: number): string {
  const A = rgb(a), B = rgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
const dark = (c: string, t = 0.42) => mix(c, '#140c1c', t);
const lite = (c: string, t = 0.28) => mix(c, '#dcecb4', t);

const HW_TOP = [6, 9, 10, 11, 12];
const JAW_M = [13, 13, 13, 13, 12, 12, 11, 10, 8, 6];
const JAW_F = [13, 13, 12, 12, 11, 10, 9, 7, 5, 3];
const JAW_OLD = [13, 13, 13, 13, 13, 12, 11, 10, 9, 6];

export function buildPortrait(L: PixelLook): { rs: R[]; blink: R[] } {
  const rs: R[] = [];
  const post: R[] = [];
  const p = (x: number, y: number, w: number, h: number, c: string) => { if (w > 0 && h > 0) rs.push([x, y, w, h, c]); };
  const rnd = mulberry32(L.seed || 1);
  const S = SKINS[L.skin] ?? SKINS[0];
  const H = HAIRS[L.hairColor] ?? HAIRS[0];
  const jaw = L.sex === 'f' ? JAW_F : L.age === 'old' ? JAW_OLD : JAW_M;
  const hw = (y: number) => (y < 13 ? HW_TOP[Math.max(0, y - 8)] : y < 28 ? 13 : jaw[Math.min(9, y - 28)]);
  const C = { base: L.clothesColor, shade: dark(L.clothesColor), hi: lite(L.clothesColor, 0.2), acc: L.accent };
  const K = { base: L.hatColor, shade: dark(L.hatColor, 0.4), hi: lite(L.hatColor, 0.22) };
  const has = (e: string) => (L.extras as string[]).includes(e);
  const W = '#deded4';
  const GOLD = '#f0b428';

  /* ---------- тело ---------- */
  const bx = (y: number) => (y <= 43 ? 20 : y === 44 ? 15 : y === 45 ? 11 : y === 46 ? 8 : y === 47 ? 6 : y <= 49 ? 5 : 4);
  p(19, 42, 26, 1, OUT);
  for (let y = 43; y < 64; y++) p(bx(y) - 1, y, 66 - 2 * bx(y), 1, OUT);
  for (let y = 43; y < 64; y++) {
    const x0 = bx(y);
    p(x0, y, 64 - 2 * x0, 1, C.base);
    if (y >= 45) { p(44, y, 20 - x0, 1, C.shade); if (y % 2 === 0) p(43, y, 1, 1, C.shade); }
  }
  p(12, 45, 8, 1, C.hi); p(9, 46, 6, 1, C.hi);

  /* ---------- шея ---------- */
  p(26, 38, 1, 5, OUT); p(37, 38, 1, 5, OUT);
  p(27, 37, 10, 7, S.shade); p(27, 40, 3, 4, S.base);

  /* ---------- одежда ---------- */
  const vh = (y: number) => Math.max(0, Math.round(5 * (1 - (y - 44) / 14)));
  const vneck = (inner: string, lapel: string) => {
    for (let y = 43; y <= 58; y++) {
      const h = vh(Math.max(44, y));
      if (h > 0) p(32 - h, y, 2 * h, 1, inner);
      p(32 - h - 2, y, 2, 1, lapel); p(32 + h, y, 2, 1, lapel);
    }
    p(32, 59, 1, 5, lapel);
  };
  switch (L.clothes) {
    case 'coat':
      vneck(C.acc, dark(C.base, 0.3));
      p(29, 60, 1, 1, lite(C.base, 0.5)); p(29, 63, 1, 1, lite(C.base, 0.5));
      break;
    case 'suit':
      vneck('#c8c8bc', dark(C.base, 0.3));
      p(30, 44, 4, 2, C.acc); p(31, 46, 2, 11, C.acc); p(32, 46, 1, 11, dark(C.acc, 0.3));
      break;
    case 'whitecoat':
      vneck('#3a4a52', '#98a29a');
      p(40, 55, 8, 1, '#88928a'); p(40, 55, 1, 7, '#88928a'); p(47, 55, 1, 7, '#88928a'); p(42, 52, 1, 3, '#2a3a8c'); p(44, 52, 1, 3, '#a01c1c');
      break;
    case 'leather':
      vneck(C.acc, lite(C.base, 0.14));
      p(10, 48, 1, 9, lite(C.base, 0.3)); p(16, 45, 5, 1, lite(C.base, 0.3)); p(22, 50, 1, 6, lite(C.base, 0.2));
      for (let y = 50; y < 64; y += 2) p(33, y, 1, 1, '#a8a8a0');
      break;
    case 'vatnik':
      p(24, 42, 16, 3, dark(C.base, 0.25)); p(23, 42, 1, 3, OUT); p(40, 42, 1, 3, OUT);
      for (let x = 9; x <= 54; x += 6) p(x, 47, 1, 17, C.shade);
      p(32, 45, 1, 19, dark(C.base, 0.55)); p(30, 48, 1, 1, '#16161a'); p(30, 54, 1, 1, '#16161a'); p(30, 60, 1, 1, '#16161a');
      break;
    case 'tracksuit':
      p(23, 40, 1, 4, OUT); p(40, 40, 1, 4, OUT); p(24, 39, 16, 1, OUT);
      p(24, 40, 16, 4, C.base); p(24, 40, 16, 1, W); p(34, 41, 6, 3, C.shade);
      p(32, 44, 1, 20, '#c8c8c0');
      p(7, 49, 1, 15, W); p(9, 48, 1, 16, W); p(11, 47, 1, 17, W);
      p(52, 47, 1, 17, W); p(54, 48, 1, 16, W); p(56, 49, 1, 15, W);
      p(37, 51, 4, 1, W); p(38, 50, 2, 1, W);
      break;
    case 'uniform':
      p(25, 42, 14, 3, dark(C.base, 0.3)); p(25, 43, 3, 2, '#a01818'); p(36, 43, 3, 2, '#a01818');
      p(8, 46, 10, 2, '#a01818'); p(46, 46, 10, 2, '#701010'); p(12, 46, 1, 1, GOLD); p(15, 46, 1, 1, GOLD); p(50, 46, 1, 1, GOLD); p(53, 46, 1, 1, GOLD);
      p(31, 45, 2, 5, '#16161e');
      for (let k = 0; k < 4; k++) p(32, 51 + k * 3, 1, 1, GOLD);
      p(18, 50, 1, 14, dark(C.base, 0.3));
      break;
    case 'sweater':
      p(25, 38, 1, 6, OUT); p(38, 38, 1, 6, OUT); p(26, 37, 12, 1, OUT);
      p(26, 38, 12, 6, C.base); p(26, 39, 12, 1, C.shade); p(26, 41, 12, 1, C.shade); p(33, 38, 5, 6, C.shade);
      for (let x = 6; x <= 57; x += 2) { p(x, 51 + ((x >> 1) & 1), 1, 1, C.acc); p(x, 55, 1, 1, C.acc); }
      p(5, 49, 54, 1, dark(C.base, 0.25)); p(5, 57, 54, 1, dark(C.base, 0.25));
      break;
    case 'raincoat':
      p(22, 41, 20, 3, C.base); p(21, 41, 1, 3, OUT); p(42, 41, 1, 3, OUT);
      p(10, 48, 1, 11, C.hi); p(20, 46, 1, 7, C.hi); p(50, 50, 1, 9, lite(C.shade, 0.2));
      p(32, 44, 1, 20, dark(C.base, 0.45)); p(30, 48, 1, 1, '#4a3a08'); p(30, 54, 1, 1, '#4a3a08'); p(30, 60, 1, 1, '#4a3a08');
      break;
    case 'shawl':
      for (let y = 46; y < 64; y += 2) for (let x = bx(y) + ((y >> 1) & 1) * 2; x < 64 - bx(y); x += 4) p(x, y, 1, 1, C.acc);
      for (let i = 0; i < 9; i++) { p(31 - i * 2, 45 + i * 2, 2, 2, dark(C.base, 0.35)); p(32 + i * 2, 45 + i * 2, 2, 2, dark(C.base, 0.5)); }
      p(31, 46, 2, 2, GOLD);
      for (let x = 5; x < 59; x += 2) p(x, 63, 1, 1, OUT);
      break;
  }

  /* ---------- голова ---------- */
  p(32 - hw(8), 7, 2 * hw(8), 1, OUT);
  for (let y = 8; y <= 37; y++) p(32 - hw(y) - 1, y, 2 * hw(y) + 2, 1, OUT);
  p(32 - hw(37), 38, 2 * hw(37), 1, OUT);
  for (let y = 8; y <= 37; y++) {
    const h = hw(y);
    p(32 - h, y, 2 * h, 1, S.base);
    const sw = Math.min(5, h - 3);
    if (y >= 10) { p(32 + h - sw, y, sw, 1, S.shade); if (y % 2 === 0) p(32 + h - sw - 1, y, 1, 1, S.shade); }
    if (y >= 12 && y <= 27) p(32 - h, y, y % 2 ? 2 : 1, 1, S.hi);
  }
  p(32 - hw(36) + 1, 36, 2 * hw(36) - 2, 1, S.shade); p(32 - hw(37), 37, 2 * hw(37), 1, S.shade);
  // уши
  p(16, 20, 1, 7, OUT); p(17, 19, 2, 1, OUT); p(17, 27, 2, 1, OUT); p(17, 20, 2, 7, S.base); p(18, 22, 1, 3, S.shade);
  p(47, 20, 1, 7, OUT); p(45, 19, 2, 1, OUT); p(45, 27, 2, 1, OUT); p(45, 20, 2, 7, S.shade); p(45, 22, 1, 3, S.deep);

  /* ---------- волосы ---------- */
  const capH = (y: number) => (y <= 6 ? 8 : y === 7 ? 10 : hw(Math.max(9, y)) + 1);
  const hairCap = (y0: number, y1: number) => {
    p(32 - capH(y0) + 1, y0 - 1, 2 * capH(y0) - 2, 1, OUT);
    for (let y = y0; y <= y1; y++) {
      const h = capH(y);
      p(32 - h - 1, y, 2 * h + 2, 1, OUT);
      p(32 - h, y, 2 * h, 1, H.base);
      p(35, y, h - 3, 1, H.shade);
    }
    p(24, y0 + 1, 6, 1, H.hi); p(22, y0 + 3, 3, 1, H.hi);
  };
  switch (L.hair) {
    case 'short':
      hairCap(6, 12); p(19, 13, 2, 5, H.base); p(43, 13, 2, 5, H.shade); p(22 + Math.floor(rnd() * 8), 13, 4, 1, H.base);
      break;
    case 'curly':
      hairCap(5, 13);
      for (let i = 0; i < 9; i++) p(18 + i * 3, 4 + (i % 2), 3, 2, i > 5 ? H.shade : H.base);
      for (let i = 0; i < 5; i++) { p(16 + (i % 2), 11 + i * 3, 3, 3, H.base); p(45 - (i % 2), 11 + i * 3, 3, 3, H.shade); }
      break;
    case 'bald':
      p(25, 9, 5, 1, S.hi); p(24, 10, 2, 1, S.hi);
      if (L.age !== 'young') { p(19, 15, 1, 6, H.base); p(44, 15, 1, 6, H.shade); }
      break;
    case 'sides':
      p(25, 9, 5, 1, S.hi); p(17, 13, 1, 8, OUT); p(46, 13, 1, 8, OUT);
      p(18, 12, 3, 10, H.base); p(43, 12, 3, 10, H.shade);
      break;
    case 'long':
    case 'bob': {
      const end = L.hair === 'long' ? 47 : 35;
      hairCap(5, 12);
      p(14, 10, 1, end - 10, OUT); p(49, 10, 1, end - 10, OUT); p(15, end, 5, 1, OUT); p(44, end, 5, 1, OUT);
      p(15, 10, 5, end - 10, H.base); p(44, 10, 5, end - 10, H.shade);
      p(16, 14, 1, end - 18, H.hi); p(31, 6, 1, 6, H.shade);
      break;
    }
    case 'bun':
      hairCap(6, 12);
      p(27, 0, 10, 1, OUT); p(26, 1, 1, 4, OUT); p(37, 1, 1, 4, OUT);
      p(27, 1, 10, 5, H.base); p(33, 1, 4, 5, H.shade); p(28, 2, 3, 1, H.hi);
      p(19, 13, 2, 4, H.base); p(43, 13, 2, 4, H.shade);
      break;
  }

  /* ---------- головные уборы ---------- */
  switch (L.hat) {
    case 'ushanka': {
      p(17, 1, 30, 1, OUT); p(15, 2, 34, 1, OUT); p(14, 3, 36, 11, OUT);
      p(17, 2, 30, 1, K.base); p(15, 3, 34, 10, K.base); p(37, 3, 12, 10, K.shade);
      p(15, 8, 34, 1, K.shade);
      for (let i = 0; i < 28; i++) p(15 + Math.floor(rnd() * 33), 3 + Math.floor(rnd() * 10), 1, 1, rnd() < 0.5 ? K.hi : K.shade);
      if (L.seed % 2 === 0) { p(31, 4, 2, 3, '#c81e1e'); p(30, 5, 4, 1, '#c81e1e'); }
      if (L.seed % 5 < 2) {
        p(13, 13, 1, 15, OUT); p(14, 13, 5, 15, K.base); p(14, 28, 5, 1, OUT);
        p(50, 13, 1, 15, OUT); p(45, 13, 5, 15, K.shade); p(45, 28, 5, 1, OUT);
      }
      p(19, 14, 26, 1, S.shade);
      break;
    }
    case 'kepka':
      p(19, 3, 26, 1, OUT); p(17, 4, 30, 1, OUT); p(16, 5, 32, 7, OUT); p(13, 12, 35, 3, OUT);
      p(19, 4, 26, 1, K.base); p(17, 5, 30, 7, K.base); p(36, 5, 11, 7, K.shade);
      p(26, 4, 1, 8, K.shade); p(37, 4, 1, 8, dark(K.base, 0.6)); p(31, 3, 2, 1, K.hi);
      p(14, 12, 33, 1, K.hi); p(14, 13, 33, 1, K.shade);
      p(19, 15, 26, 1, S.shade);
      break;
    case 'petushok':
      p(28, 0, 8, 1, OUT); p(26, 1, 12, 1, OUT); p(23, 2, 18, 2, OUT); p(20, 4, 24, 2, OUT); p(16, 6, 32, 8, OUT);
      p(28, 1, 8, 1, K.base); p(24, 2, 16, 2, K.base); p(21, 4, 22, 2, K.base); p(17, 6, 30, 7, K.base);
      p(17, 7, 30, 2, W); p(17, 10, 30, 1, C.acc); p(17, 11, 30, 2, K.shade);
      p(38, 2, 3, 2, K.shade); p(38, 4, 5, 2, K.shade); p(38, 6, 9, 1, K.shade); p(30, 1, 1, 5, K.shade);
      p(19, 14, 26, 1, S.shade);
      break;
    case 'platok': {
      p(22, 3, 20, 1, OUT); p(19, 4, 26, 1, OUT); p(16, 5, 32, 1, OUT); p(15, 6, 34, 8, OUT);
      p(22, 4, 20, 1, K.base); p(19, 5, 26, 1, K.base); p(16, 6, 32, 8, K.base); p(38, 6, 10, 8, K.shade);
      p(14, 14, 1, 25, OUT); p(15, 14, 5, 25, K.base); p(49, 14, 1, 25, OUT); p(44, 14, 5, 25, K.shade);
      p(19, 38, 1, 3, OUT); p(44, 38, 1, 3, OUT); p(20, 38, 24, 3, K.base); p(34, 38, 10, 3, K.shade);
      p(27, 40, 1, 8, OUT); p(36, 40, 1, 8, OUT); p(28, 48, 8, 1, OUT);
      p(28, 40, 8, 4, K.shade); p(28, 44, 3, 4, K.base); p(33, 44, 3, 4, K.shade);
      for (let i = 0; i < 14; i++) p(16 + Math.floor(rnd() * 31), 5 + Math.floor(rnd() * 8), 1, 1, C.acc);
      for (let i = 0; i < 6; i++) { p(15 + Math.floor(rnd() * 4), 16 + i * 4, 1, 1, C.acc); p(45 + Math.floor(rnd() * 4), 17 + i * 4, 1, 1, C.acc); }
      p(22, 14, 20, 1, H.base);
      break;
    }
    case 'hood':
      p(26, 0, 12, 1, OUT); p(22, 1, 20, 1, OUT); p(18, 2, 28, 2, OUT); p(15, 4, 34, 10, OUT);
      p(27, 0, 10, 1, K.base); p(23, 1, 18, 1, K.base); p(19, 2, 26, 2, K.base); p(16, 4, 32, 10, K.base);
      p(38, 2, 7, 2, K.shade); p(38, 4, 10, 10, K.shade); p(18, 5, 2, 8, K.hi);
      p(13, 14, 1, 30, OUT); p(14, 14, 6, 30, K.base); p(50, 14, 1, 30, OUT); p(44, 14, 6, 30, K.shade);
      post.push([20, 13, 24, 3, 'rgba(0,0,0,.5)'], [20, 16, 24, 3, 'rgba(0,0,0,.25)']);
      break;
    case 'beret':
      p(20, 2, 22, 1, OUT); p(17, 3, 28, 1, OUT); p(15, 4, 34, 8, OUT); p(31, 0, 4, 2, OUT);
      p(21, 3, 20, 1, K.base); p(16, 4, 32, 7, K.base); p(36, 4, 12, 7, K.shade); p(17, 11, 30, 1, K.shade);
      p(32, 0, 2, 3, K.shade); p(19, 5, 6, 1, K.hi);
      p(46, 5, 4, 1, OUT); p(50, 6, 1, 5, OUT); p(46, 11, 4, 1, OUT); p(46, 6, 4, 5, K.shade);
      p(19, 13, 26, 1, S.shade);
      break;
    case 'furazhka':
      p(14, 0, 36, 1, OUT); p(12, 1, 40, 6, OUT); p(15, 7, 34, 7, OUT);
      p(15, 1, 34, 1, K.hi); p(13, 2, 38, 4, K.base); p(16, 6, 32, 2, K.base); p(38, 2, 13, 4, K.shade); p(38, 6, 10, 2, K.shade);
      p(16, 8, 32, 3, '#a01818'); p(38, 8, 10, 3, '#701010');
      p(30, 4, 4, 5, GOLD); p(31, 5, 2, 2, '#a01818');
      p(16, 11, 32, 2, '#0e0e12'); p(20, 11, 8, 1, '#3a3a46');
      p(19, 14, 26, 1, S.shade);
      break;
    case 'nurse':
      p(19, 3, 26, 1, OUT); p(17, 4, 30, 9, OUT);
      p(19, 4, 26, 1, '#d8dcd0'); p(18, 5, 28, 7, '#d8dcd0'); p(38, 5, 8, 7, '#a4aca4');
      p(31, 6, 2, 5, '#c81e1e'); p(29, 8, 6, 1, '#c81e1e');
      p(20, 13, 24, 1, H.base);
      break;
    case 'shlyapa':
      p(21, 1, 22, 1, OUT); p(20, 2, 24, 8, OUT); p(11, 9, 42, 4, OUT);
      p(21, 2, 22, 8, K.base); p(30, 2, 4, 1, K.shade); p(36, 2, 7, 6, K.shade); p(21, 8, 22, 2, dark(K.base, 0.6));
      p(12, 10, 40, 2, K.base); p(34, 10, 18, 2, K.shade); p(13, 10, 10, 1, K.hi);
      post.push([19, 13, 26, 4, 'rgba(0,0,0,.45)'], [19, 17, 26, 2, 'rgba(0,0,0,.22)']);
      break;
  }

  /* ---------- лицо ---------- */
  if (L.age !== 'young' || L.eyes === 'tired' || L.eyes === 'dead') { p(23, 19, 7, 5, S.shade); p(34, 19, 7, 5, S.shade); }
  const EW = L.eyes === 'dead' ? '#98a298' : '#dcd8c4';
  const PUP = L.eyes === 'dead' ? '#ccd4cc' : '#16101a';
  const eye = (x: number) => {
    switch (L.eyes) {
      case 'wide': p(x, 19, 5, 1, OUT); p(x, 20, 5, 3, EW); p(x + 2, 21, 1, 1, PUP); break;
      case 'squint': p(x, 21, 5, 1, OUT); p(x + 1, 22, 3, 1, EW); p(x + 2, 22, 1, 1, PUP); break;
      case 'tired': p(x, 20, 5, 1, OUT); p(x, 21, 5, 1, S.deep); p(x, 22, 5, 1, EW); p(x + 2, 22, 2, 1, PUP); p(x, 24, 5, 1, S.deep); break;
      case 'shifty': p(x, 20, 5, 1, OUT); p(x, 21, 5, 2, EW); p(x + 3, 21, 2, 2, PUP); break;
      case 'dead': p(x, 20, 5, 1, OUT); p(x, 21, 5, 2, EW); p(x + 2, 21, 1, 1, PUP); break;
      default: p(x, 20, 5, 1, OUT); p(x, 21, 5, 2, EW); p(x + 2, 21, 2, 2, PUP);
    }
    if (L.age !== 'young' && L.eyes !== 'tired') p(x, 23, 5, 1, S.deep);
  };
  eye(24); eye(35);

  const BR = L.hairColor >= 5 ? H.shade : dark(H.base, 0.3);
  const brow = (x: number, innerRight: boolean) => {
    const inner = innerRight ? x + 3 : x;
    const outer = innerRight ? x : x + 3;
    if (L.brows === 'angry') { p(outer, 17, 4, 1, BR); p(inner, 18, 4, 1, BR); }
    else if (L.brows === 'sad') { p(outer, 18, 4, 1, BR); p(inner, 17, 4, 1, BR); }
    else if (L.brows === 'thick') p(x, 17, 7, 2, BR);
    else p(x, 18, 7, 1, BR);
  };
  brow(23, true); brow(34, false);

  // нос
  p(33, 22, 1, 6, S.shade); p(30, 28, 4, 1, S.shade); p(29, 28, 1, 1, S.deep); p(34, 28, 1, 1, S.deep); p(31, 26, 2, 2, S.hi);
  if (has('rednose')) { p(30, 24, 4, 4, '#b4504a'); p(31, 25, 2, 2, '#d06a5c'); }

  // щетина и борода
  if (L.facial === 'stubble') {
    for (let y = 29; y <= 37; y++) {
      for (let x = 32 - hw(y) + 1 + (y % 2); x < 32 + hw(y) - 1; x += 2) {
        if (y >= 31 && y <= 33 && x >= 27 && x <= 36) continue;
        p(x, y, 1, 1, 'rgba(18,12,20,.38)');
      }
    }
  }
  if (L.facial === 'beard' || L.facial === 'bigbeard') {
    for (let y = 28; y <= 37; y++) { const h = hw(y); p(32 - h, y, 2 * h, 1, H.base); p(35, y, h - 3, 1, H.shade); }
    const ext = L.facial === 'bigbeard' ? [10, 10, 9, 9, 8, 7, 6, 4] : [7, 6, 4];
    ext.forEach((h, i) => { p(32 - h - 1, 38 + i, 2 * h + 2, 1, OUT); p(32 - h, 38 + i, 2 * h, 1, H.base); p(35, 38 + i, h - 3, 1, H.shade); });
    p(32 - ext[ext.length - 1], 38 + ext.length, 2 * ext[ext.length - 1], 1, OUT);
    p(26, 34, 1, 3, H.hi); p(30, 36, 1, 3, H.hi);
  }

  // рот
  const LIP = L.sex === 'f' && L.age !== 'old' ? '#8e3044' : S.deep;
  switch (L.mouth) {
    case 'frown': p(29, 32, 6, 1, LIP); p(28, 33, 1, 1, LIP); p(35, 33, 1, 1, LIP); break;
    case 'smirk': p(28, 33, 5, 1, LIP); p(33, 32, 3, 1, LIP); p(36, 31, 1, 1, LIP); break;
    case 'open': p(28, 31, 8, 3, '#2a0e14'); p(29, 31, 6, 1, '#cfcab4'); break;
    case 'gold': p(28, 31, 8, 3, '#2a0e14'); p(29, 31, 6, 1, '#cfcab4'); p(32, 31, 1, 1, GOLD); break;
    default: p(28, 32, 8, 1, LIP); p(30, 33, 4, 1, S.shade);
  }
  if (L.facial === 'mustache' || L.facial === 'beard' || L.facial === 'bigbeard') {
    p(26, 30, 12, 2, H.base); p(33, 30, 5, 2, H.shade); p(25, 31, 1, 1, H.base); p(38, 31, 1, 1, H.shade);
  }

  /* ---------- детали ---------- */
  if (has('wrinkles')) { p(24, 15, 16, 1, S.shade); p(27, 28, 1, 3, S.shade); p(36, 28, 1, 3, S.deep); p(21, 22, 1, 1, S.shade); p(22, 30, 1, 3, S.shade); p(41, 30, 1, 3, S.deep); }
  if (has('blush')) { p(21, 26, 4, 2, 'rgba(210,90,90,.4)'); p(39, 26, 4, 2, 'rgba(210,90,90,.4)'); }
  if (has('bruise')) { p(34, 23, 7, 3, 'rgba(120,40,130,.55)'); p(35, 26, 5, 1, 'rgba(120,40,130,.4)'); }
  if (has('scar')) { p(38, 14, 1, 2, '#e09a90'); p(39, 16, 1, 3, '#e09a90'); p(40, 24, 1, 4, '#e09a90'); }
  if (has('mole')) p(26, 29, 1, 1, S.deep);
  if (has('bandage')) { p(19, 13, 26, 3, '#d4d0c0'); p(19, 15, 26, 1, '#a8a498'); p(37, 14, 3, 1, '#a01c1c'); }
  if (has('glasses')) {
    const G = '#15151c';
    p(22, 19, 9, 1, G); p(22, 24, 9, 1, G); p(22, 19, 1, 6, G); p(30, 19, 1, 6, G);
    p(33, 19, 9, 1, G); p(33, 24, 9, 1, G); p(33, 19, 1, 6, G); p(41, 19, 1, 6, G);
    p(31, 21, 2, 1, G); p(19, 20, 3, 1, G); p(42, 20, 3, 1, G);
    p(23, 20, 2, 1, 'rgba(230,250,230,.6)'); p(34, 20, 2, 1, 'rgba(230,250,230,.6)');
  }
  if (has('earring')) p(17, 27, 1, 2, GOLD);
  if (has('cig')) {
    p(36, 32, 6, 1, '#e4e0d0'); p(42, 32, 1, 1, '#ff7a20');
    p(43, 30, 1, 2, 'rgba(210,210,210,.45)'); p(44, 27, 1, 2, 'rgba(210,210,210,.35)'); p(43, 24, 1, 2, 'rgba(210,210,210,.25)');
  }
  // Финальный проход детализации: мелкие блики на ткани и прядях, разные для каждого посетителя.
  for (let i = 0; i < 12; i++) {
    const x = 8 + Math.floor(rnd() * 48);
    const y = 47 + Math.floor(rnd() * 15);
    if (x < 27 || x > 37) post.push([x, y, 1, 1, i % 4 === 0 ? C.hi : C.shade]);
  }
  if (L.hair !== 'bald') {
    for (let i = 0; i < 5; i++) {
      const x = 22 + Math.floor(rnd() * 20);
      const y = 6 + Math.floor(rnd() * 7);
      post.push([x, y, 1, 1, i % 2 === 0 ? H.hi : H.shade]);
    }
  }
  post.push([22, 27, 1, 1, 'rgba(255,220,190,.22)'], [41, 27, 1, 1, 'rgba(255,220,190,.18)']);
  rs.push(...post);

  // моргание (тот, кто «не моргает», — действительно не моргает)
  const blink: R[] = L.eyes === 'dead' ? [] : [
    [24, 20, 5, 3, S.base], [35, 20, 5, 3, S.shade], [24, 22, 5, 1, S.deep], [35, 22, 5, 1, S.deep],
  ];
  return { rs, blink };
}

export function PortraitG({ look }: { look: PixelLook }) {
  const { rs, blink } = useMemo(() => buildPortrait(look), [look]);
  return (
    <g className="px-bob">
      <Rects rs={rs} />
      {blink.length > 0 && <g className="px-blink"><Rects rs={blink} /></g>}
    </g>
  );
}

export function PortraitSvg({ look, className }: { look: PixelLook; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} shapeRendering="crispEdges" aria-hidden>
      <PortraitG look={look} />
    </svg>
  );
}

/* ---------- сущность: 72×88, дымящийся силуэт с белыми глазами ---------- */
function buildEntity(): { body: R[]; a: R[]; b: R[]; eyes: R[] } {
  const BLK = '#040406';
  const hwE = (y: number) =>
    y <= 4 ? 3 : y === 5 ? 5 : y === 6 ? 7 : y <= 8 ? 9 : y <= 27 ? 10 : y <= 31 ? 8
      : y <= 44 ? 8 + Math.round((y - 31) * 2) : Math.min(36, 34 + Math.round((y - 44) * 0.06));
  const body: R[] = [];
  for (let y = 4; y < 88; y++) body.push([36 - hwE(y), y, 2 * hwE(y), 1, BLK]);
  for (let y = 36; y < 88; y += 3) body.push([36 - hwE(y) + 4 + ((y * 7) % 11), y, 3, 1, '#0e0a18'], [36 + ((y * 5) % 13), y + 1, 2, 1, '#0c0a14']);
  const rnd = mulberry32(99);
  const frame = (): R[] => {
    const f: R[] = [];
    for (let y = 6; y < 87; y += 2) {
      const h = hwE(y);
      f.push([36 - h - 1 - Math.floor(rnd() * 3), y, 1 + Math.floor(rnd() * 2), 1, BLK]);
      f.push([36 + h + Math.floor(rnd() * 2), y + 1, 1 + Math.floor(rnd() * 2), 1, BLK]);
    }
    for (let i = 0; i < 3; i++) f.push([29 + Math.floor(rnd() * 14), Math.floor(rnd() * 3), 1, 2 + Math.floor(rnd() * 3), BLK]);
    f.push([20 + Math.floor(rnd() * 4), 30 + Math.floor(rnd() * 4), 1, 4, BLK], [48 + Math.floor(rnd() * 4), 29 + Math.floor(rnd() * 4), 1, 5, BLK]);
    return f;
  };
  const E = '#f4fff2';
  const eyes: R[] = [
    [25, 12, 10, 7, 'rgba(190,255,215,.10)'], [37, 12, 10, 7, 'rgba(190,255,215,.10)'],
    [27, 14, 3, 1, E], [27, 15, 6, 1, E], [29, 16, 5, 1, E], [32, 17, 2, 1, E],
    [42, 14, 3, 1, E], [39, 15, 6, 1, E], [38, 16, 5, 1, E], [38, 17, 2, 1, E],
  ];
  return { body, a: frame(), b: frame(), eyes };
}
const ENTITY = buildEntity();

export function EntityG() {
  return (
    <g>
      <Rects rs={ENTITY.body} />
      <g className="frame-a"><Rects rs={ENTITY.a} /></g>
      <g className="frame-b"><Rects rs={ENTITY.b} /></g>
      <g className="ent-eyes"><Rects rs={ENTITY.eyes} /></g>
    </g>
  );
}

export function EntitySvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 88" className={className} shapeRendering="crispEdges" aria-hidden>
      <EntityG />
    </svg>
  );
}
