'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { findObject } from '@/src/lib/catalog';
import type { FrameInsets } from './scene/SkyCanvas';
import { Catalog } from './Catalog';
import { MobileSheet } from './MobileSheet';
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

const MOBILE_QUERY = '(max-width: 768px), (max-height: 520px) and (max-width: 940px)';

function useMobileLayout(): boolean {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(MOBILE_QUERY);
    const apply = () => setMobile(query.matches);
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);
  return mobile;
}

/** Keep the map centred in the gap between the header and the bottom chrome, or above an open detail sheet. */
function useSceneFrame(mobile: boolean, detailOpen: boolean): FrameInsets {
  const [frame, setFrame] = useState<FrameInsets>(ZERO_FRAME);
  useEffect(() => {
    if (!mobile) {
      setFrame(ZERO_FRAME);
      return;
    }
    const measure = () => {
      const header = document.querySelector('.app-header')?.getBoundingClientRect();
      const top = header ? Math.max(0, Math.round(header.bottom)) : 0;
      let bottom = 0;
      const sheet = detailOpen ? document.querySelector('.mobile-sheet')?.getBoundingClientRect() : null;
      if (sheet && sheet.height > 80) {
        bottom = Math.max(0, Math.round(window.innerHeight - sheet.top));
      } else {
        const button = document.querySelector('.objects-launcher')?.getBoundingClientRect();
        if (button && button.height > 0) bottom = Math.max(0, Math.round(window.innerHeight - button.top));
      }
      setFrame((current) =>
        current.top === top && current.bottom === bottom && current.left === 0 && current.right === 0
          ? current
          : { left: 0, right: 0, top, bottom },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    document.querySelectorAll('.app-header, .objects-launcher, .mobile-sheet').forEach((element) => observer.observe(element));
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [mobile, detailOpen]);
  return frame;
}

export function MapApp() {
  const mapRef = useRef<HTMLDivElement>(null);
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
      const mobile = window.matchMedia(MOBILE_QUERY).matches;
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

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const block = (event: Event) => {
      event.preventDefault();
    };
    const clearSelection = () => {
      window.getSelection()?.removeAllRanges();
    };
    const blocking: AddEventListenerOptions = { passive: false };
    map.addEventListener('selectstart', block, blocking);
    map.addEventListener('contextmenu', block, blocking);
    map.addEventListener('dragstart', block, blocking);
    map.addEventListener('touchstart', clearSelection);
    return () => {
      map.removeEventListener('selectstart', block);
      map.removeEventListener('contextmenu', block);
      map.removeEventListener('dragstart', block);
      map.removeEventListener('touchstart', clearSelection);
    };
  }, []);

  const selected = findObject(selectedKey);
  const mobile = useMobileLayout();
  const frame = useSceneFrame(mobile, mobile && catalogOpen && phase === 'live' && selected !== null);
  const skip = () => setPhase('live');
  const openObject = (key: string, flyTo: boolean) => {
    setSelectedKey(key);
    setPhase('live');
    if (flyTo) setFly((current) => ({ token: current.token + 1, key }));
    if (mobile) setCatalogOpen(true);
  };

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
      <div className="viewport" ref={mapRef}>
        {phase !== 'boot' && (
          <SkyCanvas
            animateIntro={phase === 'intro'}
            selectedKey={selectedKey}
            flyToken={fly.token}
            flyKey={fly.key}
            showStars={stars}
            reduceMotion={reduceMotion}
            frame={frame}
            onSelect={(key) => openObject(key, mobile)}
            onIntroDone={skip}
          />
        )}
      </div>
      <Header />
      <Catalog
        open={!mobile && catalogOpen && phase === 'live'}
        query={query}
        selectedKey={selectedKey}
        stars={stars}
        onQuery={setQuery}
        onSelect={(key) => {
          setSelectedKey(key);
          setFly((current) => ({ token: current.token + 1, key }));
          setPhase('live');
          if (mobile) setCatalogOpen(true);
        }}
        onOverview={() => {
          setFly((current) => ({ token: current.token + 1, key: null }));
          setPhase('live');
        }}
        onStars={setStars}
        onClose={() => setCatalogOpen(false)}
      />
      {selected && phase !== 'intro' && !mobile && (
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
      {mobile && (
        <MobileSheet
          open={catalogOpen && phase === 'live'}
          object={selected}
          query={query}
          onQuery={setQuery}
          onOpenObject={(key) => openObject(key, true)}
          onBack={() => setSelectedKey(null)}
          onClose={() => {
            setCatalogOpen(false);
            setSelectedKey(null);
          }}
          onOpenImage={(src, alt) => setLightbox({ src, alt })}
        />
      )}
      {lightbox && <Lightbox src={lightbox.src} alt={lightbox.alt} onClose={() => setLightbox(null)} />}
    </div>
  );
}
