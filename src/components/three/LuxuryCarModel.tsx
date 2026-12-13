import { useMemo } from 'react';
import * as THREE from 'three';
import type { BodyType } from '../../types/vehicle';

interface LuxuryCarModelProps {
  bodyType?: BodyType;
  paintColor?: string;
}

interface BodyProportions {
  length: number;
  width: number;
  beltHeight: number;
  roofHeight: number;
  rideHeight: number;
  wheelRadius: number;
  wheelBase: number;
  roofEndFactor: number;
  hoodLengthFactor: number;
}

const PROPORTIONS: Record<BodyType, BodyProportions> = {
  Coupe: {
    length: 4.55,
    width: 1.92,
    beltHeight: 0.78,
    roofHeight: 1.24,
    rideHeight: 0.16,
    wheelRadius: 0.34,
    wheelBase: 1.42,
    roofEndFactor: 0.25,
    hoodLengthFactor: 0.48,
  },
  Sedan: {
    length: 4.72,
    width: 1.88,
    beltHeight: 0.82,
    roofHeight: 1.32,
    rideHeight: 0.17,
    wheelRadius: 0.34,
    wheelBase: 1.48,
    roofEndFactor: 0.38,
    hoodLengthFactor: 0.45,
  },
  SUV: {
    length: 4.7,
    width: 1.98,
    beltHeight: 0.98,
    roofHeight: 1.56,
    rideHeight: 0.24,
    wheelRadius: 0.39,
    wheelBase: 1.46,
    roofEndFactor: 0.68,
    hoodLengthFactor: 0.42,
  },
  Hatchback: {
    length: 4.25,
    width: 1.84,
    beltHeight: 0.84,
    roofHeight: 1.36,
    rideHeight: 0.16,
    wheelRadius: 0.33,
    wheelBase: 1.32,
    roofEndFactor: 0.65,
    hoodLengthFactor: 0.4,
  },
  MPV: {
    length: 4.88,
    width: 1.96,
    beltHeight: 0.98,
    roofHeight: 1.62,
    rideHeight: 0.2,
    wheelRadius: 0.36,
    wheelBase: 1.56,
    roofEndFactor: 0.78,
    hoodLengthFactor: 0.34,
  },
  'Mini Van': {
    length: 5.02,
    width: 1.98,
    beltHeight: 1.04,
    roofHeight: 1.74,
    rideHeight: 0.2,
    wheelRadius: 0.36,
    wheelBase: 1.6,
    roofEndFactor: 0.86,
    hoodLengthFactor: 0.26,
  },
};

function createBodyGeometry(p: BodyProportions) {
  const halfL = p.length / 2;
  const frontX = halfL;
  const rearX = -halfL;
  const hoodX = frontX * p.hoodLengthFactor;
  const roofRearX = rearX * p.roofEndFactor;

  const shape = new THREE.Shape();
  shape.moveTo(rearX + 0.08, p.rideHeight + 0.06);
  shape.lineTo(frontX - 0.12, p.rideHeight);
  shape.quadraticCurveTo(frontX + 0.05, p.rideHeight + 0.18, frontX - 0.04, p.beltHeight * 0.68);
  shape.quadraticCurveTo(frontX - 0.22, p.beltHeight * 0.92, hoodX + 0.1, p.beltHeight);
  shape.lineTo(hoodX - 0.35, p.roofHeight - 0.06);
  shape.quadraticCurveTo(hoodX - 0.55, p.roofHeight, roofRearX + 0.35, p.roofHeight);
  shape.quadraticCurveTo(roofRearX - 0.12, p.roofHeight - 0.08, rearX + 0.12, p.beltHeight + 0.05);
  shape.quadraticCurveTo(rearX - 0.03, p.beltHeight * 0.75, rearX + 0.08, p.rideHeight + 0.06);

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: p.width - 0.14,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 2,
    bevelSize: 0.07,
    bevelThickness: 0.07,
  };

  const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geo.translate(0, 0, -(p.width - 0.14) / 2);
  geo.computeVertexNormals();
  return geo;
}

function createCabinGlassGeometry(p: BodyProportions) {
  const halfL = p.length / 2;
  const hoodX = halfL * p.hoodLengthFactor;
  const roofRearX = -halfL * p.roofEndFactor;

  const shape = new THREE.Shape();
  shape.moveTo(roofRearX + 0.06, p.beltHeight + 0.04);
  shape.lineTo(hoodX + 0.02, p.beltHeight + 0.01);
  shape.lineTo(hoodX - 0.34, p.roofHeight - 0.04);
  shape.quadraticCurveTo(hoodX - 0.52, p.roofHeight + 0.01, roofRearX + 0.34, p.roofHeight + 0.01);
  shape.quadraticCurveTo(roofRearX + 0.08, p.roofHeight - 0.06, roofRearX + 0.06, p.beltHeight + 0.04);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: p.width - 0.24,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.04,
    bevelThickness: 0.05,
  });
  geo.translate(0, 0, -(p.width - 0.24) / 2);
  geo.computeVertexNormals();
  return geo;
}

function WheelAssembly({
  position,
  radius,
}: {
  position: [number, number, number];
  radius: number;
}) {
  const spokeAngles = [0, 1, 2, 3, 4].map((i) => (i * Math.PI) / 5);

  return (
    <group position={position}>
      {/* Tire */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, 0.26, 36]} />
        <meshStandardMaterial color="#111113" roughness={0.8} metalness={0.1} />
      </mesh>
      {/* Tire sidewall bevel */}
      <mesh>
        <torusGeometry args={[radius * 0.72, radius * 0.24, 14, 32]} />
        <meshStandardMaterial color="#161619" roughness={0.75} />
      </mesh>
      {/* Alloy rim barrel */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.68, radius * 0.68, 0.27, 28]} />
        <meshStandardMaterial color="#242529" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Alloy spokes */}
      {spokeAngles.map((angle, idx) => (
        <group key={idx} rotation={[0, 0, angle]}>
          <mesh position={[0, 0, 0.12]}>
            <boxGeometry args={[radius * 1.24, 0.032, 0.028]} />
            <meshStandardMaterial color="#e5e5e3" metalness={0.95} roughness={0.14} />
          </mesh>
          <mesh position={[0, 0, -0.12]}>
            <boxGeometry args={[radius * 1.24, 0.032, 0.028]} />
            <meshStandardMaterial color="#e5e5e3" metalness={0.95} roughness={0.14} />
          </mesh>
        </group>
      ))}
      {/* Center cap with restrained gold touch */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.18, radius * 0.18, 0.29, 20]} />
        <meshStandardMaterial color="#C5A059" metalness={0.92} roughness={0.18} />
      </mesh>
      {/* Brake caliper */}
      <mesh position={[0.1, 0.05, 0]}>
        <boxGeometry args={[0.12, 0.16, 0.14]} />
        <meshStandardMaterial color="#C5A059" metalness={0.75} roughness={0.28} />
      </mesh>
    </group>
  );
}

export function LuxuryCarModel({
  bodyType = 'Coupe',
  paintColor = '#F0F0EC',
}: LuxuryCarModelProps) {
  const p = PROPORTIONS[bodyType] ?? PROPORTIONS.Coupe;

  const bodyGeometry = useMemo(() => createBodyGeometry(p), [p]);
  const cabinGeometry = useMemo(() => createCabinGlassGeometry(p), [p]);

  const halfL = p.length / 2;
  const halfW = p.width / 2;

  return (
    <group rotation={[0, Math.PI * 0.18, 0]}>
      {/* Main sculpted body shell */}
      <mesh geometry={bodyGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={paintColor}
          metalness={0.55}
          roughness={0.16}
          clearcoat={1}
          clearcoatRoughness={0.06}
          envMapIntensity={1.6}
        />
      </mesh>

      {/* Sculpted Hood Shoulder Ridge */}
      <mesh position={[halfL * 0.56, p.beltHeight * 0.88, 0]} castShadow>
        <boxGeometry args={[halfL * 0.52, 0.04, p.width * 0.42]} />
        <meshPhysicalMaterial
          color={paintColor}
          metalness={0.55}
          roughness={0.16}
          clearcoat={1}
          clearcoatRoughness={0.06}
        />
      </mesh>

      {/* Sculpted Wheel Arch Flares */}
      {[
        [p.wheelBase, halfW - 0.02],
        [p.wheelBase, -(halfW - 0.02)],
        [-p.wheelBase, halfW - 0.02],
        [-p.wheelBase, -(halfW - 0.02)],
      ].map(([wx, wz], idx) => (
        <mesh
          key={`arch-${idx}`}
          position={[wx, p.wheelRadius + 0.04, wz]}
          rotation={[0, 0, 0]}
        >
          <torusGeometry args={[p.wheelRadius + 0.07, 0.045, 10, 24, Math.PI]} />
          <meshStandardMaterial color="#0d0d0f" roughness={0.45} metalness={0.35} />
        </mesh>
      ))}

      {/* Tinted aerodynamic cabin glass */}
      <mesh geometry={cabinGeometry} castShadow>
        <meshPhysicalMaterial
          color="#0a0b0e"
          metalness={0.25}
          roughness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={2.2}
        />
      </mesh>

      {/* Lower carbon/obsidian side skirts & splitter */}
      <mesh position={[0, p.rideHeight + 0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[p.length + 0.06, 0.08, p.width + 0.04]} />
        <meshStandardMaterial color="#09090b" roughness={0.5} metalness={0.35} />
      </mesh>

      {/* Front Grille + Subtle Gold Accent Bar */}
      <mesh position={[halfL + 0.01, p.rideHeight + 0.25, 0]}>
        <boxGeometry args={[0.08, 0.26, p.width * 0.52]} />
        <meshStandardMaterial color="#0d0d10" metalness={0.85} roughness={0.25} />
      </mesh>
      <mesh position={[halfL + 0.055, p.rideHeight + 0.27, 0]}>
        <boxGeometry args={[0.02, 0.025, p.width * 0.44]} />
        <meshStandardMaterial color="#C5A059" metalness={0.94} roughness={0.16} />
      </mesh>

      {/* Front GB Show Plate */}
      <mesh position={[halfL + 0.058, p.rideHeight + 0.12, 0]}>
        <boxGeometry args={[0.02, 0.11, 0.48]} />
        <meshStandardMaterial color="#08080a" roughness={0.4} metalness={0.5} />
      </mesh>

      {/* Crisp White Signature LED Headlights */}
      {[-1, 1].map((side) => (
        <group
          key={`headlight-${side}`}
          position={[halfL - 0.02, p.beltHeight * 0.62, side * (halfW - 0.24)]}
        >
          <mesh>
            <boxGeometry args={[0.16, 0.075, 0.34]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#ffffff"
              emissiveIntensity={2.5}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.04, 0.035, 0]}>
            <boxGeometry args={[0.14, 0.02, 0.32]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#C5A059"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Full-width Rear Tail-Light Blade */}
      <mesh position={[-halfL + 0.03, p.beltHeight * 0.8, 0]}>
        <boxGeometry args={[0.08, 0.055, p.width * 0.84]} />
        <meshStandardMaterial
          color="#d91e2a"
          emissive="#d91e2a"
          emissiveIntensity={2.1}
          toneMapped={false}
        />
      </mesh>

      {/* Rear Dual Exhaust Tips */}
      {[-1, 1].map((side) => (
        <mesh
          key={`exhaust-${side}`}
          position={[-halfL + 0.02, p.rideHeight + 0.05, side * (halfW - 0.36)]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.055, 0.055, 0.12, 18]} />
          <meshStandardMaterial color="#e2e2e0" metalness={0.95} roughness={0.14} />
        </mesh>
      ))}

      {/* Side Mirrors */}
      {[-1, 1].map((side) => (
        <mesh
          key={`mirror-${side}`}
          position={[halfL * p.hoodLengthFactor - 0.08, p.beltHeight + 0.06, side * (halfW + 0.04)]}
          castShadow
        >
          <boxGeometry args={[0.18, 0.09, 0.14]} />
          <meshPhysicalMaterial
            color={paintColor}
            metalness={0.6}
            roughness={0.16}
            clearcoat={1}
          />
        </mesh>
      ))}

      {/* Four Wheels */}
      <WheelAssembly
        position={[p.wheelBase, p.wheelRadius, halfW - 0.06]}
        radius={p.wheelRadius}
      />
      <WheelAssembly
        position={[p.wheelBase, p.wheelRadius, -(halfW - 0.06)]}
        radius={p.wheelRadius}
      />
      <WheelAssembly
        position={[-p.wheelBase, p.wheelRadius, halfW - 0.06]}
        radius={p.wheelRadius}
      />
      <WheelAssembly
        position={[-p.wheelBase, p.wheelRadius, -(halfW - 0.06)]}
        radius={p.wheelRadius}
      />
    </group>
  );
}
