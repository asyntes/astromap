'use client';

import { useEffect, useState } from 'react';
import { L, useI18n } from '@/src/lib/i18n';
import { messages } from '@/src/lib/messages';
import {
  catalogueCode,
  categoryLabel,
  commonName,
  constellationLabel,
  displayParts,
  extraCaption,
  formatCaptureDates,
  formatDec,
  formatDistance,
  formatRa,
  integrationLine,
  lightTravelEra,
  objectTypeLabel,
  photoAlt,
} from '@/src/lib/display';
import type { ExtraImage, PlacedObject } from '@/src/lib/types';

type ObjectPanelProps = {
  object: PlacedObject;
  onClose: () => void;
  onOpenImage: (src: string, alt: string) => void;
};

function useCoarsePointer(): boolean {
  const [coarse, setCoarse] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(pointer: coarse)');
    const apply = () => setCoarse(query.matches);
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);
  return coarse;
}

function coords(object: PlacedObject, locale: 'en' | 'it'): string {
  const raDec =
    locale === 'it'
      ? `AR ${formatRa(object.raDeg)} · Dec ${formatDec(object.decDeg)}`
      : `RA ${formatRa(object.raDeg)} · Dec ${formatDec(object.decDeg)}`;
  if (!object.solarSystem) return raDec;
  return `${raDec} · ${messages[locale].apparentPosition}`;
}

export function ObjectPanel({ object, onClose, onOpenImage }: ObjectPanelProps) {
  const { locale, t } = useI18n();
  const coarse = useCoarsePointer();
  const enlarge = {
    en: coarse ? messages.en.viewFullSizeTouch : messages.en.viewFullSize,
    it: coarse ? messages.it.viewFullSizeTouch : messages.it.viewFullSize,
  };
  const titleId = 'object-panel-title';
  const code = catalogueCode(object);
  const names = { en: displayParts(object, 'en'), it: displayParts(object, 'it') };
  const constellation = { en: constellationLabel(object, 'en'), it: constellationLabel(object, 'it') };
  const era = { en: lightTravelEra(object, 'en'), it: lightTravelEra(object, 'it') };
  const category = { en: categoryLabel(object, 'en'), it: categoryLabel(object, 'it') };
  const type = { en: objectTypeLabel(object, 'en'), it: objectTypeLabel(object, 'it') };
  const photos = [
    object.image
      ? { src: object.image, en: commonName(object, 'en'), it: commonName(object, 'it') }
      : null,
    ...(object.additionalImages ?? []).map((image: ExtraImage) => ({
      src: image.path,
      en: extraCaption(image, 'en'),
      it: extraCaption(image, 'it'),
    })),
  ].filter((photo): photo is { src: string; en: string; it: string } => photo !== null);

  return (
    <aside className="object-panel" role="dialog" aria-labelledby={titleId}>
      <div className="panel-bar">
        <div className="panel-grabber" aria-hidden="true" />
        <button type="button" className="icon-button" onClick={onClose} aria-label={t.closeDetails}>
          ×
        </button>
      </div>
      <div className="panel-scroll">
        {photos.map((photo) => {
          const caption = locale === 'it' ? photo.it : photo.en;
          const alt = photoAlt(names[locale].name, caption, locale);
          return (
            <figure key={photo.src} className="photo-block">
              <button type="button" className="photo-frame" onClick={() => onOpenImage(photo.src, alt)}>
                <img src={photo.src} alt={alt} decoding="async" loading="lazy" />
              </button>
              <figcaption>
                <L en={photo.en} it={photo.it} />
                <span>
                  <L en={` · ${enlarge.en}`} it={` · ${enlarge.it}`} />
                </span>
              </figcaption>
            </figure>
          );
        })}
        {photos.length === 0 && (
          <p className="muted">
            <L en={messages.en.noPhotograph} it={messages.it.noPhotograph} />
          </p>
        )}

        {(category.en || category.it) && (
          <p className="eyebrow">
            <L en={category.en || category.it} it={category.it || category.en} />
          </p>
        )}
        {code && <p className="panel-code">{code}</p>}
        <h2 id={titleId}>
          <L
            en={names.en.code ? names.en.name : names.en.label}
            it={names.it.code ? names.it.name : names.it.label}
          />
        </h2>
        <p className="coords">
          <L en={coords(object, 'en')} it={coords(object, 'it')} />
        </p>

        <dl className="facts">
          <div>
            <dt>
              <L en={messages.en.type} it={messages.it.type} />
            </dt>
            <dd>
              <L en={type.en || '—'} it={type.it || '—'} />
            </dd>
          </div>
          <div>
            <dt>
              <L en={messages.en.constellation} it={messages.it.constellation} />
            </dt>
            <dd>
              {constellation.en || constellation.it ? (
                <L en={constellation.en || '—'} it={constellation.it || '—'} />
              ) : object.solarSystem ? (
                <L en={messages.en.notApplicable} it={messages.it.notApplicable} />
              ) : (
                '—'
              )}
            </dd>
          </div>
          <div>
            <dt>
              <L en={messages.en.distance} it={messages.it.distance} />
            </dt>
            <dd>
              <L en={formatDistance(object, 'en')} it={formatDistance(object, 'it')} />
            </dd>
          </div>
          <div>
            <dt>
              <L en={messages.en.lightTravelEra} it={messages.it.lightTravelEra} />
            </dt>
            <dd>{era.en || era.it ? <L en={era.en || '—'} it={era.it || '—'} /> : '—'}</dd>
          </div>
          <div>
            <dt>
              <L en={messages.en.captured} it={messages.it.captured} />
            </dt>
            <dd>
              <L en={formatCaptureDates(object.captureDates, 'en')} it={formatCaptureDates(object.captureDates, 'it')} />
            </dd>
          </div>
          <div>
            <dt>
              <L en={messages.en.integration} it={messages.it.integration} />
            </dt>
            <dd>
              <L en={integrationLine(object, 'en')} it={integrationLine(object, 'it')} />
            </dd>
          </div>
        </dl>
      </div>
    </aside>
  );
}
