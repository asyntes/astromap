import type { SkyObject } from './types';

/** IAU: 1 ly = 63241.077088 au. */
export const LY_PER_AU = 1 / 63241.077088;
const KM_PER_LY = 9.4607304725808e12;

/**
 * log(1 + ly / PIVOT) keeps the Sun off the Earth and still separates
 * the Pleiades from M33. The outer anchor is fixed (not "whatever the
 * current farthest object is") so a newly added object lands on the
 * same ruler.
 */
const PIVOT_LY = 8;
const T_MIN = Math.log10(1 + 1e-6 / PIVOT_LY);
const T_MAX = Math.log10(1 + 5e6 / PIVOT_LY);
export const R_INNER = 3.4;
export const R_OUTER = 48;

export const OVERVIEW_CAMERA: [number, number, number] = [74, 40, 60];

function isPhoneViewport(width: number, height: number): boolean {
  return width <= 768 || (height <= 520 && width <= 940);
}

/** Portrait phones use a wider vertical field so the map can fill the width. */
export function cameraFov(width: number, height: number): number {
  return width / Math.max(height, 1) < 0.9 ? 62 : 46;
}

/**
 * On a phone, place the camera so the 1 Mly ring nearly fills the tighter
 * screen edge (the width, in portrait) with a small margin. Desktop keeps
 * the fixed overview.
 */
export function overviewForViewport(width: number, height: number): [number, number, number] {
  if (!isPhoneViewport(width, height) || width < 2 || height < 2) return [...OVERVIEW_CAMERA];
  const fov = (cameraFov(width, height) * Math.PI) / 180;
  const tanV = Math.tan(fov / 2);
  const tanH = tanV * (width / height);
  const ring = logRadius(1_000_000);
  const widthFill = 0.92;
  const heightFill = height < 520 ? 0.62 : 0.9;
  const dist = Math.max(ring / Math.max(tanH * widthFill, 0.05), ring / Math.max(tanV * heightFill, 0.05));
  const base = Math.hypot(OVERVIEW_CAMERA[0], OVERVIEW_CAMERA[1], OVERVIEW_CAMERA[2]);
  const scale = dist / base;
  return [OVERVIEW_CAMERA[0] * scale, OVERVIEW_CAMERA[1] * scale, OVERVIEW_CAMERA[2] * scale];
}

export function zoomLimits(width: number, height: number): { min: number; max: number } {
  return isPhoneViewport(width, height) ? { min: 3, max: 640 } : { min: 1.4, max: 170 };
}
/** The overview looks at the Earth. Side panels shift the projection, not this target. */
export const OVERVIEW_TARGET: [number, number, number] = [0, 0, 0];
export const INTRO_CAMERA: [number, number, number] = [2.15, 1.25, 5.35];

export function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

export function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

/** Starts quickly and settles. t is 0 at the start of the fade and 1 at the end. */
export function easeOut(t: number): number {
  const x = clamp01(t);
  return 1 - (1 - x) ** 3;
}

/** 0 before `start`, 1 after `end`, smooth in between. */
export function segment(time: number, start: number, end: number): number {
  if (end === start) return time >= end ? 1 : 0;
  return smoothstep((time - start) / (end - start));
}

export function distanceLyOf(object: SkyObject): number | null {
  if (typeof object.distanceLy === 'number' && object.distanceLy > 0) return object.distanceLy;
  if (typeof object.distanceAu === 'number' && object.distanceAu > 0) return object.distanceAu * LY_PER_AU;
  if (typeof object.distanceKm === 'number' && object.distanceKm > 0) return object.distanceKm / KM_PER_LY;
  return null;
}

export function logRadius(ly: number): number {
  const t = Math.log10(1 + Math.max(ly, 1e-8) / PIVOT_LY);
  const u = (t - T_MIN) / (T_MAX - T_MIN);
  return R_INNER + u * (R_OUTER - R_INNER);
}

/** Celestial north (+declination) is +Y. Right ascension runs from +X toward +Z. */
export function direction(raDeg: number, decDeg: number): [number, number, number] {
  const ra = (raDeg * Math.PI) / 180;
  const dec = (decDeg * Math.PI) / 180;
  const cosDec = Math.cos(dec);
  return [cosDec * Math.cos(ra), Math.sin(dec), cosDec * Math.sin(ra)];
}

export const RING_TICKS: { ly: number; label: string }[] = [
  { ly: 100, label: '100 ly' },
  { ly: 1_000, label: '1,000 ly' },
  { ly: 10_000, label: '10,000 ly' },
  { ly: 1_000_000, label: '1 Mly' },
];
