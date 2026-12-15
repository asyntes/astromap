'use client';

import { extraCaption } from '@/src/lib/display';
import {
  categoryName,
  constellationName,
  displayParts,
  formatCaptureDates,
  formatDec,
  formatDistance,
  formatRa,
  integrationLine,
  lightTravelEra,
} from '@/src/lib/display';
import type { PlacedObject } from '@/src/lib/types';

type ObjectPanelProps = {
  object: PlacedObject;
  onClose: () => void;
  onOpenImage: (src: string, alt: string) => void;
};

export function ObjectPanel({ object, onClose, onOpenImage }: ObjectPanelProps) {
  const titleId = 'object-panel-title';
  const parts = displayParts(object);
  const constellation = constellationName(object.constellation);
  const era = lightTravelEra(object.lightTravelEra);
  const category = categoryName(object.category);
  const photos = [
    object.image ? { src: object.image, caption: object.commonName } : null,
    ...(object.additionalImages ?? []).map((image) => ({
      src: image.path,
      caption: extraCaption(image),
    })),
  ].filter((photo): photo is { src: string; caption: string } => photo !== null);

  return (
    <aside className="object-panel" role="dialog" aria-labelledby={titleId}>
      <div className="panel-bar">
        <div className="panel-grabber" aria-hidden="true" />
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close details">
          ×
        </button>
      </div>
      <div className="panel-scroll">
        {photos.map((photo) => {
          const alt = `${photo.caption === object.commonName ? parts.name : `${parts.name}, ${photo.caption}`}, photographed with a ZWO Seestar S50 Pro`;
          return (
            <figure key={photo.src} className="photo-block">
              <button type="button" className="photo-frame" onClick={() => onOpenImage(photo.src, alt)}>
                <img src={photo.src} alt={alt} decoding="async" loading="lazy" />
              </button>
              <figcaption>
                {photo.caption}
                <span> View full size</span>
              </figcaption>
            </figure>
          );
        })}
        {photos.length === 0 && <p className="muted">No photograph attached.</p>}

        {category && <p className="eyebrow">{category}</p>}
        {parts.code && <p className="panel-code">{parts.code}</p>}
        <h2 id={titleId}>{parts.code ? parts.name : parts.label}</h2>
        <p className="coords">
          RA {formatRa(object.raDeg)} · Dec {formatDec(object.decDeg)}
          {object.solarSystem ? ' · apparent position when the photo was taken' : ''}
        </p>

        <dl className="facts">
          <div>
            <dt>Type</dt>
            <dd>{object.objectType || '—'}</dd>
          </div>
          <div>
            <dt>Constellation</dt>
            <dd>{constellation || (object.solarSystem ? 'Not applicable' : '—')}</dd>
          </div>
          <div>
            <dt>Distance</dt>
            <dd>{formatDistance(object)}</dd>
          </div>
          <div>
            <dt>Light-travel era</dt>
            <dd>{era || '—'}</dd>
          </div>
          <div>
            <dt>Captured</dt>
            <dd>{formatCaptureDates(object.captureDates)}</dd>
          </div>
          <div>
            <dt>Integration</dt>
            <dd>{integrationLine(object.integrationText)}</dd>
          </div>
        </dl>
      </div>
    </aside>
  );
}
