'use client';

import { displayParts, formatDistanceShort, matchesQuery } from '@/src/lib/display';
import { placedObjects } from '@/src/lib/catalog';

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
  if (!open) return null;
  const results = placedObjects.filter((object) => matchesQuery(object, query));

  return (
    <aside className="catalog" aria-label="Objects">
      <div className="catalog-bar">
        <h2>Objects</h2>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Close object list">
          ×
        </button>
      </div>
      <label className="sr-only" htmlFor="object-search">
        Search objects
      </label>
      <input
        id="object-search"
        className="search"
        type="search"
        placeholder="Search objects"
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        autoComplete="off"
      />
      <ul className="catalog-list">
        {results.map((object) => {
          const parts = displayParts(object);
          return (
            <li key={object.key}>
              <button
                type="button"
                className={[object.key === selectedKey ? 'is-selected' : '', parts.code ? '' : 'no-code']
                  .filter(Boolean)
                  .join(' ') || undefined}
                onClick={() => onSelect(object.key)}
              >
                {parts.code && <span className="cat-code">{parts.code}</span>}
                <span className="cat-name">{parts.name}</span>
                <span className="cat-dist">{formatDistanceShort(object)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {results.length === 0 && <p className="catalog-empty">No objects match.</p>}
      <div className="catalog-foot">
        <button type="button" className="text-link" onClick={onOverview}>
          Overview
        </button>
        <label className="stars-toggle">
          <input type="checkbox" checked={stars} onChange={(event) => onStars(event.target.checked)} />
          Starfield
        </label>
      </div>
      <p className="catalog-hint">Drag to orbit. Scroll or pinch to zoom. Two fingers to pan.</p>
    </aside>
  );
}
