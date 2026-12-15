import type { ExtraImage, SkyObject } from './types';
import { distanceLyOf } from './scale';

const CONSTELLATION_EN: Record<string, string> = {
  Toro: 'Taurus',
  Volpetta: 'Vulpecula',
  Triangolo: 'Triangulum',
  Lira: 'Lyra',
  Pegaso: 'Pegasus',
  Cigno: 'Cygnus',
  Perseo: 'Perseus',
  'Unicorno (Monoceros)': 'Monoceros',
  Unicorno: 'Monoceros',
};

const ERA_EN: Record<string, string> = {
  'Circa 8 minuti e 20 secondi prima dello scatto.':
    'About 8 minutes and 20 seconds before the exposure.',
  'Fine Cinquecento': 'Late 16th century.',
  'Alto Medioevo, VIII secolo (circa 750–760 d.C.)':
    'Early Middle Ages, 8th century (around 750–760 CE).',
  'Circa 2,74 milioni di anni fa, tardo Pliocene, all’epoca dei primi Homo':
    'About 2.74 million years ago, late Pliocene, the time of the earliest Homo.',
  'Circa 2,74 milioni di anni fa, tardo Pliocene, all\'epoca dei primi Homo':
    'About 2.74 million years ago, late Pliocene, the time of the earliest Homo.',
  'VI secolo a.C. (circa 545 a.C.; con l\'incertezza, tra il 635 e il 455 a.C. circa)':
    '6th century BCE (around 545 BCE; with the uncertainty, roughly 635–455 BCE).',
  'Paleolitico superiore (circa 33.000 a.C.)': 'Upper Palaeolithic (around 33,000 BCE).',
  'VI secolo a.C. (circa 564 a.C.; con l\'incertezza di ±80 anni luce, tra il 644 e il 484 a.C. circa)':
    '6th century BCE (around 564 BCE; with the ±80 light-year uncertainty, roughly 644–484 BCE).',
  'VII secolo (circa 664 d.C.; con l\'intervallo di distanza 379–476 pc, tra il 474 e il 791 d.C. circa)':
    '7th century (around 664 CE; with the 379–476 pc distance range, roughly 474–791 CE).',
  'Circa 2830 a.C. (età del Bronzo antico; con l\'intervallo 1.452–1.526 pc, tra il 2970 e il 2710 a.C. circa)':
    'Around 2830 BCE (Early Bronze Age; with the 1,452–1,526 pc range, roughly 2970–2710 BCE).',
};

const INTEGRATION_EN: Record<string, string> = {
  '53,5 min acquisiti (3.210 s: 83 frame da 20 s e 155 da 10 s, 238 frame in tutto); 172 frame tenuti dopo lo scarto delle scie (tempo integrato dei frame tenuti non determinato)':
    '53.5 min acquired (3,210 s: 83 frames of 20 s and 155 of 10 s, 238 frames in all); 172 frames kept after rejecting trails (the integrated time of the kept frames was not determined).',
  '2 h 19 min acquisiti (8.340 s: 417 frame da 20 s); restack Siril 1 h 55 min (6.900 s: 345 frame da 20 s tenuti, miglior 90% per FWHM e rotondità)':
    '2 h 19 min acquired (8,340 s: 417 frames of 20 s); Siril restack 1 h 55 min (6,900 s: 345 frames of 20 s kept, best 90% by FWHM and roundness).',
};

const CATEGORY_EN: Record<string, string> = {
  'Sistema solare': 'Solar system',
  Messier: 'Messier',
  NGC: 'NGC',
};

export function objectKey(object: SkyObject): string {
  return object.slug || object.code;
}

export function constellationName(value: string | null | undefined): string | null {
  if (!value) return null;
  return CONSTELLATION_EN[value] ?? value;
}

export function lightTravelEra(value: string | null | undefined): string | null {
  if (!value) return null;
  return ERA_EN[value] ?? value;
}

export function categoryName(value: string | null | undefined): string | null {
  if (!value) return null;
  return CATEGORY_EN[value] ?? value;
}

export function integrationLine(value: string | null | undefined): string {
  if (!value) return 'Not recorded';
  const known = INTEGRATION_EN[value];
  if (known) return known;
  const simple = value.match(/^(.+?) \((\d+) frame da (\d+) s\)$/);
  if (simple) {
    const head = simple[1].replace(',', '.');
    return `${head} (${simple[2]} frames of ${simple[3]} s)`;
  }
  return value;
}

function fixed(n: number, digits: number): string {
  return n.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatDistance(object: SkyObject): string {
  const solar = object.solarSystem || (object.distanceLy == null && object.distanceAu != null);
  if (solar) {
    const au = object.distanceAu ?? 1;
    const km = object.distanceKm ?? au * 149_597_870.7;
    const minutes = au * (499.004783836 / 60);
    const auText = Number.isInteger(au) ? String(au) : fixed(au, 2);
    return `${auText} au · ${fixed(km / 1e6, 1)} million km · ${fixed(minutes, 1)} light-minutes`;
  }
  const ly = distanceLyOf(object);
  if (ly == null) return 'Distance unknown';
  if (ly >= 1_000_000) {
    const millions = ly / 1_000_000;
    const digits = millions >= 10 ? 1 : 2;
    return `${fixed(millions, digits)} million light-years`;
  }
  return `${Math.round(ly).toLocaleString('en-US')} light-years`;
}

export function formatDistanceShort(object: SkyObject): string {
  const solar = object.solarSystem || (object.distanceLy == null && object.distanceAu != null);
  if (solar) return '8.3 light-min';
  const ly = distanceLyOf(object);
  if (ly == null) return '—';
  if (ly >= 1_000_000) return `${fixed(ly / 1_000_000, 2)} Mly`;
  return `${Math.round(ly).toLocaleString('en-US')} ly`;
}

export function formatCaptureDates(dates: string[] | undefined): string {
  if (!dates?.length) return 'Not recorded';
  return dates
    .map((iso) => {
      const [year, month, day] = iso.split('-').map(Number);
      if (!year || !month || !day) return iso;
      return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-GB', {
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

export function displayName(object: SkyObject): string {
  const written = object.displayName?.trim();
  if (written) return written;
  const code = catalogueCode(object);
  if (!code) return object.commonName;
  if (code.toLowerCase() === object.commonName.trim().toLowerCase()) return object.commonName;
  return `${code} ${object.commonName}`;
}

export function displayParts(object: SkyObject): { code: string | null; name: string; label: string } {
  const label = displayName(object);
  const code = catalogueCode(object);
  if (code && label.toLowerCase().startsWith(code.toLowerCase())) {
    const name = label.slice(code.length).trim();
    return { code, name: name || object.commonName, label };
  }
  return { code: null, name: label, label };
}

export function markerTitle(object: SkyObject): string {
  return displayName(object);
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

export function extraCaption(image: ExtraImage): string {
  if (image.caption) return image.caption;
  const file = `${image.path} ${image.notionFile ?? ''}`.toLowerCase();
  if (file.includes('macchie') || file.includes('sunspot')) return 'Sunspots';
  return 'Another frame';
}

export function matchesQuery(object: SkyObject, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    displayName(object),
    catalogueCode(object),
    object.commonName,
    object.commonNameIt,
    object.catalogue,
    object.objectType,
    object.constellation,
    constellationName(object.constellation),
    categoryName(object.category),
    object.category,
  ];
  return haystack.some((value) => value?.toLowerCase().includes(q));
}
