import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

export function StudioEnvironment({ environment = 'studio-dark', isGatekeeper = false }) {
  const spotLight1Ref = useRef();
  const spotLight2Ref = useRef();

  // Dynamic atmospheric lighting setup per Indian environment
  const envConfig = useMemo(() => {
    const raw = (environment || 'studio-dark').toLowerCase();

    // 1. Mumbai Monsoon Night: Deep slate-blue night backdrop, cool cyan/magenta wet-asphalt rim lights, <Environment preset="night" />
    if (raw.includes('mumbai') || raw.includes('monsoon') || raw.includes('night')) {
      return {
        id: 'mumbai-night',
        preset: 'night',
        envIntensity: 0.70,
        bgColor: '#070d17',
        fogColor: '#070d17',
        fogNear: 7,
        fogFar: 28,
        floorRoughness: 0.06, // Wet monsoon tarmac reflections!
        floorMetalness: 0.95,
        floorColor: '#050a12',
        hemiColor: '#38bdf8',
        hemiGround: '#0f172a',
        keyColor: '#38bdf8',
        keyIntensity: 1.4,
        accent1: '#00F0FF',
        accent2: '#ec4899',
        lightformerColor: '#bae6fd'
      };
    }

    // 2. Goa Coastal Sunset: Warm golden-hour amber/violet horizon tint, warm orange key light, <Environment preset="sunset" />
    if (raw.includes('goa') || raw.includes('sunset') || raw.includes('coastal')) {
      return {
        id: 'goa-sunset',
        preset: 'sunset',
        envIntensity: 0.95,
        bgColor: '#1f1218',
        fogColor: '#1f1218',
        fogNear: 8,
        fogFar: 30,
        floorRoughness: 0.25,
        floorMetalness: 0.75,
        floorColor: '#1a1012',
        hemiColor: '#fdba74',
        hemiGround: '#451a03',
        keyColor: '#fb923c', // Warm orange key light
        keyIntensity: 2.8,
        accent1: '#f97316',
        accent2: '#d946ef',
        lightformerColor: '#fed7aa'
      };
    }

    // 3. Ladakh High-Pass: Crisp high-altitude daylight/alpine sky, bright cool sunlight, <Environment preset="park" />
    if (raw.includes('ladakh') || raw.includes('high-pass') || raw.includes('park') || raw.includes('day')) {
      return {
        id: 'ladakh-day',
        preset: 'park',
        envIntensity: 1.15,
        bgColor: '#111827',
        fogColor: '#111827',
        fogNear: 12,
        fogFar: 40,
        floorRoughness: 0.38,
        floorMetalness: 0.55,
        floorColor: '#1e2430',
        hemiColor: '#f0f9ff',
        hemiGround: '#334155',
        keyColor: '#e0f2fe', // Bright cool sunlight
        keyIntensity: 3.2,
        accent1: '#38bdf8',
        accent2: '#f8fafc',
        lightformerColor: '#ffffff'
      };
    }

    // 4. Obsidian Studio (Default): Pure carbon-black backdrop, crisp overhead white studio softboxes, <Environment preset="studio" />
    return {
      id: 'studio-dark',
      preset: 'studio',
      envIntensity: 0.85,
      bgColor: '#050608',
      fogColor: '#050608',
      fogNear: 10,
      fogFar: 34,
      floorRoughness: 0.22,
      floorMetalness: 0.85,
      floorColor: '#07080a',
      hemiColor: '#f8fafc',
      hemiGround: '#1e293b',
      keyColor: '#ffffff',
      keyIntensity: 2.2,
      accent1: '#ffffff',
      accent2: '#94a3b8',
      lightformerColor: '#ffffff'
    };
  }, [environment]);

  // Subtle volumetric spotlight sweeping in gatekeeper or studio mode
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (spotLight1Ref.current) {
      spotLight1Ref.current.position.x = Math.sin(t * 0.5) * 4.2;
      spotLight1Ref.current.position.z = Math.cos(t * 0.45) * 3.8 + 2.0;
    }
    if (spotLight2Ref.current) {
      spotLight2Ref.current.position.x = -Math.cos(t * 0.45) * 4.0;
      spotLight2Ref.current.position.z = Math.sin(t * 0.6) * 3.8 - 2.0;
    }
  });

  return (
    <group>
      {/* =========================================================
          0. DYNAMIC SKY BACKDROP & VOLUMETRIC ATMOSPHERE FOG
         ========================================================= */}
      <color attach="background" args={[envConfig.bgColor]} />
      <fog attach="fog" args={[envConfig.fogColor, envConfig.fogNear, envConfig.fogFar]} />
      {/* =========================================================
          1. ENVIRONMENT HDRI & BALANCED LIGHTFORMERS
         ========================================================= */}
      <Environment preset={envConfig.preset} environmentIntensity={envConfig.envIntensity}>
        {/* Overhead Softbox Diffuser Array */}
        <Lightformer
          form="rect"
          intensity={3.0}
          color={envConfig.lightformerColor}
          position={[0, 7.0, 0]}
          scale={[16, 8, 1]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Left Studio Rim Strip */}
        <Lightformer
          form="rect"
          intensity={2.2}
          color={envConfig.accent1}
          position={[-6, 2.5, 1.5]}
          scale={[14, 1.6, 1]}
          rotation={[0, Math.PI / 2, 0]}
        />
        {/* Right Studio Fill Strip */}
        <Lightformer
          form="rect"
          intensity={2.0}
          color={envConfig.accent2}
          position={[6, 2.5, -1.5]}
          scale={[14, 1.6, 1]}
          rotation={[0, -Math.PI / 2, 0]}
        />
        {/* Front Bonnet Soft Lightform */}
        <Lightformer
          form="circle"
          intensity={1.8}
          color={envConfig.lightformerColor}
          position={[0, 2.5, 6.5]}
          scale={5.0}
        />
      </Environment>

      {/* =========================================================
          2. ENVIRONMENT LIGHTING RIG (HEMISPHERE + KEY/RIM)
         ========================================================= */}
      {/* Sky/Ground Hemisphere Ambient Fill */}
      <hemisphereLight
        intensity={0.8}
        groundColor={envConfig.hemiGround}
        color={envConfig.hemiColor}
      />

      {/* Primary Key Directional Light with Soft Shadows (Optimized 1024x1024 map) */}
      <directionalLight
        position={[4, 8, 4]}
        intensity={envConfig.keyIntensity}
        color={envConfig.keyColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0001}
        shadow-radius={2}
      />

      {/* Secondary Fill Directional Light */}
      <directionalLight
        position={[-6, 5, 2]}
        intensity={1.0}
        color={envConfig.hemiColor}
      />

      {/* Rear Rim Highlight Light */}
      <directionalLight
        position={[0, 4, -6]}
        intensity={1.3}
        color={envConfig.keyColor}
      />

      {/* Sweeping Showroom Accent Spotlights */}
      <spotLight
        ref={spotLight1Ref}
        position={[3.5, 6, 4.5]}
        target-position={[0, 0.7, 0]}
        color={envConfig.accent1}
        intensity={isGatekeeper ? 4.5 : 2.0}
        angle={0.55}
        penumbra={0.7}
        distance={22}
      />
      <spotLight
        ref={spotLight2Ref}
        position={[-3.5, 6, -4.5]}
        target-position={[0, 0.7, 0]}
        color={envConfig.accent2}
        intensity={isGatekeeper ? 3.5 : 1.8}
        angle={0.52}
        penumbra={0.7}
        distance={22}
      />

      {/* =========================================================
          3. SOFT GROUNDED CONTACT SHADOWS
         ========================================================= */}
      <ContactShadows
        position={[0, 0.005, 0]}
        opacity={0.65}
        scale={12}
        blur={2}
        far={2.5}
        resolution={1024}
        color="#000000"
      />

      {/* =========================================================
          4. SLEEK ADAPTIVE SHOWROOM FLOOR
         ========================================================= */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[70, 70]} />
        <meshStandardMaterial
          color={envConfig.floorColor}
          roughness={envConfig.floorRoughness}
          metalness={envConfig.floorMetalness ?? 0.82}
        />
      </mesh>

      {/* Circular Studio Turntable Rings */}
      <group position={[0, 0.005, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.2, 3.24, 64]} />
          <meshBasicMaterial color={envConfig.accent1} transparent opacity={0.25} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[4.8, 4.83, 64]} />
          <meshBasicMaterial color="#475569" transparent opacity={0.18} />
        </mesh>
      </group>
    </group>
  );
}

export default StudioEnvironment;
