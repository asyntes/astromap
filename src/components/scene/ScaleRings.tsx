'use client';

import { useMemo, useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineSegments,
  type Group,
  type MeshBasicMaterial,
} from 'three';
import { ringLabel } from '@/src/lib/display';
import { L } from '@/src/lib/i18n';
import type { IntroState } from '@/src/lib/intro';
import { messages } from '@/src/lib/messages';
import { logRadius, RING_TICKS, segment } from '@/src/lib/scale';

function graticule(radius: number): LineSegments {
  const positions: number[] = [];
  const steps = 80;
  for (let m = 0; m < 8; m += 1) {
    const ra = (m / 8) * Math.PI * 2;
    for (let i = 0; i < steps; i += 1) {
      const d0 = -Math.PI / 2 + (i / steps) * Math.PI;
      const d1 = -Math.PI / 2 + ((i + 1) / steps) * Math.PI;
      const p = (dec: number) => {
        const c = Math.cos(dec);
        return [radius * c * Math.cos(ra), radius * Math.sin(dec), radius * c * Math.sin(ra)];
      };
      positions.push(...p(d0), ...p(d1));
    }
  }
  for (const deg of [-60, -30, 30, 60]) {
    const dec = (deg * Math.PI) / 180;
    const r = radius * Math.cos(dec);
    const y = radius * Math.sin(dec);
    for (let i = 0; i < steps; i += 1) {
      const a0 = (i / steps) * Math.PI * 2;
      const a1 = ((i + 1) / steps) * Math.PI * 2;
      positions.push(Math.cos(a0) * r, y, Math.sin(a0) * r, Math.cos(a1) * r, y, Math.sin(a1) * r);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  const material = new LineBasicMaterial({
    color: '#ffffff',
    transparent: true,
    opacity: 0.1,
    toneMapped: false,
  });
  return new LineSegments(geometry, material);
}

export function ScaleRings({ intro }: { intro: React.RefObject<IntroState> }) {
  const group = useRef<Group>(null);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const shell = useMemo(() => graticule(logRadius(10_000)), []);

  useFrame(() => {
    const elapsed = intro.current?.elapsed ?? 0;
    const skipped = intro.current?.skipped ?? false;
    const reveal = skipped ? 1 : segment(elapsed, 1.85, 4.35);
    const root = group.current;
    if (root) root.visible = reveal > 0.03;
    root?.traverse((obj) => {
      const material = (obj as { material?: MeshBasicMaterial | LineBasicMaterial }).material;
      if (!material || !('opacity' in material)) return;
      const data = obj.userData as { baseOpacity?: number };
      if (data.baseOpacity === undefined) data.baseOpacity = material.opacity;
      material.opacity = data.baseOpacity * reveal;
    });
    labels.current.forEach((label) => {
      if (label) label.style.opacity = String(reveal);
    });
    const shellMaterial = shell.material as LineBasicMaterial;
    shellMaterial.opacity = 0.11 * reveal;
  });

  const pole = logRadius(1_000_000);

  return (
    <group ref={group}>
      <primitive object={shell} />
      {RING_TICKS.map((tick, index) => {
        const radius = logRadius(tick.ly);
        const band = Math.max(0.035, radius * 0.0035);
        return (
          <group key={tick.label}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[radius - band, radius + band, 128]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={index === 0 ? 0.16 : 0.28} depthWrite={false} side={DoubleSide} toneMapped={false} />
            </mesh>
            <Html position={[radius, 0.35, 0]} center zIndexRange={[4, 0]} style={{ pointerEvents: 'none' }}>
              <div
                ref={(node) => {
                  labels.current[index] = node;
                }}
                className="ring-label"
              >
                <L en={ringLabel(tick.ly, 'en')} it={ringLabel(tick.ly, 'it')} />
              </div>
            </Html>
          </group>
        );
      })}
      <mesh position={[0, pole / 2, 0]}>
        <cylinderGeometry args={[0.02, 0.02, pole, 6]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.18} depthWrite={false} toneMapped={false} />
      </mesh>
      <Html position={[0, pole + 1.4, 0]} center zIndexRange={[4, 0]} style={{ pointerEvents: 'none' }}>
        <div
          ref={(node) => {
            labels.current[RING_TICKS.length] = node;
          }}
          className="ring-label"
        >
          <L en={messages.en.northCelestialPole} it={messages.it.northCelestialPole} />
        </div>
      </Html>
    </group>
  );
}
