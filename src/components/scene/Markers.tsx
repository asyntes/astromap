'use client';

import { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { AdditiveBlending, Vector3, type Group, type Mesh, type PerspectiveCamera } from 'three';
import type { IntroState } from '@/src/lib/intro';
import { markerColor, markerTitle } from '@/src/lib/display';
import { L } from '@/src/lib/i18n';
import { segment } from '@/src/lib/scale';
import { placedObjects } from '@/src/lib/catalog';
import type { PlacedObject } from '@/src/lib/types';

function Marker({
  object,
  selected,
  interactive,
  reduceMotion,
  intro,
  onSelect,
}: {
  object: PlacedObject;
  selected: boolean;
  interactive: boolean;
  reduceMotion: boolean;
  intro: React.RefObject<IntroState>;
  onSelect: (key: string) => void;
}) {
  const group = useRef<Group>(null);
  const visual = useRef<Group>(null);
  const hit = useRef<Mesh>(null);
  const label = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);
  const color = markerColor(object);
  const pinnedLabels = useThree((state) => state.size.width <= 768 || (state.size.height <= 520 && state.size.width <= 940));
  const get = useThree((state) => state.get);
  const pickKey = (event: ThreeEvent<MouseEvent>) => {
    const { camera, size, gl } = get();
    const phone = size.width <= 768 || (size.height <= 520 && size.width <= 940);
    if (!phone) return object.key;
    const rect = gl.domElement.getBoundingClientRect();
    const x = event.nativeEvent.clientX - rect.left;
    const y = event.nativeEvent.clientY - rect.top;
    const point = new Vector3();
    let best = object.key;
    let bestDistance = 28;
    for (const candidate of placedObjects) {
      point.set(candidate.position[0], candidate.position[1], candidate.position[2]).project(camera);
      if (point.z < -1 || point.z > 1) continue;
      const sx = (point.x * 0.5 + 0.5) * rect.width;
      const sy = (-point.y * 0.5 + 0.5) * rect.height;
      const distance = Math.hypot(sx - x, sy - y);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = candidate.key;
      }
    }
    return best;
  };

  useEffect(() => () => {
    document.body.style.cursor = '';
  }, []);

  useFrame((state) => {
    const elapsed = intro.current?.elapsed ?? 0;
    const skipped = intro.current?.skipped ?? false;
    const reveal = skipped ? 1 : segment(elapsed, 1.45, 4.15);
    const placed = group.current;
    if (placed) {
      const scale = object.radius === 0 ? 0 : reveal;
      placed.position.set(object.position[0] * scale, object.position[1] * scale, object.position[2] * scale);
      placed.visible = reveal > 0.012;
    }
    const phoneView = state.size.width <= 768 || (state.size.height <= 520 && state.size.width <= 940);
    let worldPerPixel = 0.1;
    if (group.current && 'fov' in state.camera) {
      const cam = state.camera as PerspectiveCamera;
      const dist = Math.max(0.5, cam.position.distanceTo(group.current.position));
      const fov = (cam.fov * Math.PI) / 180;
      worldPerPixel = (2 * Math.tan(fov / 2) * dist) / Math.max(state.size.height, 1);
    }
    if (visual.current) {
      const grow = Math.min(1, reveal / 0.22);
      const pulse = selected && !reduceMotion ? 1 + Math.sin(state.clock.elapsedTime * 3) * 0.07 : 1;
      const hover = hovered ? 1.22 : 1;
      let scale = grow * pulse * hover;
      if (phoneView) {
        const coreRadiusPx = selected ? 4.2 : 3.6;
        scale *= (coreRadiusPx * worldPerPixel) / 0.28;
      }
      visual.current.scale.setScalar(scale);
    }
    if (hit.current) {
      hit.current.scale.setScalar(phoneView ? Math.max(1, (22 * worldPerPixel) / 1.25) : 1);
    }
    if (label.current && group.current) {
      const opacity = Math.min(1, Math.max(0, (reveal - 0.42) / 0.22));
      label.current.style.opacity = String(opacity);
      label.current.style.pointerEvents = interactive && opacity > 0.6 ? 'auto' : 'none';
      label.current.dataset.z = String(state.camera.position.distanceTo(group.current.position));
      if (pinnedLabels && 'fov' in state.camera) {
        const cam = state.camera as PerspectiveCamera;
        const point = group.current.position.clone();
        point.project(cam);
        const sx = (point.x * 0.5 + 0.5) * state.size.width;
        const sy = (-point.y * 0.5 + 0.5) * state.size.height;
        const vx = sx - state.size.width / 2;
        const vy = sy - state.size.height / 2;
        const len = Math.hypot(vx, vy) || 1;
        let dx = (vx / len) * 16;
        let dy = (vy / len) * 12 - 14;
        const halfW = 70;
        if (sx + dx - halfW < 8) dx += 8 - (sx + dx - halfW);
        if (sx + dx + halfW > state.size.width - 8) dx -= sx + dx + halfW - (state.size.width - 8);
        if (sy + dy < 64) dy += 64 - (sy + dy);
        const next = `${Math.round(dx)}px ${Math.round(dy)}px`;
        if (label.current.style.translate !== next) label.current.style.translate = next;
      } else if (label.current.style.translate) {
        label.current.style.translate = '';
      }
    }
  });

  return (
    <group ref={group}>
      <mesh
        ref={hit}
        onClick={(event) => {
          event.stopPropagation();
          if (interactive) onSelect(pickKey(event));
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          if (!interactive) return;
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = '';
        }}
      >
        <sphereGeometry args={[1.25, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
      <group ref={visual}>
        <mesh>
          <sphereGeometry args={[0.28, 24, 24]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.62, 18, 18]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={pinnedLabels ? (hovered || selected ? 0.4 : 0.3) : hovered || selected ? 0.34 : 0.16}
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.05, 16, 16]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={pinnedLabels ? (selected ? 0.06 : 0.1) : selected ? 0.16 : hovered ? 0.1 : 0.05}
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
        {selected && !pinnedLabels && (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.78, 0.03, 8, 40]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
        )}
        {selected && pinnedLabels && (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.2, 0.1, 10, 48]} />
            <meshBasicMaterial color="#fff6e0" transparent opacity={0.95} toneMapped={false} />
          </mesh>
        )}
      </group>
      <Html
        center
        distanceFactor={pinnedLabels ? undefined : 11}
        zIndexRange={[8, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <button
          ref={label}
          type="button"
          className={`marker-label${selected ? ' is-selected' : ''}`}
          data-key={object.key}
          style={{ opacity: 0 }}
          onClick={(event) => {
            event.stopPropagation();
            onSelect(object.key);
          }}
        >
          <L en={markerTitle(object, 'en')} it={markerTitle(object, 'it')} />
        </button>
      </Html>
    </group>
  );
}

function overlaps(a: DOMRect, b: DOMRect): boolean {
  return a.left < b.right + 3 && a.right + 3 > b.left && a.top < b.bottom + 3 && a.bottom + 3 > b.top;
}

function Declutter({ selectedKey }: { selectedKey: string | null }) {
  useFrame(() => {
    const phone = window.innerWidth <= 768 || (window.innerHeight <= 520 && window.innerWidth <= 940);
    const chrome = phone
      ? [...document.querySelectorAll<HTMLElement>('.app-header, .app-footer, .objects-launcher, .mobile-sheet')]
          .filter((node) => {
            const style = getComputedStyle(node);
            return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity) > 0;
          })
          .map((node) => node.getBoundingClientRect())
          .filter((box) => box.width > 0 && box.height > 0)
      : [];
    const nodes = [...document.querySelectorAll<HTMLButtonElement>('.marker-label')];
    const ranked = nodes
      .map((node) => ({ node, box: node.getBoundingClientRect(), z: Number(node.dataset.z ?? 0) }))
      .sort((a, b) => {
        if (a.node.dataset.key === selectedKey) return -1;
        if (b.node.dataset.key === selectedKey) return 1;
        return a.z - b.z;
      });
    const kept: DOMRect[] = [];
    for (const item of ranked) {
      const selected = item.node.dataset.key === selectedKey;
      const crowded = kept.some((box) => overlaps(box, item.box));
      const offscreen =
        item.box.right < 0 || item.box.bottom < 0 || item.box.left > window.innerWidth || item.box.top > window.innerHeight;
      const underChrome = phone && chrome.some((box) => overlaps(box, item.box));
      item.node.style.visibility = (crowded || underChrome) && !selected ? 'hidden' : offscreen ? 'hidden' : 'visible';
      if (!crowded && !underChrome) kept.push(item.box);
    }
    if (!phone) return;
    for (const node of document.querySelectorAll<HTMLElement>('.ring-label, .earth-label')) {
      const box = node.getBoundingClientRect();
      const underChrome = chrome.some((zone) => overlaps(zone, box));
      const offscreen = box.bottom < 0 || box.top > window.innerHeight || box.right < 0 || box.left > window.innerWidth;
      node.style.visibility = underChrome || offscreen ? 'hidden' : 'visible';
    }
  });
  return null;
}

export function Markers({
  objects,
  selectedKey,
  interactive,
  reduceMotion,
  intro,
  onSelect,
}: {
  objects: PlacedObject[];
  selectedKey: string | null;
  interactive: boolean;
  reduceMotion: boolean;
  intro: React.RefObject<IntroState>;
  onSelect: (key: string) => void;
}) {
  return (
    <group>
      <Declutter selectedKey={selectedKey} />
      {objects.map((object) => (
        <Marker
          key={object.key}
          object={object}
          selected={object.key === selectedKey}
          interactive={interactive}
          reduceMotion={reduceMotion}
          intro={intro}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}
