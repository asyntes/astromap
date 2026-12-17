'use client';

import { catalogueCode, displayParts, formatDistanceShort, matchesQuery } from '@/src/lib/display';
import { placedObjects } from '@/src/lib/catalog';
import { L, useI18n } from '@/src/lib/i18n';
import { messages } from '@/src/lib/messages';

type CatalogProps = {
  open: boolean;
  query: string;
  selectedKey: string | null;
  stars: boolean;
  onQuery: (value: string) => void;
  onSelect: (key: string) => void;
  onOverview: () => void;
  onStars: (value: boolean) => void;
  onClose: () => void;
};

export function Catalog({
  open,
  query,
  selectedKey,
  stars,
  onQuery,
  onSelect,
  onOverview,
  onStars,
  onClose,
}: CatalogProps) {
  const { t } = useI18n();
  if (!open) return null;
  const results = placedObjects.filter((object) => matchesQuery(object, query));

  return (
    <aside className="catalog" aria-label={t.objects}>
      <div className="catalog-bar">
        <h2>
          <L en={messages.en.objects} it={messages.it.objects} />
        </h2>
        <button type="button" className="icon-button" onClick={onClose} aria-label={t.closeObjectList}>
          ×
        </button>
      </div>
      <label className="sr-only" htmlFor="object-search">
        <L en={messages.en.searchObjects} it={messages.it.searchObjects} />
      </label>
      <input
        id="object-search"
        className="search"
        type="search"
        placeholder={t.searchObjects}
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        autoComplete="off"
      />
      <ul className="catalog-list">
        {results.map((object) => {
          const code = catalogueCode(object);
          const en = displayParts(object, 'en');
          const it = displayParts(object, 'it');
          return (
            <li key={object.key}>
              <button
                type="button"
                className={[object.key === selectedKey ? 'is-selected' : '', code ? '' : 'no-code']
                  .filter(Boolean)
                  .join(' ') || undefined}
                onClick={() => onSelect(object.key)}
              >
                {code && <span className="cat-code">{code}</span>}
                <L className="cat-name" en={en.name} it={it.name} />
                <L className="cat-dist" en={formatDistanceShort(object, 'en')} it={formatDistanceShort(object, 'it')} />
              </button>
            </li>
          );
        })}
      </ul>
      {results.length === 0 && (
        <p className="catalog-empty">
          <L en={messages.en.noObjectsMatch} it={messages.it.noObjectsMatch} />
        </p>
      )}
      <div className="catalog-foot">
        <button type="button" className="text-link" onClick={onOverview}>
          <L en={messages.en.overview} it={messages.it.overview} />
        </button>
        <label className="stars-toggle">
          <input type="checkbox" checked={stars} onChange={(event) => onStars(event.target.checked)} />
          <L en={messages.en.starfield} it={messages.it.starfield} />
        </label>
      </div>
      <p className="catalog-hint">
        <L en={messages.en.catalogHint} it={messages.it.catalogHint} />
      </p>
    </aside>
  );
}
