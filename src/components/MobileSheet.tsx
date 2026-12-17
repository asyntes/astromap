'use client';

import { useEffect, useRef, useState } from 'react';
import { placedObjects } from '@/src/lib/catalog';
import {
  displayParts,
  formatDistance,
  lightTravelEra,
  matchesQuery,
  photoAlt,
} from '@/src/lib/display';
import { L, useI18n } from '@/src/lib/i18n';
import { messages } from '@/src/lib/messages';
import type { PlacedObject } from '@/src/lib/types';

type Snap = 'peek' | 'half' | 'full';

const ORDER: Snap[] = ['peek', 'half', 'full'];

function snapHeight(snap: Snap, vh: number, topInset: number): number {
  if (snap === 'peek') return Math.max(156, Math.round(vh * 0.24));
  if (snap === 'half') return Math.round(vh * 0.52);
  return Math.max(240, vh - topInset - 8);
}

export function MobileSheet({
  open,
  object,
  query,
  onQuery,
  onOpenObject,
  onBack,
  onClose,
  onOpenImage,
}: {
  open: boolean;
  object: PlacedObject | null;
  query: string;
  onQuery: (value: string) => void;
  onOpenObject: (key: string) => void;
  onBack: () => void;
  onClose: () => void;
  onOpenImage: (src: string, alt: string) => void;
}) {
  const { locale, t } = useI18n();
  const [snap, setSnap] = useState<Snap>('half');
  const [vh, setVh] = useState(800);
  const [topInset, setTopInset] = useState(0);
  const [drag, setDrag] = useState(0);
  const dragRef = useRef({ active: false, startY: 0, lastY: 0, pointer: 0 });

  useEffect(() => {
    const measure = () => {
      setVh(window.innerHeight);
      const header = document.querySelector('.app-header');
      setTopInset(header ? Math.ceil(header.getBoundingClientRect().bottom) : 0);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  useEffect(() => {
    if (open) setSnap(object ? 'half' : 'half');
  }, [open, object?.key]);

  if (!open) return null;

  const height = Math.max(120, snapHeight(snap, vh, topInset) - drag);
  const results = placedObjects.filter((item) => matchesQuery(item, query));
  const parts = object ? displayParts(object, locale) : null;

  const finishDrag = (dy: number) => {
    setDrag(0);
    if (dy > 150) {
      onClose();
      return;
    }
    if (dy > 70) {
      const index = ORDER.indexOf(snap);
      if (index <= 0) onClose();
      else setSnap(ORDER[index - 1]);
      return;
    }
    if (dy < -70) {
      const index = ORDER.indexOf(snap);
      if (index < ORDER.length - 1) setSnap(ORDER[index + 1]);
    }
  };

  return (
    <div className="mobile-sheet-root">
      <button type="button" className="mobile-sheet-backdrop" aria-label={t.closePanel} onClick={onClose} />
      <section
        className={`mobile-sheet snap-${snap}`}
        style={{ height }}
        role="dialog"
        aria-label={object ? parts?.label : t.objects}
      >
        <div
          className="mobile-sheet-handle"
          onPointerDown={(event) => {
            dragRef.current = { active: true, startY: event.clientY, lastY: event.clientY, pointer: event.pointerId };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (!dragRef.current.active || event.pointerId !== dragRef.current.pointer) return;
            dragRef.current.lastY = event.clientY;
            setDrag(event.clientY - dragRef.current.startY);
          }}
          onPointerUp={(event) => {
            if (!dragRef.current.active) return;
            const dy = event.clientY - dragRef.current.startY;
            dragRef.current.active = false;
            finishDrag(dy);
          }}
          onPointerCancel={() => {
            dragRef.current.active = false;
            setDrag(0);
          }}
        >
          <span className="panel-grabber" />
        </div>
        {object && parts ? (
          <div className="mobile-sheet-scroll">
            <div className="mobile-sheet-bar">
              <button type="button" className="text-link" onClick={onBack}>
                <L en={messages.en.back} it={messages.it.back} />
              </button>
              <button type="button" className="text-link" onClick={onClose}>
                <L en={messages.en.close} it={messages.it.close} />
              </button>
            </div>
            {object.image && (
              <button
                type="button"
                className="photo-frame"
                onClick={() => onOpenImage(object.image as string, photoAlt(parts.label, parts.label, locale))}
              >
                <img src={object.image} alt={parts.label} decoding="async" />
              </button>
            )}
            <h2>
              <L en={displayParts(object, 'en').label} it={displayParts(object, 'it').label} />
            </h2>
            <p className="mobile-sheet-fact">
              <span>
                <L en={messages.en.distance} it={messages.it.distance} />
              </span>
              <L en={formatDistance(object, 'en')} it={formatDistance(object, 'it')} />
            </p>
            <p className="mobile-sheet-fact">
              <span>
                <L en={messages.en.lightTravelEra} it={messages.it.lightTravelEra} />
              </span>
              <L
                en={lightTravelEra(object, 'en') || '—'}
                it={lightTravelEra(object, 'it') || '—'}
              />
            </p>
          </div>
        ) : (
          <div className="mobile-sheet-scroll">
            <div className="mobile-sheet-bar">
              <h2>
                <L en={messages.en.objects} it={messages.it.objects} />
              </h2>
              <button type="button" className="text-link" onClick={onClose}>
                <L en={messages.en.close} it={messages.it.close} />
              </button>
            </div>
            <label className="sr-only" htmlFor="mobile-object-search">
              <L en={messages.en.searchObjects} it={messages.it.searchObjects} />
            </label>
            <input
              id="mobile-object-search"
              className="search"
              type="search"
              placeholder={t.searchObjects}
              value={query}
              onChange={(event) => onQuery(event.target.value)}
              autoComplete="off"
            />
            <ul className="catalog-list">
              {results.map((item) => (
                <li key={item.key}>
                  <button type="button" onClick={() => onOpenObject(item.key)}>
                    <L
                      className="cat-name"
                      en={displayParts(item, 'en').label}
                      it={displayParts(item, 'it').label}
                    />
                  </button>
                </li>
              ))}
            </ul>
            {results.length === 0 && (
              <p className="catalog-empty">
                <L en={messages.en.noObjectsMatch} it={messages.it.noObjectsMatch} />
              </p>
            )}
            <p className="sheet-credit">
              <L en={messages.en.footerCredit} it={messages.it.footerCredit} />
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
