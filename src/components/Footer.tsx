'use client';

import { useEffect, useState } from 'react';
import { L, useI18n } from '@/src/lib/i18n';
import { messages } from '@/src/lib/messages';

export function Footer() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest('.app-footer')) return;
      setOpen(false);
    };
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, [open]);

  return (
    <footer className="app-footer">
      <p className="footer-copy">
        <L en={messages.en.footerCredit} it={messages.it.footerCredit} />
      </p>
      <button
        type="button"
        className="footer-info"
        aria-label={t.aboutThisMap}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        i
      </button>
      {open && (
        <p className="footer-pop">
          <L en={messages.en.footerCredit} it={messages.it.footerCredit} />
        </p>
      )}
    </footer>
  );
}
