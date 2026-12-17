import type { ExtraImage, SkyObject } from './types';
import type { Locale } from './locale';
import { fill, messages } from './messages';
import { distanceLyOf } from './scale';

const NUMBER_LOCALE: Record<Locale, string> = { en: 'en-US', it: 'it-IT' };

const DISTANCE = {
  en: {
    unknown: 'Distance unknown',
    millionKm: 'million km',
    lightMinutes: 'light-minutes',
    lightMinuteShort: 'light-min',
    millionLightYears: 'million light-years',
    lightYears: 'light-years',
    lyShort: 'ly',
    mlyShort: 'Mly',
  },
  it: {
    unknown: 'Distanza sconosciuta',
    millionKm: 'milioni di km',
    lightMinutes: 'minuti luce',
    lightMinuteShort: 'min luce',
    millionLightYears: 'milioni di anni luce',
    lightYears: 'anni luce',
    lyShort: 'a.l.',
    mlyShort: 'Mal',
  },
} as const;

export function objectKey(object: SkyObject): string {
  return object.slug || object.code;
}

export function constellationLabel(object: SkyObject, locale: Locale): string | null {
  const italian = object.constellationIt?.trim() || object.constellation?.trim() || '';
  if (!italian) return null;
  if (locale === 'it') return italian;
  return object.constellationEn?.trim() || italian;
}

export function lightTravelEra(object: SkyObject, locale: Locale): string | null {
  const cardIt = object.lightTravelEraCard?.trim() || '';
  const cardEn = object.lightTravelEraCardEn?.trim() || '';
  if (locale === 'it') return cardIt || object.lightTravelEra?.trim() || null;
  return cardEn || cardIt || object.lightTravelEraEn?.trim() || object.lightTravelEra?.trim() || null;
}

export function categoryLabel(object: SkyObject, locale: Locale): string | null {
  const italian = object.category?.trim() || '';
  if (!italian) return null;
  if (locale === 'it') return italian;
  return object.categoryEn?.trim() || italian;
}

export function objectTypeLabel(object: SkyObject, locale: Locale): string | null {
  const english = object.objectType?.trim() || '';
  const italian = object.objectTypeIt?.trim() || '';
  const text = locale === 'it' ? italian || english : english || italian;
  return text || null;
}

function integrationSource(object: SkyObject, locale: Locale): string {
  const italian = object.integrationText?.trim() || '';
  const english = object.integrationTextEn?.trim() || '';
  return locale === 'it' ? italian : english || italian;
}

/** Duration of the stacked image, only when the log states it. Acquired time is not used once the log says the kept-frame integration was not determined. */
export function totalIntegration(object: SkyObject, locale: Locale): string | null {
  const text = integrationSource(object, locale);
  if (!text || /non determinato|not determined/i.test(text)) return null;
  const restack = text.match(/restack Siril (\d+ h \d+ min)/i) || text.match(/Siril restack (\d+ h \d+ min)/i);
  if (restack) return restack[1];
  const simple = text.match(/^(.+?) \(\d+ frame da \d+ s\)$/i) || text.match(/^(.+?) \(\d+ frames of \d+ s\)$/i);
  return simple ? simple[1] : null;
}

/** Sub-frame lengths written in the integration log, such as "10 s" or "20 s · 10 s". */
export function subExposure(object: SkyObject, locale: Locale): string | null {
  const text = integrationSource(object, locale);
  if (!text) return null;
  const lengths: string[] = [];
  for (const match of text.matchAll(/(?:da|of) (\d+) s/gi)) {
    const label = `${match[1]} s`;
    if (!lengths.includes(label)) lengths.push(label);
  }
  return lengths.length ? lengths.join(' · ') : null;
}

export function filterLabel(object: SkyObject, locale: Locale): string | null {
  const note = `${object.captureNote ?? ''}`.toLowerCase();
  if (object.solarSystem && /solar filter|filtro solare/.test(note)) return messages[locale].filterSolar;
  const value = object.lpFilter?.trim();
  if (!value) return null;
  if (/^on$/i.test(value)) return messages[locale].filterOn;
  if (/^off$/i.test(value)) return messages[locale].filterOff;
  return value;
}

function fixed(n: number, digits: number, locale: Locale): string {
  return n.toLocaleString(NUMBER_LOCALE[locale], {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function isSolar(object: SkyObject): boolean {
  return object.solarSystem || (object.distanceLy == null && object.distanceAu != null);
}

export function formatDistance(object: SkyObject, locale: Locale): string {
  const copy = DISTANCE[locale];
  if (isSolar(object)) {
    const au = object.distanceAu ?? 1;
    const km = object.distanceKm ?? au * 149_597_870.7;
    const minutes = au * (499.004783836 / 60);
    const auText = Number.isInteger(au) ? String(au) : fixed(au, 2, locale);
    return `${auText} au · ${fixed(km / 1e6, 1, locale)} ${copy.millionKm} · ${fixed(minutes, 1, locale)} ${copy.lightMinutes}`;
  }
  const ly = distanceLyOf(object);
  if (ly == null) return copy.unknown;
  if (ly >= 1_000_000) {
    const millions = ly / 1_000_000;
    const digits = millions >= 10 ? 1 : 2;
    return `${fixed(millions, digits, locale)} ${copy.millionLightYears}`;
  }
  return `${Math.round(ly).toLocaleString(NUMBER_LOCALE[locale])} ${copy.lightYears}`;
}

export function formatDistanceShort(object: SkyObject, locale: Locale): string {
  const copy = DISTANCE[locale];
  if (isSolar(object)) return `${fixed(8.3, 1, locale)} ${copy.lightMinuteShort}`;
  const ly = distanceLyOf(object);
  if (ly == null) return '—';
  if (ly >= 1_000_000) return `${fixed(ly / 1_000_000, 2, locale)} ${copy.mlyShort}`;
  return `${Math.round(ly).toLocaleString(NUMBER_LOCALE[locale])} ${copy.lyShort}`;
}

export function ringLabel(ly: number, locale: Locale): string {
  const copy = DISTANCE[locale];
  if (ly >= 1_000_000) return `1 ${copy.mlyShort}`;
  return `${ly.toLocaleString(NUMBER_LOCALE[locale])} ${copy.lyShort}`;
}

export function formatCaptureDates(dates: string[] | undefined, locale: Locale): string {
  if (!dates?.length) return messages[locale].notRecorded;
  const tag = locale === 'it' ? 'it-IT' : 'en-GB';
  return dates
    .map((iso) => {
      const [year, month, day] = iso.split('-').map(Number);
      if (!year || !month || !day) return iso;
      return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(tag, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      });
    })
    .join(', ');
}

export function formatRa(deg: number): string {
  const hours = ((deg / 15) % 24 + 24) % 24;
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export function formatDec(deg: number): string {
  const sign = deg >= 0 ? '+' : '−';
  const abs = Math.abs(deg);
  const d = Math.floor(abs);
  const m = Math.floor((abs - d) * 60);
  return `${sign}${d}° ${String(m).padStart(2, '0')}′`;
}

/** Messier, NGC, IC and Caldwell designations. Anything else (including a vernacular code) is not shown. */
const CATALOGUE_CODE = /^(?:M\s*\d+|NGC\s*\d+|IC\s*\d+|Caldwell\s*\d+)\b/i;

export function catalogueCode(object: SkyObject): string | null {
  const code = object.code?.trim();
  if (!code || !CATALOGUE_CODE.test(code)) return null;
  return code;
}

export function commonName(object: SkyObject, locale: Locale): string {
  if (locale === 'it') {
    const italian = object.commonNameIt?.trim();
    if (italian) return italian;
  }
  return object.commonName.trim();
}

export function displayParts(object: SkyObject, locale: Locale): { code: string | null; name: string; label: string } {
  const name = commonName(object, locale);
  const code = catalogueCode(object);
  if (locale === 'en') {
    const written = object.displayName?.trim();
    if (written) {
      if (code && written.toLowerCase().startsWith(code.toLowerCase())) {
        const rest = written.slice(code.length).trim();
        return { code, name: rest || name, label: written };
      }
      return { code: null, name: written, label: written };
    }
  }
  if (code && code.toLowerCase() !== name.toLowerCase()) {
    return { code, name, label: `${code} ${name}` };
  }
  return { code: null, name, label: name };
}

export function displayName(object: SkyObject, locale: Locale): string {
  return displayParts(object, locale).label;
}

export function markerTitle(object: SkyObject, locale: Locale): string {
  return displayName(object, locale);
}

export function markerColor(object: SkyObject): string {
  const type = (object.objectType ?? '').toLowerCase();
  if (object.solarSystem || type.includes('g-type') || type.includes('sun')) return '#ffb14a';
  if (type.includes('galaxy')) return '#c9b6ff';
  if (type.includes('globular')) return '#ffd27a';
  if (type.includes('planetary')) return '#7dffe1';
  if (type.includes('emission')) return '#ff8aa8';
  if (type.includes('cluster') || type.includes('reflection')) return '#9ec9ff';
  return '#f4f0e6';
}

export function extraCaption(image: ExtraImage, locale: Locale): string {
  if (locale === 'it' && image.captionIt?.trim()) return image.captionIt.trim();
  if (image.caption?.trim()) return image.caption.trim();
  const file = `${image.path} ${image.notionFile ?? ''}`.toLowerCase();
  if (file.includes('macchie') || file.includes('sunspot')) {
    return locale === 'it' ? 'Macchie solari' : 'Sunspots';
  }
  return locale === 'it' ? 'Un altro scatto' : 'Another frame';
}

export function photoAlt(name: string, caption: string, locale: Locale): string {
  const same = caption.trim().toLowerCase() === name.trim().toLowerCase();
  const template = same ? messages[locale].photoAlt : messages[locale].photoAltWithCaption;
  return fill(template, { name, caption });
}

export function matchesQuery(object: SkyObject, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    displayName(object, 'en'),
    displayName(object, 'it'),
    commonName(object, 'en'),
    commonName(object, 'it'),
    catalogueCode(object),
    object.code,
    object.catalogue,
    object.objectType,
    object.objectTypeIt,
    object.constellation,
    object.constellationIt,
    object.constellationEn,
    object.category,
    object.categoryEn,
  ];
  return haystack.some((value) => value?.toLowerCase().includes(q));
}
