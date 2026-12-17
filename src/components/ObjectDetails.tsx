'use client';

import { useEffect, useState } from 'react';
import {
  catalogueCode,
  categoryLabel,
  commonName,
  constellationLabel,
  displayParts,
  extraCaption,
  filterLabel,
  formatCaptureDates,
  formatDec,
  formatDistance,
  formatRa,
  lightTravelEra,
  objectTypeLabel,
  photoAlt,
  subExposure,
  totalIntegration,
} from '@/src/lib/display';
import { distanceLyOf } from '@/src/lib/scale';
import { L, useI18n } from '@/src/lib/i18n';
import { messages } from '@/src/lib/messages';
import type { ExtraImage, PlacedObject } from '@/src/lib/types';

type ObjectDetailsProps = {
  object: PlacedObject;
  titleId: string;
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

function hasDistance(object: PlacedObject): boolean {
  return distanceLyOf(object) != null || object.distanceAu != null || object.distanceKm != null;
}

type Row = { id: string; labelEn: string; labelIt: string; en: string; it: string };

export function ObjectDetails({ object, titleId, onOpenImage }: ObjectDetailsProps) {
  const { locale } = useI18n();
  const coarse = useCoarsePointer();
  const enlarge = {
    en: coarse ? messages.en.viewFullSizeTouch : messages.en.viewFullSize,
    it: coarse ? messages.it.viewFullSizeTouch : messages.it.viewFullSize,
  };
  const code = catalogueCode(object);
  const names = { en: displayParts(object, 'en'), it: displayParts(object, 'it') };
  const category = { en: categoryLabel(object, 'en'), it: categoryLabel(object, 'it') };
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

  const rows: Row[] = [];
  const push = (id: string, labelEn: string, labelIt: string, en: string | null, it: string | null) => {
    if (!en && !it) return;
    rows.push({ id, labelEn, labelIt, en: en || it || '', it: it || en || '' });
  };
  const type = { en: objectTypeLabel(object, 'en'), it: objectTypeLabel(object, 'it') };
  const constellation = { en: constellationLabel(object, 'en'), it: constellationLabel(object, 'it') };
  const era = { en: lightTravelEra(object, 'en'), it: lightTravelEra(object, 'it') };
  const captured = object.captureDates?.length
    ? { en: formatCaptureDates(object.captureDates, 'en'), it: formatCaptureDates(object.captureDates, 'it') }
    : { en: null, it: null };
  push('type', messages.en.type, messages.it.type, type.en, type.it);
  push('constellation', messages.en.constellation, messages.it.constellation, constellation.en, constellation.it);
  push(
    'distance',
    messages.en.distance,
    messages.it.distance,
    hasDistance(object) ? formatDistance(object, 'en') : null,
    hasDistance(object) ? formatDistance(object, 'it') : null,
  );
  push('era', messages.en.lightTravelEra, messages.it.lightTravelEra, era.en, era.it);
  push('captured', messages.en.captured, messages.it.captured, captured.en, captured.it);
  push(
    'total',
    messages.en.totalIntegration,
    messages.it.totalIntegration,
    totalIntegration(object, 'en'),
    totalIntegration(object, 'it'),
  );
  push('sub', messages.en.subExposure, messages.it.subExposure, subExposure(object, 'en'), subExposure(object, 'it'));
  push('filter', messages.en.filter, messages.it.filter, filterLabel(object, 'en'), filterLabel(object, 'it'));

  return (
    <>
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
        <L en={names.en.code ? names.en.name : names.en.label} it={names.it.code ? names.it.name : names.it.label} />
      </h2>
      <p className="coords">
        <L en={coords(object, 'en')} it={coords(object, 'it')} />
      </p>

      <dl className="facts">
        {rows.map((row) => (
          <div key={row.id}>
            <dt>
              <L en={row.labelEn} it={row.labelIt} />
            </dt>
            <dd>
              <L en={row.en} it={row.it} />
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}
