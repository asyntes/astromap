export type Locale = 'en' | 'it';

/** English until the browser language is known. Italian only when it starts with "it". */
export function detectLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en';
  return navigator.language.toLowerCase().startsWith('it') ? 'it' : 'en';
}

/** Runs from the document head, before first paint, so localized text does not flash in English. */
export const LOCALE_SCRIPT = `(function(){try{var lang=(navigator.language||'').toLowerCase().indexOf('it')===0?'it':'en';window.__ASTROMAP_LOCALE=lang;document.documentElement.lang=lang;}catch(e){}})();`;
