'use client';

import { Html } from '@react-three/drei';
import { AdditiveBlending } from 'three';
import { L } from '@/src/lib/i18n';
import { messages } from '@/src/lib/messages';

export function Earth() {
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.42, 40, 40]} />
        <meshStandardMaterial color="#1d4e86" roughness={0.62} metalness={0.12} emissive="#07182e" emissiveIntensity={0.55} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.56, 32, 32]} />
        <meshBasicMaterial color="#8ec5ff" transparent opacity={0.18} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </mesh>
      <Html position={[0, -1.05, 0]} center zIndexRange={[6, 0]} style={{ pointerEvents: 'none' }}>
        <div className="earth-label">
          <L en={messages.en.earth} it={messages.it.earth} />
        </div>
      </Html>
    </group>
  );
}
