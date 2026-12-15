'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { findObject } from '@/src/lib/catalog';
import type { FrameInsets } from './scene/SkyCanvas';
import { Catalog } from './Catalog';
import { Footer } from './Footer';
import { Header } from './Header';
import { Lightbox } from './Lightbox';
import { ObjectPanel } from './ObjectPanel';

const SkyCanvas = dynamic(() => import('./scene/SkyCanvas'), {
  ssr: false,
  loading: () => <div className="boot-screen" aria-hidden="true" />,
});

type Phase = 'boot' | 'intro' | 'live';

const ZERO_FRAME: FrameInsets = { left: 0, right: 0, top: 0, bottom: 0 };

function useFrameInsets(active: boolean, catalogOpen: boolean, panelOpen: boolean): FrameInsets {
  const [insets, setInsets] = useState<FrameInsets>(ZERO_FRAME);

  useEffect(() => {
    if (!active) {
      setInsets(ZERO_FRAME);
      return;
    }

    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let left = 0;
      let right = 0;
      let top = 0;
      let bottom = 0;
      // On a wide screen the list and the detail panel are overlays. The map
      // stays centred in the full viewport and does not move when they open.
      if (vw > 768) {
        setInsets((current) =>
          current.left === 0 && current.right === 0 && current.top === 0 && current.bottom === 0
            ? current
            : ZERO_FRAME,
        );
        return;
      }

      const header = document.querySelector('.app-header');
      if (header) top = Math.max(0, header.getBoundingClientRect().bottom);

      const cover = (element: Element | null) => {
        if (!element) return;
        const rect = element.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const style = getComputedStyle(element);
        if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return;
        const sheet = rect.width > vw * 0.75 && rect.top > vh * 0.3;
        if (sheet) {
          bottom = Math.max(bottom, vh - rect.top);
          return;
        }
        if (rect.left < vw * 0.45) left = Math.max(left, rect.right);
        if (rect.right > vw * 0.55) right = Math.max(right, vw - rect.left);
      };

      cover(document.querySelector('.catalog'));
      cover(document.querySelector('.object-panel'));
      setInsets((current) =>
        current.left === left && current.right === right && current.top === top && current.bottom === bottom
          ? current
          : { left, right, top, bottom },
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    document.querySelectorAll('.catalog, .object-panel, .app-header').forEach((element) => observer.observe(element));
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [active, catalogOpen, panelOpen]);

  return insets;
}

export function MapApp() {
  const [phase, setPhase] = useState<Phase>('boot');
  const [reduceMotion, setReduceMotion] = useState(false);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [fly, setFly] = useState<{ token: number; key: string | null }>({ token: 0, key: null });
  const [stars, setStars] = useState(true);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const linked = findObject(params.get('object'));
      const skip = reduce || params.get('intro') === 'skip' || linked !== null;
      const mobile = window.matchMedia('(max-width: 768px)').matches;
      setReduceMotion(reduce);
      setCatalogOpen(!mobile);
      if (linked) {
        setSelectedKey(linked.key);
        setFly({ token: 1, key: linked.key });
      }
      setPhase(skip ? 'live' : 'intro');
    } catch (error) {
      console.error('astromap failed to start', error);
      setPhase('live');
    }
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (lightbox) {
        setLightbox(null);
        return;
      }
      if (phase === 'intro') {
        setPhase('live');
        return;
      }
      if (selectedKey) setSelectedKey(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, phase, selectedKey]);

  const selected = findObject(selectedKey);
  const frame = useFrameInsets(phase === 'live', catalogOpen, selected !== null);
  const skip = () => setPhase('live');

  return (
    <div
      data-phase={phase}
      className={`app${selected ? ' has-panel' : ''}${catalogOpen && phase === 'live' ? ' has-catalog' : ''}${phase === 'intro' ? ' is-intro' : ''}`}
    >
      <p className="sr-only">
        astromap by Asyntes. A three-dimensional map of deep-sky and solar-system objects photographed
        with a ZWO Seestar S50 Pro. Each object sits at its real right ascension, declination and
        distance. The radial scale is logarithmic. Drag to orbit, scroll or pinch to zoom, and use two
        fingers to pan.
      </p>
      <div className="viewport">
        {phase !== 'boot' && (
          <SkyCanvas
            animateIntro={phase === 'intro'}
            selectedKey={selectedKey}
            flyToken={fly.token}
            flyKey={fly.key}
            showStars={stars}
            reduceMotion={reduceMotion}
            frame={frame}
            onSelect={setSelectedKey}
            onIntroDone={skip}
          />
        )}
      </div>
      <Header
        catalogOpen={catalogOpen}
        onToggleCatalog={() => {
          if (phase === 'intro') {
            setPhase('live');
            setCatalogOpen(true);
            return;
          }
          setCatalogOpen((open) => !open);
        }}
      />
      <Catalog
        open={catalogOpen && phase === 'live'}
        query={query}
        selectedKey={selectedKey}
        stars={stars}
        onQuery={setQuery}
        onSelect={(key) => {
          setSelectedKey(key);
          setFly((current) => ({ token: current.token + 1, key }));
          setPhase('live');
          if (window.matchMedia('(max-width: 768px)').matches) setCatalogOpen(false);
        }}
        onOverview={() => {
          setFly((current) => ({ token: current.token + 1, key: null }));
          setPhase('live');
        }}
        onStars={setStars}
        onClose={() => setCatalogOpen(false)}
      />
      {selected && phase !== 'intro' && (
        <ObjectPanel
          object={selected}
          onClose={() => setSelectedKey(null)}
          onOpenImage={(src, alt) => setLightbox({ src, alt })}
        />
      )}
      {phase === 'live' && (
        <button
          type="button"
          className={`objects-launcher${catalogOpen ? ' is-active' : ''}`}
          aria-expanded={catalogOpen}
          onClick={() => setCatalogOpen((open) => !open)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M4 6.5h2.2v2.2H4V6.5Zm4.2 0H20v2.2H8.2V6.5ZM4 11h2.2v2.2H4V11Zm4.2 0H20v2.2H8.2V11ZM4 15.5h2.2V17.7H4V15.5Zm4.2 0H20v2.2H8.2v-2.2Z"
            />
          </svg>
          Objects
        </button>
      )}
      <Footer />
      {phase === 'intro' && (
        <>
          <div className="intro-catch" onClick={skip} aria-hidden="true" />
          <button type="button" className="skip-button" onClick={skip}>
            Skip
          </button>
        </>
      )}
      {lightbox && <Lightbox src={lightbox.src} alt={lightbox.alt} onClose={() => setLightbox(null)} />}
    </div>
  );
}
