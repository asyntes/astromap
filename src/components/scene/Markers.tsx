'use client';

import { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, type Group } from 'three';
import type { IntroState } from '@/src/lib/intro';
import { markerColor, markerTitle } from '@/src/lib/display';
import { segment } from '@/src/lib/scale';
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
  const label = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);
  const color = markerColor(object);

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
    if (visual.current) {
      const grow = Math.min(1, reveal / 0.22);
      const pulse = selected && !reduceMotion ? 1 + Math.sin(state.clock.elapsedTime * 3) * 0.07 : 1;
      const hover = hovered ? 1.22 : 1;
      visual.current.scale.setScalar(grow * pulse * hover);
    }
    if (label.current) {
      const opacity = Math.min(1, Math.max(0, (reveal - 0.42) / 0.22));
      label.current.style.opacity = String(opacity);
      label.current.style.pointerEvents = interactive && opacity > 0.6 ? 'auto' : 'none';
    }
  });

  return (
    <group ref={group}>
      <group ref={visual}>
        <mesh
          onClick={(event) => {
            event.stopPropagation();
            if (interactive) onSelect(object.key);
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
          <sphereGeometry args={[1.25, 14, 14]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.28, 24, 24]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.62, 18, 18]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={hovered || selected ? 0.34 : 0.16}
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
            opacity={selected ? 0.16 : hovered ? 0.1 : 0.05}
            depthWrite={false}
            blending={AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
        {selected && (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.78, 0.03, 8, 40]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
        )}
      </group>
      <Html center distanceFactor={11} zIndexRange={[8, 0]} style={{ pointerEvents: 'none' }}>
        <button
          ref={label}
          type="button"
          className={`marker-label${selected ? ' is-selected' : ''}`}
          style={{ opacity: 0 }}
          onClick={(event) => {
            event.stopPropagation();
            onSelect(object.key);
          }}
        >
          {markerTitle(object)}
        </button>
      </Html>
    </group>
  );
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
