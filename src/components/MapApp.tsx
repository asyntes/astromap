'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { findObject } from '@/src/lib/catalog';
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
  const skip = () => setPhase('live');

  return (
    <div
      data-phase={phase}
      className={`app${selected ? ' has-panel' : ''}${catalogOpen && phase === 'live' ? ' has-catalog' : ''}${phase === 'intro' ? ' is-intro' : ''}`}
    >
      <p className="sr-only">
        astromap by asyntes. A three-dimensional map of deep-sky and solar-system objects photographed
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
