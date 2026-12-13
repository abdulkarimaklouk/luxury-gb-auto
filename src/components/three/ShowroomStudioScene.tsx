import { Suspense, useEffect, useRef } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
} from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { BodyType } from '../../types/vehicle';
import { LuxuryCarModel } from './LuxuryCarModel';

export type CameraPresetKey = 'main' | 'side' | 'front' | 'rear';

export const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { labelAr: string; position: [number, number, number]; target: [number, number, number] }
> = {
  main: { labelAr: 'الزاوية الرئيسية', position: [3.45, 1.3, 4.25], target: [0, 0.5, 0.14] },
  side: { labelAr: 'جانبي', position: [5.25, 1.04, 0.0], target: [0, 0.52, 0.0] },
  front: { labelAr: 'أمامي', position: [0.0, 1.02, 4.85], target: [0, 0.5, 0.0] },
  rear: { labelAr: 'خلفي', position: [-2.1, 1.26, -4.85], target: [0, 0.54, -0.12] },
};

function computeAspectAdjustedPosition(
  preset: CameraPresetKey,
  aspect: number
): THREE.Vector3 {
  const basePos = new THREE.Vector3(...CAMERA_PRESETS[preset].position);
  const target = new THREE.Vector3(...CAMERA_PRESETS[preset].target);
  // PerspectiveCamera uses vertical FOV; compensate distance smoothly on square & portrait viewports
  const safeAspect = Math.max(0.5, aspect);
  const referenceAspect = preset === 'side' ? 1.46 : 1.36;
  const distanceMultiplier = Math.max(1, Math.min(1.98, referenceAspect / safeAspect));

  return basePos.sub(target).multiplyScalar(distanceMultiplier).add(target);
}

function ShowroomWallCrest() {
  const texture = useLoader(THREE.TextureLoader, '/images/brand/gb-logo-white.png');
  return (
    <mesh position={[0, 2.35, -9.52]}>
      <planeGeometry args={[1.95, 1.95]} />
      <meshStandardMaterial
        map={texture}
        transparent
        emissive="#FFFFFF"
        emissiveMap={texture}
        emissiveIntensity={0.82}
        roughness={0.3}
      />
    </mesh>
  );
}

function CameraController({
  preset,
  controlsRef,
  animatingRef,
}: {
  preset: CameraPresetKey;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  animatingRef: React.MutableRefObject<boolean>;
}) {
  const { camera, size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const desiredPos = useRef(computeAspectAdjustedPosition(preset, aspect));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS[preset].target));
  const initialized = useRef(false);

  // Set exact aspect-calibrated camera position on initial mount and smoothly animate on preset/resize changes
  useEffect(() => {
    const nextPos = computeAspectAdjustedPosition(preset, aspect);
    const nextTarget = new THREE.Vector3(...CAMERA_PRESETS[preset].target);
    desiredPos.current.copy(nextPos);
    desiredTarget.current.copy(nextTarget);

    if (!initialized.current) {
      initialized.current = true;
      camera.position.copy(nextPos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(nextTarget);
        controlsRef.current.update();
      }
    } else {
      animatingRef.current = true;
    }
  }, [preset, aspect, camera, controlsRef, animatingRef]);

  useFrame((_, delta) => {
    if (!animatingRef.current) return;
    const step = 1 - Math.exp(-5.8 * delta);
    camera.position.lerp(desiredPos.current, step);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, step);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(desiredPos.current) < 0.02) {
      animatingRef.current = false;
    }
  });

  return null;
}

interface ShowroomStudioSceneProps {
  bodyType?: BodyType;
  paintColor: string;
  cameraPreset: CameraPresetKey;
  autoRotate: boolean;
  onModelLoaded?: () => void;
}

function LoadedSignal({ onReady }: { onReady?: () => void }) {
  const fired = useRef(false);
  useFrame(() => {
    if (!fired.current) {
      fired.current = true;
      onReady?.();
    }
  });
  return null;
}

export function ShowroomStudioScene({
  bodyType = 'Coupe',
  paintColor,
  cameraPreset,
  autoRotate,
  onModelLoaded,
}: ShowroomStudioSceneProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const animatingRef = useRef(false);

  return (
    <>
      <color attach="background" args={['#08080A']} />
      <fog attach="fog" args={['#08080A', 13.5, 25]} />

      {/* Direct Studio Key, Rim, and Subtle Gold Accent Light */}
      <ambientLight intensity={0.48} />
      <spotLight
        position={[3.8, 6.8, 4.8]}
        angle={0.62}
        penumbra={0.9}
        intensity={2.5}
        decay={0}
        color="#FFFFFF"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
      />
      <directionalLight position={[-4.5, 4.4, -3.8]} intensity={1.15} color="#F5F5F5" />
      <pointLight position={[0, 3.6, -7.4]} intensity={0.32} decay={0} color="#C5A059" />

      {/* Matte Black Showroom Ceiling (elevated cleanly above camera FOV) */}
      <mesh position={[0, 4.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[28, 26]} />
        <meshStandardMaterial color="#070709" roughness={0.95} />
      </mesh>

      {/* Dual Suspended Circular LED Ceiling Rings (elevated so they reflect on car without clipping frame edge) */}
      <mesh position={[0.15, 4.18, -0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.1, 0.036, 16, 80]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#FFFFFF"
          emissiveIntensity={2.4}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[-0.22, 4.08, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.4, 0.03, 16, 72]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#FFFFFF"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>

      {/* Architectural Dark Charcoal Back Wall (positioned safely outside max aspect-scaled orbit radius) */}
      <mesh position={[0, 2.5, -9.6]} receiveShadow>
        <planeGeometry args={[30, 6.4]} />
        <meshStandardMaterial color="#121215" roughness={0.86} metalness={0.12} />
      </mesh>

      {/* Crisp White GB Crest on Back Wall */}
      <Suspense fallback={null}>
        <ShowroomWallCrest />
      </Suspense>

      {/* Satin Monochrome Reflective Studio Plinth Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <MeshReflectorMaterial
          blur={[340, 96]}
          resolution={1024}
          mixBlur={0.85}
          mixStrength={15}
          roughness={0.44}
          depthScale={1.0}
          minDepthThreshold={0.35}
          maxDepthThreshold={1.35}
          color="#17181C"
          metalness={0.42}
          mirror={0.45}
        />
      </mesh>

      {/* Soft Grounding Contact Shadow Layer */}
      <ContactShadows
        position={[0, 0.002, 0]}
        opacity={0.52}
        scale={9}
        blur={2.1}
        far={2.2}
        resolution={512}
        color="#000000"
      />

      {/* High-Resolution Automotive Softbox Reflection Environment */}
      <Environment resolution={512}>
        <color attach="background" args={['#09090B']} />
        <group>
          {/* Main overhead longitudinal softbox -> continuous liquid highlight over hood/roof/deck */}
          <Lightformer
            form="rect"
            intensity={2.75}
            color="#ffffff"
            position={[0, 5.2, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[2.8, 8.5, 1]}
          />
          {/* Overhead circular halo reflection */}
          <Lightformer
            form="ring"
            intensity={2.2}
            color="#ffffff"
            position={[0, 4.6, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[4.2, 4.2, 1]}
          />
          {/* Right & Left lateral studio softboxes -> sculpt doors, fenders, alloy spokes, and tires */}
          <Lightformer
            form="rect"
            intensity={2.15}
            color="#f8f9fa"
            position={[6.2, 1.55, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[9.5, 1.35, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2.15}
            color="#f8f9fa"
            position={[-6.2, 1.55, 0]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[9.5, 1.35, 1]}
          />
          {/* Front fascia & projector headlamp fill strip */}
          <Lightformer
            form="rect"
            intensity={1.65}
            color="#ffffff"
            position={[0, 1.75, 6.5]}
            rotation={[0, Math.PI, 0]}
            scale={[5.5, 1.25, 1]}
          />
          {/* Subtle rear quarter warm champagne-gold accent strip */}
          <Lightformer
            form="rect"
            intensity={0.75}
            color="#C5A059"
            position={[-4.8, 2.4, -5.2]}
            rotation={[0, Math.PI / 4, 0]}
            scale={[3.8, 0.75, 1]}
          />
        </group>
      </Environment>

      {/* High-Detail Realistic GLB Automotive Showcase */}
      <Suspense fallback={null}>
        <LuxuryCarModel bodyType={bodyType} paintColor={paintColor} />
        <LoadedSignal onReady={onModelLoaded} />
      </Suspense>

      <CameraController
        preset={cameraPreset}
        controlsRef={controlsRef}
        animatingRef={animatingRef}
      />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        onStart={() => {
          animatingRef.current = false;
        }}
        enablePan={false}
        enableDamping
        dampingFactor={0.055}
        autoRotate={autoRotate}
        autoRotateSpeed={0.55}
        minDistance={2.8}
        maxDistance={9.2}
        minPolarAngle={0.26}
        maxPolarAngle={Math.PI / 2 - 0.04}
        target={[0, 0.5, 0.14]}
      />
    </>
  );
}
