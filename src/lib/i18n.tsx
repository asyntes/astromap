'use client';

import { useEffect, useLayoutEffect, useSyncExternalStore, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { detectLocale, type Locale } from './locale';
import { messages } from './messages';

declare global {
  interface Window {
    __ASTROMAP_LOCALE?: Locale;
  }
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readBootLocale(): Locale | null {
  if (typeof window === 'undefined') return null;
  const value = window.__ASTROMAP_LOCALE;
  return value === 'it' || value === 'en' ? value : null;
}

function getClientSnapshot(): Locale {
  return readBootLocale() ?? detectLocale();
}

function getServerSnapshot(): Locale {
  return 'en';
}

export function setLocale(locale: Locale) {
  if (typeof document === 'undefined') return;
  window.__ASTROMAP_LOCALE = locale;
  document.documentElement.lang = locale;
  listeners.forEach((listener) => listener());
}

export function useI18n() {
  const locale = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  return { locale, t: messages[locale], setLocale };
}

/** Both languages stay in the DOM. CSS shows the one that matches documentElement.lang. */
export function L({ en, it, className }: { en: ReactNode; it: ReactNode; className?: string }) {
  const enClass = className ? `loc loc-en ${className}` : 'loc loc-en';
  const itClass = className ? `loc loc-it ${className}` : 'loc loc-it';
  return (
    <>
      <span className={enClass}>{en}</span>
      <span className={itClass}>{it}</span>
    </>
  );
}

const META_SELECTORS = [
  'meta[name="description"]',
  'meta[property="og:description"]',
  'meta[name="twitter:description"]',
];

export function LocaleSync() {
  const { locale } = useI18n();
  const pathname = usePathname();

  useLayoutEffect(() => {
    const next = readBootLocale() ?? detectLocale();
    if (document.documentElement.lang !== next) setLocale(next);
  }, []);

  useEffect(() => {
    const description = pathname.startsWith('/privacy')
      ? messages[locale].metaPrivacy
      : messages[locale].metaDescription;
    let frame = 0;
    let writes = 0;
    const apply = () => {
      if (writes > 12) return;
      for (const selector of META_SELECTORS) {
        document.head.querySelectorAll(selector).forEach((node) => {
          if (node.getAttribute('content') === description) return;
          writes += 1;
          node.setAttribute('content', description);
        });
      }
    };
    apply();
    const observer = new MutationObserver(() => {
      if (frame || writes > 12) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        apply();
      });
    });
    observer.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ['content'] });
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [locale, pathname]);

  return null;
}
