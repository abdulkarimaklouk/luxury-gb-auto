import { useEffect, useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { BodyType } from '../../types/vehicle';

const MODEL_PATH = '/models/ferrari.glb';
const DRACO_PATH = '/draco/';
const AO_SHADOW_PATH = '/models/ferrari_ao.png';

useGLTF.preload(MODEL_PATH, DRACO_PATH);

interface LuxuryCarModelProps {
  /** Retained for prop compatibility across Homepage & Vehicle Details */
  bodyType?: BodyType;
  paintColor?: string;
}

function calibrateBodyPaint(material: THREE.MeshPhysicalMaterial, hexColor: string) {
  const c = new THREE.Color(hexColor);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);

  material.color.copy(c);

  if (hsl.l > 0.8) {
    // Ceramic Pearl White — low metalness, ultra-gloss wet clearcoat
    material.metalness = 0.28;
    material.roughness = 0.16;
    material.clearcoat = 1.0;
    material.clearcoatRoughness = 0.025;
    material.envMapIntensity = 1.35;
  } else if (hsl.l < 0.14) {
    // Obsidian Piano Black — deep mirror reflection
    material.metalness = 0.82;
    material.roughness = 0.17;
    material.clearcoat = 1.0;
    material.clearcoatRoughness = 0.02;
    material.envMapIntensity = 1.75;
  } else {
    // Liquid Metallic Finishes (Silver, Titanium, Champagne Gold, Rosso Crimson)
    material.metalness = 0.88;
    material.roughness = 0.21;
    material.clearcoat = 1.0;
    material.clearcoatRoughness = 0.03;
    material.envMapIntensity = 1.55;
  }

  material.needsUpdate = true;
}

export function LuxuryCarModel({ paintColor = '#F0F0EC' }: LuxuryCarModelProps) {
  const gltf = useGLTF(MODEL_PATH, DRACO_PATH);
  const aoTexture = useLoader(THREE.TextureLoader, AO_SHADOW_PATH);

  // Dedicated automotive PBR material palette (upgraded from the GLB's flat 0.2/0.8 CAD defaults)
  const materials = useMemo(() => {
    const body = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(paintColor),
      metalness: 0.3,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.025,
      reflectivity: 1.0,
    });
    calibrateBodyPaint(body, paintColor);

    const rim = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#E3E5E9'),
      metalness: 0.96,
      roughness: 0.16,
      clearcoat: 0.75,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.65,
    });

    const chrome = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F5F6F8'),
      metalness: 1.0,
      roughness: 0.08,
      envMapIntensity: 1.7,
    });

    const brakeDisc = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ADB2BA'),
      metalness: 0.92,
      roughness: 0.28,
      envMapIntensity: 1.35,
    });

    const goldAccent = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#C5A059'),
      metalness: 0.84,
      roughness: 0.2,
      clearcoat: 0.9,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.5,
    });

    const carbonFiber = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#191A1E'),
      metalness: 0.45,
      roughness: 0.28,
      clearcoat: 0.82,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.3,
    });

    const darkTrim = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#121316'),
      metalness: 0.5,
      roughness: 0.44,
      envMapIntensity: 1.1,
    });

    const tireRubber = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#141518'),
      metalness: 0.06,
      roughness: 0.68,
      envMapIntensity: 0.85,
    });

    const cabinLeather = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1A1A1E'),
      metalness: 0.08,
      roughness: 0.48,
      envMapIntensity: 0.9,
    });

    const cabinAccent = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#27272C'),
      metalness: 0.12,
      roughness: 0.52,
      envMapIntensity: 0.9,
    });

    const windowGlass = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#E6ECF0'),
      metalness: 0.08,
      roughness: 0.015,
      transmission: 0.92,
      ior: 1.52,
      transparent: true,
      envMapIntensity: 1.85,
    });

    const headlampLens = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FFFFFF'),
      metalness: 0.05,
      roughness: 0.015,
      transmission: 0.94,
      ior: 1.5,
      clearcoat: 1.0,
      transparent: true,
      envMapIntensity: 1.9,
    });

    const ledDrl = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFFFFF'),
      emissive: new THREE.Color('#FFFDF6'),
      emissiveIntensity: 2.3,
      roughness: 0.15,
      toneMapped: false,
    });

    const tailLamp = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9E0E18'),
      emissive: new THREE.Color('#C91522'),
      emissiveIntensity: 1.35,
      roughness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.94,
    });

    return {
      body,
      rim,
      chrome,
      brakeDisc,
      goldAccent,
      carbonFiber,
      darkTrim,
      tireRubber,
      cabinLeather,
      cabinAccent,
      windowGlass,
      headlampLens,
      ledDrl,
      tailLamp,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update body clearcoat paint smoothly in-place whenever user picks a color swatch
  useEffect(() => {
    calibrateBodyPaint(materials.body, paintColor);
  }, [materials.body, paintColor]);

  // Dispose custom PBR materials on unmount
  useEffect(() => {
    return () => {
      Object.values(materials).forEach((mat) => mat.dispose());
    };
  }, [materials]);

  // Clone cached GLTF scene per instance and bind calibrated automotive PBR materials
  const carScene = useMemo(() => {
    const root = gltf.scene.clone(true);

    root.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      const nodeName = mesh.name.toLowerCase();
      const origMatName = Array.isArray(mesh.material)
        ? ''
        : (mesh.material?.name ?? '').toLowerCase();

      mesh.castShadow = true;
      mesh.receiveShadow = true;

      if (nodeName === 'body' || origMatName === 'body_color') {
        mesh.material = materials.body;
      } else if (
        nodeName.startsWith('rim_') ||
        nodeName === 'nuts'
      ) {
        mesh.material = materials.rim;
      } else if (nodeName === 'glass' || origMatName === 'glass_gray') {
        mesh.material = materials.windowGlass;
        mesh.castShadow = false;
      } else if (nodeName === 'lights' || origMatName === 'projector_glass') {
        mesh.material = materials.headlampLens;
        mesh.castShadow = false;
      } else if (
        nodeName === 'leds' ||
        origMatName === 'turn_signal_led'
      ) {
        mesh.material = materials.ledDrl;
      } else if (
        nodeName === 'lights_red' ||
        nodeName === 'steering_red_lights' ||
        origMatName === 'taillight_glass'
      ) {
        mesh.material = materials.tailLamp;
      } else if (
        nodeName === 'tire' ||
        origMatName === 'tires'
      ) {
        mesh.material = materials.tireRubber;
      } else if (
        nodeName === 'chrome' ||
        nodeName === 'steering_metal' ||
        origMatName === 'metal_chrome'
      ) {
        mesh.material = materials.chrome;
      } else if (
        nodeName === 'brake' ||
        nodeName === 'metal' ||
        origMatName === 'metal_gray'
      ) {
        mesh.material = materials.brakeDisc;
      } else if (
        nodeName === 'brakes' ||
        nodeName === 'yellow_trim' ||
        nodeName === 'centre' ||
        nodeName === 'steering_centre' ||
        origMatName === 'ferrari_yellow'
      ) {
        mesh.material = materials.goldAccent;
      } else if (
        nodeName.includes('carbon') ||
        origMatName === 'carbon_fiber'
      ) {
        mesh.material = materials.carbonFiber;
      } else if (
        nodeName === 'leather' ||
        nodeName === 'steering_leather' ||
        nodeName === 'interior_dark' ||
        origMatName.includes('leather') ||
        origMatName === 'interior_dark'
      ) {
        mesh.material = materials.cabinLeather;
      } else if (
        nodeName === 'interior_light' ||
        nodeName === 'carpet' ||
        origMatName === 'interior_light' ||
        origMatName === 'carpet'
      ) {
        mesh.material = materials.cabinAccent;
      } else if (
        nodeName === 'trim' ||
        nodeName === 'grills' ||
        nodeName === 'plastic_gray' ||
        nodeName === 'wipers' ||
        nodeName === 'blue' ||
        nodeName === 'steering_trim' ||
        nodeName === 'steering_column' ||
        origMatName === 'plastic_gray' ||
        origMatName.includes('dodgerblue')
      ) {
        mesh.material = materials.darkTrim;
      }
    });

    return root;
  }, [gltf.scene, materials]);

  // Rotate Math.PI around Y so the front fascia faces +Z (toward main/front cameras)
  // and the rear deck sits cleanly in front of the Luxury GB back wall (-Z).
  return (
    <group rotation={[0, Math.PI, 0]}>
      <primitive object={carScene} />

      {/* Bespoke Baked Ambient Occlusion Contact Shadow */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.004, 0]}
        renderOrder={2}
      >
        <planeGeometry args={[0.655 * 4, 1.3 * 4]} />
        <meshBasicMaterial
          map={aoTexture}
          blending={THREE.MultiplyBlending}
          toneMapped={false}
          transparent
          premultipliedAlpha
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
