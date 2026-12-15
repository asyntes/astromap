'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { ACESFilmicToneMapping, PerspectiveCamera, TOUCH, Vector3 } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { findObject, placedObjects } from '@/src/lib/catalog';
import type { IntroState } from '@/src/lib/intro';
import { INTRO_END } from '@/src/lib/intro';
import { INTRO_CAMERA, OVERVIEW_CAMERA, overviewForViewport, segment, zoomLimits } from '@/src/lib/scale';

export type FrameInsets = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};
import { Earth } from './Earth';
import { IntroGlobe, ProjectionShafts } from './IntroGlobe';
import { Markers } from './Markers';
import { ScaleRings } from './ScaleRings';

function FrameCamera({ insets }: { insets: FrameInsets }) {
  const camera = useThree((state) => state.camera);
  const width = useThree((state) => state.size.width);
  const height = useThree((state) => state.size.height);
  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const narrow = width / Math.max(height, 1) < 0.9;
    camera.fov = narrow ? 62 : 46;
    // Positive dx/dy move the image right/down so the target sits in the
    // gap between the object list, the detail panel and the header.
    const dx = (insets.left - insets.right) / 2;
    const dy = (insets.top - insets.bottom) / 2;
    camera.setViewOffset(width, height, -dx, -dy, width, height);
    camera.updateProjectionMatrix();
  }, [camera, width, height, insets.left, insets.right, insets.top, insets.bottom]);
  return null;
}

const INTRO_CAM = new Vector3(...INTRO_CAMERA);
const OVERVIEW_CAM = new Vector3(...OVERVIEW_CAMERA);
const ORIGIN = new Vector3();

function IntroClock({ intro, running }: { intro: React.RefObject<IntroState>; running: boolean }) {
  const start = useRef<number | null>(null);
  useFrame((state) => {
    if (!running || !intro.current || intro.current.skipped) return;
    if (start.current == null) start.current = state.clock.elapsedTime;
    intro.current.elapsed = state.clock.elapsedTime - start.current;
  });
  return null;
}

function CameraRig({
  intro,
  animateIntro,
  flyToken,
  flyKey,
  controlsRef,
  onIntroDone,
}: {
  intro: React.RefObject<IntroState>;
  animateIntro: boolean;
  flyToken: number;
  flyKey: string | null;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  onIntroDone: () => void;
}) {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const size = useThree((state) => state.size);
  const fitted = useRef(new Vector3(...OVERVIEW_CAMERA));
  const maxPerp = useMemo(() => {
    const axis = new Vector3(...OVERVIEW_CAMERA).normalize();
    let max = 0;
    for (const object of placedObjects) {
      const position = new Vector3(...object.position);
      const along = axis.dot(position);
      const perp = Math.sqrt(Math.max(0, position.lengthSq() - along * along));
      if (perp > max) max = perp;
    }
    return max;
  }, []);

  const fit = () => {
    const next = overviewForViewport(size.width, size.height, maxPerp);
    fitted.current.set(next[0], next[1], next[2]);
    const limits = zoomLimits(size.width, size.height);
    const controls = controlsRef.current;
    if (controls) {
      controls.minDistance = limits.min;
      controls.maxDistance = limits.max;
    }
  };
  const mode = useRef<'intro' | 'settle' | 'fly' | 'free'>(animateIntro ? 'intro' : 'free');
  const framed = useRef(false);
  const finished = useRef(false);
  const pose = useRef(new Vector3());
  const flyCam = useRef(new Vector3(...OVERVIEW_CAMERA));
  const flyTarget = useRef(new Vector3());

  useEffect(() => {
    const controls = controlsRef.current;
    if (!intro.current) return;
    if (!animateIntro) {
      intro.current.skipped = true;
      intro.current.elapsed = 100;
      if (mode.current === 'intro') mode.current = 'settle';
      else if (controls && mode.current === 'free' && !framed.current && size.width > 1 && size.height > 1) {
        const limits = zoomLimits(size.width, size.height);
        controls.minDistance = limits.min;
        controls.maxDistance = limits.max;
        const next = overviewForViewport(size.width, size.height, maxPerp);
        camera.position.set(next[0], next[1], next[2]);
        controls.target.copy(ORIGIN);
        controls.enabled = true;
        gl.domElement.style.touchAction = 'none';
        controls.update();
        framed.current = true;
      }
      return;
    }
    framed.current = false;
    controls?.target.copy(ORIGIN);
    controls?.update();
  }, [animateIntro, controlsRef, intro, camera, gl, size.width, size.height]);

  useEffect(() => {
    if (flyToken === 0) return;
    const controls = controlsRef.current;
    if (!intro.current) return;
    if (!flyKey) {
      const next = overviewForViewport(size.width, size.height, maxPerp);
      flyCam.current.set(next[0], next[1], next[2]);
      flyTarget.current.copy(ORIGIN);
    } else {
      const object = findObject(flyKey);
      if (!object) return;
      const position = new Vector3(...object.position);
      const dir = position.clone().normalize();
      const up = new Vector3(0, 1, 0);
      const side = new Vector3().crossVectors(dir, up);
      if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
      side.normalize();
      const distance = Math.min(28, Math.max(10, position.length() * 0.42));
      flyTarget.current.copy(position);
      flyCam.current
        .copy(position)
        .addScaledVector(side, distance * 0.9)
        .addScaledVector(up, distance * 0.5)
        .addScaledVector(dir, -distance * 0.85);
    }
    intro.current.skipped = true;
    intro.current.elapsed = 100;
    mode.current = 'fly';
    if (controls) controls.enabled = false;
  }, [flyToken, flyKey, controlsRef, intro, size.width, size.height]);

  useEffect(() => {
    const element = gl.domElement;
    const cancel = () => {
      if (mode.current === 'fly' || mode.current === 'settle') {
        mode.current = 'free';
        if (controlsRef.current) controlsRef.current.enabled = true;
      }
    };
    element.addEventListener('pointerdown', cancel);
    return () => element.removeEventListener('pointerdown', cancel);
  }, [gl, controlsRef]);

  useFrame((_, dt) => {
    const controls = controlsRef.current;
    if (!controls || !intro.current) return;
    fit();
    if (gl.domElement.style.touchAction !== 'none') gl.domElement.style.touchAction = 'none';
    const glide = 1 - Math.exp(-dt * 3.1);

    if (mode.current === 'intro') {
      const u = segment(intro.current.elapsed, 1.25, 4.85);
      pose.current.copy(INTRO_CAM).lerp(fitted.current, u);
      camera.position.copy(pose.current);
      controls.target.copy(ORIGIN);
      controls.enabled = false;
      controls.update();
      if (intro.current.elapsed >= INTRO_END && !finished.current) {
        finished.current = true;
        mode.current = 'free';
        controls.enabled = true;
        gl.domElement.style.touchAction = 'none';
        controls.update();
        onIntroDone();
      }
      return;
    }

    if (mode.current === 'settle') {
      camera.position.lerp(fitted.current, glide);
      controls.target.lerp(ORIGIN, glide);
      controls.enabled = false;
      controls.update();
      if (camera.position.distanceTo(fitted.current) < 0.8) {
        mode.current = 'free';
        controls.enabled = true;
        gl.domElement.style.touchAction = 'none';
        controls.update();
      }
      return;
    }

    if (mode.current === 'fly') {
      camera.position.lerp(flyCam.current, glide);
      controls.target.lerp(flyTarget.current, glide);
      controls.enabled = false;
      controls.update();
      if (camera.position.distanceTo(flyCam.current) < 0.35) {
        mode.current = 'free';
        controls.enabled = true;
        controls.update();
      }
    }
  });

  return null;
}

export default function SkyCanvas({
  animateIntro,
  selectedKey,
  flyToken,
  flyKey,
  showStars,
  reduceMotion,
  frame,
  onSelect,
  onIntroDone,
}: {
  animateIntro: boolean;
  selectedKey: string | null;
  flyToken: number;
  flyKey: string | null;
  showStars: boolean;
  reduceMotion: boolean;
  frame: FrameInsets;
  onSelect: (key: string) => void;
  onIntroDone: () => void;
}) {
  const intro = useRef<IntroState>({
    elapsed: animateIntro ? 0 : 100,
    skipped: !animateIntro,
    veil: animateIntro ? 1 : 0,
  });
  const [globeOn, setGlobeOn] = useState(animateIntro);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  return (
      <Canvas
      style={{ touchAction: 'none' }}
      dpr={[1, 1.75]}
      camera={{
        position: animateIntro ? INTRO_CAMERA : OVERVIEW_CAMERA,
        fov: 46,
        near: 0.05,
        far: 2000,
      }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: ACESFilmicToneMapping,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor('#000000');
        gl.toneMappingExposure = 1.15;
        gl.domElement.style.touchAction = 'none';
      }}
    >
      <IntroClock intro={intro} running={animateIntro} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[8, 6, 7]} intensity={2.2} color="#fff8ee" />
      <directionalLight position={[-7, -3, -5]} intensity={0.4} color="#8eaddd" />
      <pointLight position={[0, 0, 0]} intensity={3.2} distance={16} decay={2} color="#ffe0a8" />
      <directionalLight position={[1.5, 2.2, 6]} intensity={2.6} color="#fff3d4" />
      <FrameCamera insets={frame} />
      {showStars && (
        <Stars radius={120} depth={40} count={1400} factor={2.4} saturation={0} fade speed={0} />
      )}
      <Earth />
      <ScaleRings intro={intro} />
      <Markers
        objects={placedObjects}
        selectedKey={selectedKey}
        interactive={!animateIntro}
        reduceMotion={reduceMotion}
        intro={intro}
        onSelect={onSelect}
      />
      {globeOn && (
        <>
          <IntroGlobe
            intro={intro}
            exit={!animateIntro}
            reduceMotion={reduceMotion}
            onHidden={() => setGlobeOn(false)}
          />
          <ProjectionShafts objects={placedObjects} intro={intro} />
        </>
      )}
      <OrbitControls
        ref={controlsRef}
        enabled={false}
        enableDamping
        dampingFactor={0.08}
        enablePan
        minDistance={1.4}
        maxDistance={170}
        rotateSpeed={0.85}
        zoomSpeed={0.85}
        touches={{ ONE: TOUCH.ROTATE, TWO: TOUCH.DOLLY_PAN }}
      />
      <CameraRig
        intro={intro}
        animateIntro={animateIntro}
        flyToken={flyToken}
        flyKey={flyKey}
        controlsRef={controlsRef}
        onIntroDone={onIntroDone}
      />
    </Canvas>
  );
}
