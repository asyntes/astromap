'use client';

import { useEffect, useState } from 'react';

const CREDIT =
  'Photographed from my backyard in southern Italy with a ZWO Seestar S50 Pro. Distances use a logarithmic scale.';

export function Footer() {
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
      <p className="footer-copy">{CREDIT}</p>
      <button
        type="button"
        className="footer-info"
        aria-label="About this map"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        i
      </button>
      {open && <p className="footer-pop">{CREDIT}</p>}
    </footer>
  );
}
