'use client';

import { ObjectDetails } from './ObjectDetails';
import { useI18n } from '@/src/lib/i18n';
import type { PlacedObject } from '@/src/lib/types';

type ObjectPanelProps = {
  object: PlacedObject;
  onClose: () => void;
  onOpenImage: (src: string, alt: string) => void;
};

export function ObjectPanel({ object, onClose, onOpenImage }: ObjectPanelProps) {
  const { t } = useI18n();
  const titleId = 'object-panel-title';

  return (
    <aside className="object-panel" role="dialog" aria-labelledby={titleId}>
      <div className="panel-bar">
        <div className="panel-grabber" aria-hidden="true" />
        <button type="button" className="icon-button" onClick={onClose} aria-label={t.closeDetails}>
          ×
        </button>
      </div>
      <div className="panel-scroll">
        <ObjectDetails object={object} titleId={titleId} onOpenImage={onOpenImage} />
      </div>
    </aside>
  );
}
