import { Suspense, useRef } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { BodyType } from '../../types/vehicle';
import { LuxuryCarModel } from './LuxuryCarModel';

export type CameraPresetKey = 'main' | 'side' | 'front' | 'rear';

export const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { labelAr: string; position: [number, number, number]; target: [number, number, number] }
> = {
  main: { labelAr: 'الزاوية الرئيسية', position: [5.1, 1.75, 5.8], target: [0, 0.85, 0] },
  side: { labelAr: 'جانبي', position: [0.3, 1.45, 6.9], target: [0, 0.72, 0] },
  front: { labelAr: 'أمامي', position: [6.5, 1.45, 0.6], target: [0, 0.7, 0] },
  rear: { labelAr: 'خلفي', position: [-6.3, 1.65, 1.6], target: [0, 0.75, 0] },
};

function ShowroomWallCrest() {
  const texture = useLoader(THREE.TextureLoader, '/images/brand/gb-logo-gold.png');
  return (
    <mesh position={[0, 1.95, -4.12]}>
      <planeGeometry args={[1.35, 1.35]} />
      <meshStandardMaterial
        map={texture}
        transparent
        emissive="#D4BD82"
        emissiveMap={texture}
        emissiveIntensity={0.75}
        roughness={0.35}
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
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS[preset].position));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS[preset].target));
  const lastPreset = useRef<CameraPresetKey>(preset);

  if (lastPreset.current !== preset) {
    lastPreset.current = preset;
    desiredPos.current.set(...CAMERA_PRESETS[preset].position);
    desiredTarget.current.set(...CAMERA_PRESETS[preset].target);
    animatingRef.current = true;
  }

  useFrame((_, delta) => {
    if (!animatingRef.current) return;
    const step = 1 - Math.exp(-5.5 * delta);
    camera.position.lerp(desiredPos.current, step);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, step);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(desiredPos.current) < 0.03) {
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
}

export function ShowroomStudioScene({
  bodyType = 'Coupe',
  paintColor,
  cameraPreset,
  autoRotate,
}: ShowroomStudioSceneProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const animatingRef = useRef(false);

  return (
    <>
      <color attach="background" args={['#0B0B0E']} />
      <fog attach="fog" args={['#0B0B0E', 11, 24]} />

      {/* Studio Lighting matching Luxury GB Auto's LED-ring showroom */}
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 7, 5]} intensity={1.8} color="#FFF8EA" />
      <spotLight
        position={[3.5, 6.2, 4.2]}
        angle={0.65}
        penumbra={0.85}
        intensity={3.2}
        decay={0}
        color="#FFF8E8"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-3.2, 2.2, -3.5]} intensity={2.4} decay={0} color="#9E222A" />
      <pointLight position={[0, 3.8, -4.6]} intensity={2.2} decay={0} color="#D4BD82" />

      {/* Matte Black Showroom Ceiling */}
      <mesh position={[0, 3.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 16]} />
        <meshStandardMaterial color="#09090B" roughness={0.92} />
      </mesh>

      {/* Dual Suspended Circular LED Ceiling Rings (Signature @luxurygb1 Aesthetic) */}
      <mesh position={[0.2, 2.85, -0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.85, 0.04, 16, 72]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#FFF6E5"
          emissiveIntensity={2.5}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[-0.25, 2.75, -0.45]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.22, 0.034, 16, 64]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#FFF6E5"
          emissiveIntensity={2.3}
          toneMapped={false}
        />
      </mesh>

      {/* Diagonal Linear White LED Ceiling Strips */}
      {[-3.1, 3.1].map((xPos, idx) => (
        <mesh
          key={`led-strip-${idx}`}
          position={[xPos, 3.0, -0.5]}
          rotation={[0, idx === 0 ? 0.16 : -0.16, 0]}
        >
          <boxGeometry args={[0.06, 0.04, 10.5]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive="#FFFFFF"
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Warm Stone-Grey Architectural Back Wall */}
      <mesh position={[0, 1.8, -4.2]} receiveShadow>
        <planeGeometry args={[18, 4.4]} />
        <meshStandardMaterial color="#2F2D2A" roughness={0.82} metalness={0.12} />
      </mesh>

      {/* Original GB Crest Illuminated on Back Wall */}
      <Suspense fallback={null}>
        <ShowroomWallCrest />
      </Suspense>

      {/* Glossy Reflective Showroom Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <MeshReflectorMaterial
          blur={[320, 90]}
          resolution={512}
          mixBlur={0.9}
          mixStrength={32}
          roughness={0.38}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#17171B"
          metalness={0.55}
          mirror={0.45}
        />
      </mesh>

      {/* Studio Reflection Environment */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer
            form="ring"
            intensity={2.4}
            color="#fff7e6"
            position={[0, 5, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[4, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            color="#ffffff"
            position={[5, 2, 3]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[6, 1.2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#d4bd82"
            position={[-5, 2, -2]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[6, 1.2, 1]}
          />
        </group>
      </Environment>

      {/* Interactive Luxury Car */}
      <LuxuryCarModel bodyType={bodyType} paintColor={paintColor} />

      <CameraController preset={cameraPreset} controlsRef={controlsRef} animatingRef={animatingRef} />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        onStart={() => {
          animatingRef.current = false;
        }}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        autoRotate={autoRotate}
        autoRotateSpeed={0.65}
        minDistance={3.6}
        maxDistance={8.5}
        minPolarAngle={0.28}
        maxPolarAngle={Math.PI / 2 - 0.05}
        target={[0, 0.65, 0]}
      />
    </>
  );
}
