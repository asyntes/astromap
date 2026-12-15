'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  AdditiveBlending,
  BackSide,
  CanvasTexture,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  SRGBColorSpace,
  Vector3,
  type Material,
} from 'three';
import type { IntroState } from '@/src/lib/intro';
import { INTRO_END } from '@/src/lib/intro';
import { segment } from '@/src/lib/scale';
import type { PlacedObject } from '@/src/lib/types';

const UP = new Vector3(0, 1, 0);
const DIR = new Vector3();

function useEngraving(): CanvasTexture {
  return useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      const empty = new CanvasTexture(canvas);
      return empty;
    }
    ctx.clearRect(0, 0, 1024, 512);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i += 1) {
      const x = (i / 24) * 1024;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    for (let i = 1; i < 10; i += 1) {
      const y = (i / 10) * 512;
      ctx.lineWidth = i === 5 ? 4 : 1.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }
    ctx.lineWidth = 2;
    for (let i = 0; i < 36; i += 1) {
      const x = (i + 0.5) * (1024 / 36);
      const y = 256;
      ctx.beginPath();
      ctx.moveTo(x, y - 20);
      ctx.lineTo(x + 11, y);
      ctx.lineTo(x, y + 20);
      ctx.lineTo(x - 11, y);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 97) % 1024;
      const y = (i * 53) % 512;
      ctx.beginPath();
      ctx.arc(x, y, i % 6 === 0 ? 3.2 : 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    texture.needsUpdate = true;
    return texture;
  }, []);
}

function Hemisphere({ phiStart, bump }: { phiStart: number; bump: CanvasTexture }) {
  return (
    <group>
      <mesh>
        <sphereGeometry args={[1.68, 72, 48, phiStart, Math.PI]} />
        <meshStandardMaterial
          color="#f0c14b"
          emissive="#c47d12"
          emissiveIntensity={0.42}
          metalness={0.62}
          roughness={0.32}
          bumpMap={bump}
          bumpScale={0.03}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.58, 48, 32, phiStart, Math.PI]} />
        <meshStandardMaterial color="#3d2c12" metalness={0.5} roughness={0.68} side={BackSide} />
      </mesh>
    </group>
  );
}

function Ring({
  radius,
  tube,
  rotation,
  position,
}: {
  radius: number;
  tube: number;
  rotation?: [number, number, number];
  position?: [number, number, number];
}) {
  return (
    <mesh rotation={rotation} position={position}>
      <torusGeometry args={[radius, tube, 12, 96]} />
      <meshStandardMaterial color="#f3d792" metalness={0.95} roughness={0.24} />
    </mesh>
  );
}

function Armillary() {
  const radius = 1.8;
  return (
    <group>
      <Ring radius={radius} tube={0.022} rotation={[Math.PI / 2, 0, 0]} />
      <Ring radius={radius} tube={0.014} />
      <Ring radius={radius * 0.98} tube={0.012} rotation={[0, Math.PI / 2, 0]} />
      <group rotation={[0, 0, (23.4 * Math.PI) / 180]}>
        <Ring radius={radius * 1.04} tube={0.011} rotation={[Math.PI / 2, 0, 0]} />
      </group>
      {[40, -40, 68, -68].map((deg) => {
        const a = (deg * Math.PI) / 180;
        return (
          <Ring
            key={deg}
            radius={Math.cos(a) * radius}
            tube={0.008}
            rotation={[Math.PI / 2, 0, 0]}
            position={[0, Math.sin(a) * radius, 0]}
          />
        );
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * radius, 0, Math.sin(a) * radius]}>
            <sphereGeometry args={[0.038, 12, 12]} />
            <meshStandardMaterial color="#ffe7ad" metalness={1} roughness={0.18} />
          </mesh>
        );
      })}
    </group>
  );
}

export function IntroGlobe({ intro }: { intro: React.RefObject<IntroState> }) {
  const root = useRef<Group>(null);
  const rings = useRef<Group>(null);
  const right = useRef<Group>(null);
  const left = useRef<Group>(null);
  const spin = useRef(0);
  const bump = useEngraving();

  useFrame((_, dt) => {
    const elapsed = intro.current?.elapsed ?? 0;
    const rootGroup = root.current;
    if (!rootGroup) return;
    if (intro.current?.skipped || elapsed > INTRO_END) {
      rootGroup.visible = false;
      return;
    }
    const open = segment(elapsed, 1.15, 2.85);
    const fade = 1 - segment(elapsed, 3.2, 4.55);
    spin.current += dt * 0.22 * (1 - open);
    rootGroup.visible = fade > 0.025;
    rootGroup.rotation.y = spin.current;
    if (right.current) right.current.rotation.y = -open * 1.2;
    if (left.current) left.current.rotation.y = open * 1.2;
    if (rings.current) rings.current.scale.setScalar(1 + segment(elapsed, 2.1, 4.2) * 1.65);
    rootGroup.traverse((obj) => {
      const mesh = obj as Mesh;
      if (!mesh.isMesh) return;
      const mat = mesh.material as Material & { opacity: number; transparent: boolean; depthWrite: boolean };
      if (!mat || Array.isArray(mesh.material)) return;
      const data = mesh.userData as { baseOpacity?: number; baseDepthWrite?: boolean };
      if (data.baseOpacity === undefined) data.baseOpacity = mat.opacity;
      if (data.baseDepthWrite === undefined) data.baseDepthWrite = mat.depthWrite;
      mat.opacity = data.baseOpacity * fade;
      mat.transparent = fade < 0.995;
      mat.depthWrite = fade > 0.82 && data.baseDepthWrite !== false;
    });
  });

  return (
    <group ref={root}>
      <group ref={right}>
        <Hemisphere phiStart={Math.PI / 2} bump={bump} />
      </group>
      <group ref={left}>
        <Hemisphere phiStart={Math.PI * 1.5} bump={bump} />
      </group>
      <group ref={rings}>
        <Armillary />
      </group>
      <mesh>
        <sphereGeometry args={[0.26, 24, 24]} />
        <meshBasicMaterial color="#fff6dc" toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.72, 20, 20]} />
        <meshBasicMaterial
          color="#ffcc74"
          transparent
          opacity={0.4}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

export function ProjectionShafts({
  objects,
  intro,
}: {
  objects: PlacedObject[];
  intro: React.RefObject<IntroState>;
}) {
  const material = useMemo(
    () =>
      new MeshBasicMaterial({
        color: '#ffe2ad',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        toneMapped: false,
      }),
    [],
  );
  const meshes = useRef<(Mesh | null)[]>([]);
  const quaternion = useMemo(() => new Quaternion(), []);

  useFrame(() => {
    const elapsed = intro.current?.elapsed ?? 0;
    const skipped = intro.current?.skipped ?? false;
    const reveal = skipped ? 1 : segment(elapsed, 1.45, 4.05);
    const glow = skipped ? 0 : Math.sin(Math.min(1, Math.max(0, (elapsed - 1.35) / 2.9)) * Math.PI);
    material.opacity = 0.22 * glow;
    objects.forEach((object, index) => {
      const mesh = meshes.current[index];
      if (!mesh) return;
      const length = object.radius * reveal;
      mesh.visible = glow > 0.03 && length > 0.4;
      if (!mesh.visible) return;
      DIR.set(object.position[0], object.position[1], object.position[2]).normalize();
      quaternion.setFromUnitVectors(UP, DIR);
      mesh.quaternion.copy(quaternion);
      mesh.position.copy(DIR).multiplyScalar(length / 2);
      mesh.scale.set(1, length, 1);
    });
  });

  return (
    <group>
      {objects.map((object, index) => (
        <mesh
          key={object.key}
          ref={(node) => {
            meshes.current[index] = node;
          }}
          material={material}
          visible={false}
        >
          <coneGeometry args={[0.14, 1, 10, 1, true]} />
        </mesh>
      ))}
    </group>
  );
}
