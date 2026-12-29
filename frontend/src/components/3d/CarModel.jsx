import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Html } from '@react-three/drei';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { ProceduralVehicle } from './ProceduralVehicles.jsx';
import { InteriorCabin } from './InteriorCabin.jsx';
import { TharInterior } from './TharInterior.jsx';

// Cached procedural tyre bump textures for high-performance instant switching
const bumpTexturesCache = {};

function getTyreBumpTexture(mode) {
  if (typeof document === 'undefined') return null;
  if (bumpTexturesCache[mode]) return bumpTexturesCache[mode];

  const width = 512;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Base neutral height (50% gray: 0x80)
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, width, height);

  if (mode === 'offroad') {
    // 1. Deep chunky lug-tread (Mud/All-Terrain 4x4)
    ctx.fillStyle = '#121212';
    ctx.fillRect(0, 95, width, 22);
    ctx.fillRect(0, 245, width, 24);
    ctx.fillRect(0, 395, width, 22);

    ctx.fillStyle = '#dedede';
    ctx.strokeStyle = '#151515';
    ctx.lineWidth = 4;

    const blockSize = 32;
    const gap = 14;
    for (let x = 0; x < width; x += blockSize + gap) {
      ctx.fillRect(x, 30, blockSize, 55);
      ctx.strokeRect(x, 30, blockSize, 55);

      ctx.fillRect(x + 18, 128, blockSize + 6, 105);
      ctx.strokeRect(x + 18, 128, blockSize + 6, 105);

      ctx.fillRect(x, 278, blockSize + 6, 105);
      ctx.strokeRect(x, 278, blockSize + 6, 105);

      ctx.fillRect(x + 18, 428, blockSize, 55);
      ctx.strokeRect(x + 18, 428, blockSize, 55);
    }

    ctx.fillStyle = '#101010';
    for (let x = 0; x < width; x += 16) {
      ctx.fillRect(x, 160, 3, 26);
      ctx.fillRect(x + 8, 310, 3, 26);
    }
  } else if (mode === 'highway') {
    // 2. Sleek directional grooved tread (Performance Street)
    ctx.fillStyle = '#181818';
    ctx.fillRect(0, 75, width, 14);
    ctx.fillRect(0, 180, width, 18);
    ctx.fillRect(0, 314, width, 18);
    ctx.fillRect(0, 420, width, 14);

    ctx.strokeStyle = '#323232';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = -width; x < width * 2; x += 18) {
      ctx.moveTo(x, 95);
      ctx.lineTo(x + 35, 175);

      ctx.moveTo(x, 202);
      ctx.lineTo(x + 38, 247);
      ctx.moveTo(x + 38, 247);
      ctx.lineTo(x, 310);

      ctx.moveTo(x + 35, 336);
      ctx.lineTo(x, 415);
    }
    ctx.stroke();

    ctx.fillStyle = '#b8b8b8';
    ctx.fillRect(0, 10, width, 55);
    ctx.fillRect(0, 445, width, 55);
  } else {
    // 3. Normal OEM Factory balanced all-season tread
    ctx.fillStyle = '#1e1e1e';
    ctx.fillRect(0, 120, width, 16);
    ctx.fillRect(0, 248, width, 18);
    ctx.fillRect(0, 376, width, 16);

    ctx.strokeStyle = '#3a3a3a';
    ctx.lineWidth = 2.5;
    for (let x = 0; x < width; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 30);
      ctx.lineTo(x + 8, 70);
      ctx.lineTo(x, 110);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x + 11, 145);
      ctx.lineTo(x + 19, 195);
      ctx.lineTo(x + 11, 240);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, 275);
      ctx.lineTo(x + 8, 325);
      ctx.lineTo(x, 368);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x + 11, 400);
      ctx.lineTo(x + 19, 440);
      ctx.lineTo(x + 11, 480);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 1);
  texture.needsUpdate = true;

  bumpTexturesCache[mode] = texture;
  return texture;
}

// Procedural 3D Alloy Style Overlays (OEM 5-Spoke, Off-Road Beadlock, Deep-Dish Vossen, Aero Turbine)
function createAlloyOverlay({ isLeft, isSpare, radius = 0.246, alloyRimMaterial }) {
  const rootOverlay = new THREE.Group();
  rootOverlay.name = 'alloyOverlayRoot';

  const faceGroup = new THREE.Group();
  faceGroup.name = 'alloyFaceGroup';

  if (isSpare) {
    faceGroup.position.set(0, 0, -0.080);
    faceGroup.rotation.y = -Math.PI / 2;
  } else if (isLeft) {
    faceGroup.position.set(-0.080, 0, 0);
  } else {
    faceGroup.position.set(0.080, 0, 0);
    faceGroup.rotation.y = Math.PI;
  }

  const scaleFactor = radius / 0.246;

  // Common chrome center cap & lug nuts
  const chromeMaterial = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.08,
    metalness: 0.98,
    clearcoat: 1.0
  });
  const darkWebMaterial = new THREE.MeshStandardMaterial({
    color: '#23262b',
    roughness: 0.35,
    metalness: 0.85
  });

  // Central hub boss
  const hubRadius = 0.075 * scaleFactor;
  const hubBoss = new THREE.Mesh(new THREE.CylinderGeometry(hubRadius, hubRadius, 0.02, 32), darkWebMaterial);
  hubBoss.rotation.z = Math.PI / 2;
  hubBoss.position.x = -0.005;
  hubBoss.castShadow = true;
  faceGroup.add(hubBoss);

  // Chrome cap
  const capRadius = 0.034 * scaleFactor;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(capRadius, capRadius, 0.008, 24), chromeMaterial);
  cap.rotation.z = Math.PI / 2;
  cap.position.x = -0.015;
  cap.castShadow = true;
  faceGroup.add(cap);

  // 5 Chrome lug nuts
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * Math.PI) / 5;
    const nut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.007 * scaleFactor, 0.007 * scaleFactor, 0.012, 6),
      chromeMaterial
    );
    nut.rotation.z = Math.PI / 2;
    nut.position.set(-0.012, Math.sin(a) * 0.05 * scaleFactor, Math.cos(a) * 0.05 * scaleFactor);
    faceGroup.add(nut);
  }

  // 1. Stock / OEM 5-Spoke Star Design
  const stockGroup = new THREE.Group();
  stockGroup.name = 'style_stock';
  const lip = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.016, 48, 1, true), alloyRimMaterial);
  lip.rotation.z = Math.PI / 2;
  lip.castShadow = true;
  stockGroup.add(lip);

  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * Math.PI) / 5;
    const spokePair = new THREE.Group();
    spokePair.rotation.x = a;

    const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.17 * scaleFactor, 0.016), alloyRimMaterial);
    s1.position.set(0, 0.145 * scaleFactor, 0.022 * scaleFactor);
    s1.rotation.z = 0.04;
    s1.castShadow = true;
    spokePair.add(s1);

    const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.17 * scaleFactor, 0.016), alloyRimMaterial);
    s2.position.set(0, 0.145 * scaleFactor, -0.022 * scaleFactor);
    s2.rotation.z = -0.04;
    s2.castShadow = true;
    spokePair.add(s2);

    const web = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.16 * scaleFactor, 0.034 * scaleFactor), darkWebMaterial);
    web.position.set(0.006, 0.142 * scaleFactor, 0);
    spokePair.add(web);

    stockGroup.add(spokePair);
  }
  faceGroup.add(stockGroup);

  // 2. Heavy-Duty Off-Road Beadlock
  const beadlockGroup = new THREE.Group();
  beadlockGroup.name = 'style_beadlock';
  const beadRing = new THREE.Mesh(new THREE.RingGeometry(radius * 0.84, radius, 36), alloyRimMaterial);
  beadRing.rotation.y = Math.PI / 2;
  beadRing.castShadow = true;
  beadlockGroup.add(beadRing);

  for (let i = 0; i < 16; i++) {
    const a = (i * 2 * Math.PI) / 16;
    const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.008, 6), chromeMaterial);
    stud.rotation.z = Math.PI / 2;
    stud.position.set(-0.005, Math.sin(a) * (radius * 0.92), Math.cos(a) * (radius * 0.92));
    beadlockGroup.add(stud);
  }

  for (let i = 0; i < 8; i++) {
    const a = (i * 2 * Math.PI) / 8;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.046, 0.14 * scaleFactor), alloyRimMaterial);
    spoke.position.set(0, Math.sin(a) * 0.14 * scaleFactor, Math.cos(a) * 0.14 * scaleFactor);
    spoke.rotation.x = a;
    spoke.castShadow = true;
    beadlockGroup.add(spoke);
  }
  faceGroup.add(beadlockGroup);

  // 3. Deep-Dish Vossen Concave
  const deepdishGroup = new THREE.Group();
  deepdishGroup.name = 'style_deepdish';
  const deepLip = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.85, 0.035, 36, 1, true), alloyRimMaterial);
  deepLip.rotation.z = Math.PI / 2;
  deepLip.castShadow = true;
  deepdishGroup.add(deepLip);

  for (let i = 0; i < 10; i++) {
    const a = (i * 2 * Math.PI) / 10;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 0.18 * scaleFactor), alloyRimMaterial);
    spoke.position.set(0, Math.sin(a) * 0.14 * scaleFactor, Math.cos(a) * 0.14 * scaleFactor);
    spoke.rotation.x = a + 0.3;
    spoke.castShadow = true;
    deepdishGroup.add(spoke);
  }
  faceGroup.add(deepdishGroup);

  // 4. Dynamic Aero Turbine Design
  const turbineGroup = new THREE.Group();
  turbineGroup.name = 'style_turbine';
  const turbLip = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.016, 48, 1, true), alloyRimMaterial);
  turbLip.rotation.z = Math.PI / 2;
  turbLip.castShadow = true;
  turbineGroup.add(turbLip);

  for (let i = 0; i < 15; i++) {
    const a = (i * 2 * Math.PI) / 15;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.026, 0.16 * scaleFactor), alloyRimMaterial);
    blade.position.set(0, Math.sin(a) * 0.14 * scaleFactor, Math.cos(a) * 0.14 * scaleFactor);
    blade.rotation.x = a + 0.45;
    blade.castShadow = true;
    turbineGroup.add(blade);
  }
  faceGroup.add(turbineGroup);

  rootOverlay.add(faceGroup);
  return rootOverlay;
}

// Global module-level cache for normalized Thar 4x4 object hierarchy
let cachedNormalizedTharGroup = null;

// =========================================================
// Clean Forward Headlight Spotlights (No cone artifacts)
// =========================================================
function HeadlightBeams({ isBeamOn, headlampType }) {
  const leftSpotRef = useRef();
  const rightSpotRef = useRef();

  const beamParams = useMemo(() => {
    switch (headlampType) {
      case 'halogen':
        return {
          spotColor: '#fcd34d',
          intensity: 4.8,
          angle: 0.46,
          penumbra: 0.6,
          distance: 18
        };
      case 'laser':
        return {
          spotColor: '#e0f2fe',
          intensity: 7.5,
          angle: 0.32,
          penumbra: 0.4,
          distance: 30
        };
      case 'strobe':
        return {
          spotColor: '#fcd34d',
          intensity: 7.0,
          angle: 0.50,
          penumbra: 0.5,
          distance: 22
        };
      case 'biled':
      default:
        return {
          spotColor: '#f8fafc',
          intensity: 5.5,
          angle: 0.48,
          penumbra: 0.7,
          distance: 22
        };
    }
  }, [headlampType]);

  const targetLeft = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(-0.56, 0.25, 9.0);
    return o;
  }, []);

  const targetRight = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0.56, 0.25, 9.0);
    return o;
  }, []);

  useFrame(({ clock }) => {
    if (!isBeamOn) return;
    if (headlampType === 'strobe') {
      const t = clock.getElapsedTime();
      const flash = Math.sin(t * 18) > 0;
      const isAmberPhase = Math.sin(t * 9) > 0;
      const spotInt = flash ? (beamParams?.intensity || 7.0) : 0;
      const color = isAmberPhase ? '#fcd34d' : '#f8fafc';

      if (leftSpotRef.current) {
        leftSpotRef.current.intensity = spotInt;
        leftSpotRef.current.color.set(color);
      }
      if (rightSpotRef.current) {
        rightSpotRef.current.intensity = spotInt;
        rightSpotRef.current.color.set(color);
      }
    } else {
      if (leftSpotRef.current) {
        leftSpotRef.current.intensity = beamParams.intensity;
        leftSpotRef.current.color.set(beamParams.spotColor);
      }
      if (rightSpotRef.current) {
        rightSpotRef.current.intensity = beamParams.intensity;
        rightSpotRef.current.color.set(beamParams.spotColor);
      }
    }
  });

  if (!isBeamOn) return null;

  return (
    <group name="headlight_beams">
      <primitive object={targetLeft} />
      <primitive object={targetRight} />

      {/* Left Forward Spotlight (Projecting forward along +Z from lens) */}
      <spotLight
        ref={leftSpotRef}
        position={[-0.56, 1.10, 1.85]}
        target={targetLeft}
        color={beamParams.spotColor}
        intensity={beamParams.intensity}
        angle={beamParams.angle}
        penumbra={beamParams.penumbra}
        distance={beamParams.distance}
        castShadow={false}
      />

      {/* Right Forward Spotlight (Projecting forward along +Z from lens) */}
      <spotLight
        ref={rightSpotRef}
        position={[0.56, 1.10, 1.85]}
        target={targetRight}
        color={beamParams.spotColor}
        intensity={beamParams.intensity}
        angle={beamParams.angle}
        penumbra={beamParams.penumbra}
        distance={beamParams.distance}
        castShadow={false}
      />
    </group>
  );
}

// =========================================================
// Realistic 3D Rear Exhaust Tailpipes & Animated Backfire Flames
// =========================================================
function ExhaustTailpipes({ exhaustType = 'stock', isRevving = false }) {
  const leftFlameRef = useRef();
  const rightFlameRef = useRef();
  const flameLightRef = useRef();

  const type = (exhaustType || 'stock').toLowerCase();
  const isStraight = type.includes('straight') || type.includes('decat');
  const isValve = type.includes('valvetronic');
  const isSport = type.includes('sport') || type.includes('catback');
  const isStock = !isStraight && !isValve && !isSport;

  // Animate backfire flame jitter and flash during revving
  useFrame(({ clock }) => {
    if (isStraight && isRevving) {
      const t = clock.getElapsedTime();
      // Bursts of backfire flashes on throttle lift-off / deceleration
      const flash = Math.sin(t * 32) > 0.35 && Math.sin(t * 7) > -0.2;
      const s = flash ? 1.0 + Math.random() * 0.5 : 0.001;

      if (leftFlameRef.current) {
        leftFlameRef.current.visible = flash;
        leftFlameRef.current.scale.set(s, s, s * (1.2 + Math.random() * 0.8));
      }
      if (rightFlameRef.current) {
        rightFlameRef.current.visible = flash;
        rightFlameRef.current.scale.set(s, s, s * (1.2 + Math.random() * 0.8));
      }
      if (flameLightRef.current) {
        flameLightRef.current.intensity = flash ? 5.5 : 0;
      }
    } else {
      if (leftFlameRef.current) leftFlameRef.current.visible = false;
      if (rightFlameRef.current) rightFlameRef.current.visible = false;
      if (flameLightRef.current) flameLightRef.current.intensity = 0;
    }
  });

  return (
    <group name="exhaust_tailpipes" position={[0, 0.34, -2.02]}>
      {/* 1. OEM BS6 Compliant: Single tucked satin-steel tailpipe */}
      {isStock && (
        <group position={[-0.52, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.040, 0.040, 0.28, 20]} />
            <meshStandardMaterial color="#8c929a" roughness={0.35} metalness={0.85} />
          </mesh>
          {/* Inner dark exhaust cavity */}
          <mesh position={[0, 0, -0.135]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.033, 0.033, 0.015, 16]} />
            <meshBasicMaterial color="#0c0d0e" />
          </mesh>
        </group>
      )}

      {/* 2. Cat-Back Dual Carbon: Twin oversized carbon-fiber slash-cut tips */}
      {isSport && (
        <>
          {[-0.52, 0.52].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              {/* Outer Carbon Fiber Weave Sleeve */}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.052, 0.052, 0.30, 24]} />
                <meshStandardMaterial color="#18191b" roughness={0.25} metalness={0.4} />
              </mesh>
              {/* Polished Stainless Steel Beveled Inner Lip */}
              <mesh position={[0, 0, -0.145]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.044, 0.044, 0.02, 24]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.08} metalness={0.96} />
              </mesh>
              {/* Dark Cavity */}
              <mesh position={[0, 0, -0.15]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.038, 0.038, 0.01, 16]} />
                <meshBasicMaterial color="#090a0c" />
              </mesh>
            </group>
          ))}
        </>
      )}

      {/* 3. Wireless Valvetronic: Dual titanium burnt-blue performance tips with butterfly valves */}
      {isValve && (
        <>
          {[-0.52, 0.52].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              {/* Titanium Burnt-Blue Outer Pipe */}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.054, 0.054, 0.32, 24]} />
                <meshPhysicalMaterial
                  color="#2563eb"
                  roughness={0.12}
                  metalness={0.95}
                  clearcoat={1.0}
                  clearcoatRoughness={0.05}
                />
              </mesh>
              {/* Internal Butterfly Valve Flap */}
              <mesh
                position={[0, 0, -0.06]}
                rotation={[isRevving ? 0 : Math.PI / 2.6, 0, 0]}
              >
                <boxGeometry args={[0.003, 0.088, 0.088]} />
                <meshStandardMaterial color="#64748b" roughness={0.3} metalness={0.9} />
              </mesh>
              {/* Polished Lip */}
              <mesh position={[0, 0, -0.155]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.046, 0.046, 0.015, 24]} />
                <meshStandardMaterial color="#93c5fd" roughness={0.1} metalness={0.95} />
              </mesh>
            </group>
          ))}
        </>
      )}

      {/* 4. Straight Pipe Decat: Dual large-bore raw stainless race pipes with backfire flames */}
      {isStraight && (
        <>
          {[-0.52, 0.52].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              {/* Raw Stainless Race Pipe */}
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.060, 0.060, 0.34, 24]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.18} metalness={0.92} />
              </mesh>
              {/* Heat-blued weld ring */}
              <mesh position={[0, 0, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.061, 0.061, 0.03, 24]} />
                <meshStandardMaterial color="#3b82f6" roughness={0.2} metalness={0.9} />
              </mesh>
              {/* Dark Interior */}
              <mesh position={[0, 0, -0.165]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.052, 0.052, 0.015, 20]} />
                <meshBasicMaterial color="#050608" />
              </mesh>
            </group>
          ))}

          {/* Animated Exhaust Backfire Flames (Pointing rearward along -Z) */}
          <group ref={leftFlameRef} position={[-0.52, 0, -0.18]} visible={false}>
            {/* Outer Orange Flame Cone */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.18]}>
              <coneGeometry args={[0.065, 0.36, 16]} />
              <meshBasicMaterial color="#f97316" transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
            {/* Inner Cyan Core */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.12]}>
              <coneGeometry args={[0.038, 0.24, 16]} />
              <meshBasicMaterial color="#00F0FF" transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
          </group>

          <group ref={rightFlameRef} position={[0.52, 0, -0.18]} visible={false}>
            {/* Outer Orange Flame Cone */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.18]}>
              <coneGeometry args={[0.065, 0.36, 16]} />
              <meshBasicMaterial color="#f97316" transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
            {/* Inner Cyan Core */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.12]}>
              <coneGeometry args={[0.038, 0.24, 16]} />
              <meshBasicMaterial color="#00F0FF" transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
          </group>

          {/* Dynamic Backfire Flash Point Light */}
          <pointLight ref={flameLightRef} position={[0, 0, -0.30]} color="#f97316" intensity={0} distance={3.2} decay={2} />
        </>
      )}
    </group>
  );
}

// =========================================================
// 360° Ground Effect Underbody Neon Kit
// =========================================================
function UnderbodyNeonKit({ enabled, color = '#00F0FF' }) {
  if (!enabled) return null;

  return (
    <group name="underbody_neon_kit">
      {/* 4 Glowing Neon Light Bars */}
      {/* Left Side Step Tube */}
      <mesh position={[-0.78, 0.16, 0.0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 1.85, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>

      {/* Right Side Step Tube */}
      <mesh position={[0.78, 0.16, 0.0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 1.85, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>

      {/* Front Axle Tube */}
      <mesh position={[0, 0.16, 1.25]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 1.15, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>

      {/* Rear Axle Tube */}
      <mesh position={[0, 0.16, -1.05]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 1.15, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>

      {/* Downward Point Lights for 360° Ground Illumination */}
      <pointLight position={[0, 0.22, 0.4]} color={color} intensity={3.5} distance={3.5} decay={2} />
      <pointLight position={[0, 0.22, -0.5]} color={color} intensity={2.5} distance={3.5} decay={2} />

      {/* 360° Neon Floor Pool Disk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0.0]}>
        <planeGeometry args={[2.4, 3.8]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.35}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

export function CarModel(props) {
  const customizer = useCustomizer();
  const {
    carId = 'thar-4x4',
    config = customizer.config || {},
    headlightsOn,
    beamOn,
    explodedOffset = 0,
    focusTarget = 'none',
    isIgniting = false
  } = props;

  const { customGlbUrl, customGlbName, isRevving } = customizer;
  const bodyGroupRef = useRef();

  const isBeamOn = (props.beamOn !== undefined
    ? props.beamOn
    : (props.headlightsOn !== undefined ? props.headlightsOn : customizer.headlightsOn)) ?? true;

  const rawHeadlights = (config.headlights || config.headlampType || 'bi-led').toLowerCase();
  const headlampType = useMemo(() => {
    if (rawHeadlights.includes('halo') || rawHeadlights.includes('yellow') || rawHeadlights.includes('3200')) {
      return 'halogen';
    }
    if (rawHeadlights.includes('laser') || rawHeadlights.includes('matrix') || rawHeadlights.includes('6500')) {
      return 'laser';
    }
    if (rawHeadlights.includes('strobe') || rawHeadlights.includes('rally') || rawHeadlights.includes('track')) {
      return 'strobe';
    }
    return 'biled';
  }, [rawHeadlights]);

  const hasUnderbodyNeon = !!(config.underbodyNeon || config.underbodyGlow);
  const activeNeonColor = config.neonColor || config.underbodyColor || '#00F0FF';
  const isSmokedTaillights = !!(config.smokedTaillights);

  // If selecting Tata Nexon, Swift Sport, or Hyundai Verna without a custom 3D model file,
  // render the dedicated procedural vehicle geometry for that car!
  if (!customGlbUrl && carId !== 'thar-4x4') {
    return (
      <ProceduralVehicle
        carId={carId}
        config={config}
        headlightsOn={isBeamOn}
        explodedOffset={explodedOffset}
        focusTarget={focusTarget}
        isIgniting={isIgniting}
      />
    );
  }

  const [modelGroup, setModelGroup] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadError, setLoadError] = useState(null);

  const { paintColor = '#B01018', paintFinish = 'metallic' } = config;

  // Exact state props tracing for Alloy Rim
  const alloyColor = props.alloyColor || props.rimColor || config.alloyColor || config.rimColor || '#D8DEE9';
  const alloyFinish = (props.alloyFinish || props.rimFinish || config.alloyFinish || config.rimFinish || 'gloss').toLowerCase();

  // Normalize Tyre Mode: 'offroad' | 'highway' | 'normal'
  const tyreMode = useMemo(() => {
    const raw = (config.tyreType || 'offroad').toLowerCase();
    if (raw.includes('high') || raw.includes('h/t') || raw.includes('street')) return 'highway';
    if (raw.includes('normal') || raw.includes('stock') || raw.includes('oem')) return 'normal';
    return 'offroad';
  }, [config.tyreType]);

  // 1. Main Metal Body Panels Material (ONLY Hood, Doors, Rear Quarter Panels, Windshield Frame)
  const paintMaterial = useMemo(() => {
    let metalness = 0.45;
    let roughness = 0.22;
    let clearcoat = 1.0;
    let clearcoatRoughness = 0.08;

    if (paintFinish === 'matte') {
      metalness = 0.10;
      roughness = 0.55;
      clearcoat = 0.0;
      clearcoatRoughness = 0.45;
    } else if (paintFinish === 'satin') {
      metalness = 0.40;
      roughness = 0.32;
      clearcoat = 0.40;
      clearcoatRoughness = 0.20;
    }

    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(paintColor),
      metalness,
      roughness,
      clearcoat,
      clearcoatRoughness,
      side: THREE.DoubleSide,
      reflectivity: 0.95,
      envMapIntensity: 1.2,
      transparent: false,
      opacity: 1.0,
      depthWrite: true,
      flatShading: false
    });
  }, [paintColor, paintFinish]);

  // 2. Outer Tyre Rubber Material (Locked #161719, Dynamic Bump Map & Roughness)
  const tyreMaterial = useMemo(() => {
    let bumpScale = 0.04;
    let roughness = 0.78;

    if (tyreMode === 'highway') {
      bumpScale = 0.012;
      roughness = 0.62;
    } else if (tyreMode === 'normal') {
      bumpScale = 0.020;
      roughness = 0.72;
    }

    const bumpMap = getTyreBumpTexture(tyreMode);

    return new THREE.MeshStandardMaterial({
      color: '#161719',
      roughness,
      metalness: 0.05,
      bumpMap,
      bumpScale,
      side: THREE.DoubleSide,
      flatShading: false
    });
  }, [tyreMode]);

  // 3. Inner Alloy Rim Material (Dedicated Physical Material with Live Color & Finish)
  const alloyMaterial = useMemo(() => {
    let metalness = 0.75;
    let roughness = 0.16;
    let clearcoat = 1.0;
    let clearcoatRoughness = 0.06;
    let envMapIntensity = 1.4;

    if (alloyFinish === 'chrome' || alloyFinish === 'polished') {
      metalness = 0.98;
      roughness = 0.08;
      clearcoat = 1.0;
      clearcoatRoughness = 0.05;
      envMapIntensity = 1.8;
    } else if (alloyFinish === 'matte') {
      metalness = 0.45;
      roughness = 0.68;
      clearcoat = 0.0;
      clearcoatRoughness = 0.50;
      envMapIntensity = 0.8;
    } else if (alloyFinish === 'satin' || alloyFinish === 'machined') {
      metalness = 0.85;
      roughness = 0.32;
      clearcoat = 0.40;
      clearcoatRoughness = 0.25;
      envMapIntensity = 1.2;
    }

    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(alloyColor),
      metalness,
      roughness,
      clearcoat,
      clearcoatRoughness,
      envMapIntensity,
      reflectivity: 0.95,
      side: THREE.DoubleSide,
      flatShading: false
    });
  }, [alloyColor, alloyFinish]);

  // 4. Brake Calipers & Rotors Material (Live caliperColor)
  const caliperColorMap = {
    stock: '#4A4E53',
    red: '#FF1E27',
    yellow: '#FFD700',
    neon: '#39FF14',
    silver: '#E2E8F0'
  };
  const rawCaliper = config.caliperColor || 'red';
  const hexCaliper = caliperColorMap[rawCaliper] || (rawCaliper.startsWith('#') ? rawCaliper : '#FF1E27');

  const caliperMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(hexCaliper),
      roughness: 0.20,
      metalness: 0.80,
      clearcoat: 0.80,
      clearcoatRoughness: 0.06,
      side: THREE.DoubleSide,
      flatShading: false
    });
  }, [hexCaliper]);

  // 5. Hard-Top Roof ONLY Material (Locked Matte Black #18191b)
  const roofMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#18191b',
      roughness: 0.82,
      metalness: 0.05,
      side: THREE.DoubleSide,
      flatShading: false
    });
  }, []);

  // 6. Front Windshield & Side/Rear Glass (Dark Tinted Automotive Glass #0b0f14)
  const glassMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: '#0b0f14',
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
      metalness: 0.10,
      reflectivity: 0.90,
      depthWrite: false,
      side: THREE.DoubleSide,
      flatShading: false
    });
  }, []);

  // 7. Wheel Arch Flares, Bumpers & Side Footsteps (Locked Matte Black ABS Plastic #1a1c1e)
  const bumperFlaresMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#1a1c1e',
      roughness: 0.82,
      metalness: 0.05,
      side: THREE.DoubleSide,
      flatShading: false
    });
  }, []);

  // 8. Headlamp Architecture & Lenses (Dynamic Halogen / Bi-LED / Laser / Strobe & BEAM ON/OFF)
  const headlightMaterial = useMemo(() => {
    if (!isBeamOn) {
      // When BEAM ON is toggled OFF: dark reflective chrome lens (#334155), zero emissive
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#334155'),
        emissive: new THREE.Color('#000000'),
        emissiveIntensity: 0,
        roughness: 0.15,
        metalness: 0.90,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        side: THREE.DoubleSide,
        flatShading: false
      });
    }

    if (headlampType === 'halogen') {
      // Halogen Yellow (3200K): warm golden-amber lens & beam
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color('#fbbf24'),
        emissive: new THREE.Color('#f59e0b'),
        emissiveIntensity: 1.8,
        roughness: 0.12,
        metalness: 0.20,
        side: THREE.DoubleSide,
        flatShading: false
      });
    }

    if (headlampType === 'laser') {
      // Laser Projector (6500K): intense cool blue-white core
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color('#e0f2fe'),
        emissive: new THREE.Color('#38bdf8'),
        emissiveIntensity: 2.8,
        roughness: 0.08,
        metalness: 0.15,
        side: THREE.DoubleSide,
        flatShading: false
      });
    }

    if (headlampType === 'strobe') {
      // Rally Strobes initial material (dynamic high-frequency flash inside useFrame)
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color('#ffffff'),
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 3.5,
        roughness: 0.10,
        metalness: 0.10,
        side: THREE.DoubleSide,
        flatShading: false
      });
    }

    // Default: Bi-LED Matrix (6000K) - crisp pure ice-white lens, glowing DRL halo ring
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      emissive: new THREE.Color('#e0f2fe'),
      emissiveIntensity: 2.2,
      roughness: 0.10,
      metalness: 0.10,
      side: THREE.DoubleSide,
      flatShading: false
    });
  }, [isBeamOn, headlampType]);

  // 9. Rear Taillight Assembly Material (Smoked Charcoal / Bright Red Lens with Crimson LED Signature)
  const taillightMaterial = useMemo(() => {
    if (isSmokedTaillights) {
      // Smoked LED Taillights: dark smoked charcoal (#1e1b1e) with glowing crimson LED signature
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#1e1b1e'),
        emissive: new THREE.Color('#ef4444'),
        emissiveIntensity: isBeamOn ? 2.4 : 0.4,
        roughness: 0.15,
        metalness: 0.20,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        reflectivity: 0.90,
        side: THREE.DoubleSide,
        flatShading: false
      });
    } else {
      // Standard bright red reflector lenses (#dc2626)
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#dc2626'),
        emissive: new THREE.Color('#991b1b'),
        emissiveIntensity: isBeamOn ? 0.6 : 0.1,
        roughness: 0.25,
        metalness: 0.10,
        clearcoat: 0.80,
        clearcoatRoughness: 0.12,
        side: THREE.DoubleSide,
        flatShading: false
      });
    }
  }, [isSmokedTaillights, isBeamOn]);

  // 10. Front Center Grille Slats (Dark Satin Gunmetal/Black #1c1e22)
  const grilleMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#1c1e22',
      roughness: 0.55,
      metalness: 0.40,
      side: THREE.DoubleSide,
      flatShading: false
    });
  }, []);

  // Animate Rally Strobes high-intensity alternating flashes & Engine Chassis Vibration on Rev
  useFrame(({ clock }) => {
    // 1. Rally Strobes
    if (headlampType === 'strobe' && isBeamOn && headlightMaterial) {
      const t = clock.getElapsedTime();
      const flash = Math.sin(t * 18) > 0;
      const isAmberPhase = Math.sin(t * 9) > 0;
      headlightMaterial.emissive.set(isAmberPhase ? '#f59e0b' : '#ffffff');
      headlightMaterial.color.set(isAmberPhase ? '#fbbf24' : '#ffffff');
      headlightMaterial.emissiveIntensity = flash ? 3.5 : 0.15;
    }

    // 2. High-frequency chassis engine vibration during Test Exhaust Rev
    if (bodyGroupRef.current) {
      if (isRevving) {
        const shake = Math.sin(clock.getElapsedTime() * 55) * 0.004;
        bodyGroupRef.current.position.y = (bodyGroupRef.current.userData.baseY || 0) + shake;
      } else if (bodyGroupRef.current.userData.baseY !== undefined) {
        bodyGroupRef.current.position.y = bodyGroupRef.current.userData.baseY;
      }
    }
  });

  // Model Loading & Spatial Bounding-Box Normalization & Vertex-Level Radial Splitting
  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setLoadingProgress(0);
    setLoadError(null);

    const modelUrl = customGlbUrl || '/models/thar.obj';
    const isObj =
      modelUrl.toLowerCase().includes('.obj') ||
      (customGlbName && customGlbName.toLowerCase().endsWith('.obj'));

    console.log(`[3D Studio] ⏳ Starting 3D model load: ${modelUrl}...`);

    if (isObj) {
      if (!customGlbUrl && cachedNormalizedTharGroup) {
        console.log('[3D Studio] ⚡ Instantly restoring normalized Thar from memory cache (0ms)');
        const clonedRoot = cachedNormalizedTharGroup.clone(true);
        setModelGroup(clonedRoot);
        setIsLoading(false);
        return;
      }

      const loader = new OBJLoader();
      loader.load(
        modelUrl,
        (obj) => {
          if (!isMounted) return;
          console.log('[3D Studio] ✅ Model parsed. Performing vertex-level radial splitting on wheels...');

          try {
            // 1. Smooth Automotive Shading: Collect meshes, merge vertices & compute normals
            const childMeshes = [];
            obj.traverse((child) => {
              if (child.isMesh && child.geometry) {
                try {
                  child.geometry = mergeVertices(child.geometry);
                } catch (e) {
                  // Fallback if geometry merge is unsupported
                }
                child.geometry.computeVertexNormals();
                child.castShadow = true;
                child.receiveShadow = true;
                childMeshes.push(child);
              }
            });

            // 2. Normalization: length ≈ 4.2m along Z, width ≈ 1.85m along X, height ≈ 1.85m along Y, floor at y = 0
            obj.updateMatrixWorld(true);
            const rawBox = new THREE.Box3().setFromObject(obj);
            const rawCenter = rawBox.getCenter(new THREE.Vector3());
            const rawSize = rawBox.getSize(new THREE.Vector3());
            const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z);
            const scale = maxDim > 0 ? 4.2 / maxDim : 0.145;
            const baseY = -rawBox.min.y * scale + 0.01;

            const normalizedRoot = new THREE.Group();
            normalizedRoot.name = 'normalizedTharRoot';
            normalizedRoot.userData.baseY = baseY;

            const bodyGroup = new THREE.Group();
            bodyGroup.name = 'carBodyGroup';

            const wheelsGroup = new THREE.Group();
            wheelsGroup.name = 'carWheelsGroup';

            normalizedRoot.add(bodyGroup);
            normalizedRoot.add(wheelsGroup);

            let classifiedCounts = {
              wheel: 0,
              brake: 0,
              headlight: 0,
              taillight: 0,
              grille: 0,
              roof: 0,
              glass: 0,
              bumper_flares: 0,
              body: 0
            };

            for (const child of childMeshes) {
              // Scale and translate geometry directly into true SI meters
              child.geometry.scale(scale, scale, scale);
              child.geometry.translate(-rawCenter.x * scale, baseY, -rawCenter.z * scale);
              child.geometry.computeBoundingBox();

              const meshBox = child.geometry.boundingBox;
              const meshCenter = meshBox.getCenter(new THREE.Vector3());
              const meshSize = meshBox.getSize(new THREE.Vector3());
              const name = (child.name || '').toLowerCase();

              // Rule 1: Tyres & Alloy Wheels (4 Corner Wheels + Rear Tailgate Spare)
              const isCornerWheel =
                meshCenter.y < 0.55 &&
                Math.abs(meshCenter.x) > 0.52 &&
                (Math.abs(meshCenter.z - 1.43) < 0.3 || Math.abs(meshCenter.z + 1.09) < 0.3) &&
                meshSize.y > 0.7 &&
                meshSize.z > 0.7;

              const isSpareWheel =
                meshCenter.z < -1.80 &&
                meshCenter.y > 1.0 &&
                meshCenter.y < 1.45 &&
                Math.abs(meshCenter.x) < 0.25 &&
                meshSize.x > 0.7 &&
                meshSize.y > 0.7;

              if (isCornerWheel || isSpareWheel) {
                const R = isSpareWheel
                  ? Math.max(meshSize.x, meshSize.y) / 2
                  : Math.max(meshSize.y, meshSize.z) / 2;
                const threshold = 0.58 * R;

                // Center child geometry around (0,0,0) so pivot scaling is perfectly hub-centered
                child.geometry.translate(-meshCenter.x, -meshCenter.y, -meshCenter.z);

                // Ensure index buffer exists for vertex-level triangle radial splitting
                const pos = child.geometry.attributes.position;
                let index = child.geometry.index;
                if (!index) {
                  const indices = new Uint32Array(pos.count);
                  for (let i = 0; i < pos.count; i++) indices[i] = i;
                  child.geometry.setIndex(new THREE.BufferAttribute(indices, 1));
                  index = child.geometry.index;
                }

                const triCount = index.count / 3;
                const tyreIndices = [];
                const rimIndices = [];

                for (let t = 0; t < triCount; t++) {
                  const i0 = index.getX(t * 3);
                  const i1 = index.getX(t * 3 + 1);
                  const i2 = index.getX(t * 3 + 2);

                  let r;
                  if (isSpareWheel) {
                    const cx = (pos.getX(i0) + pos.getX(i1) + pos.getX(i2)) / 3;
                    const cy = (pos.getY(i0) + pos.getY(i1) + pos.getY(i2)) / 3;
                    r = Math.hypot(cx, cy);
                  } else {
                    const cy = (pos.getY(i0) + pos.getY(i1) + pos.getY(i2)) / 3;
                    const cz = (pos.getZ(i0) + pos.getZ(i1) + pos.getZ(i2)) / 3;
                    r = Math.hypot(cy, cz);
                  }

                  if (r >= threshold) {
                    tyreIndices.push(i0, i1, i2);
                  } else {
                    rimIndices.push(i0, i1, i2);
                  }
                }

                // Split into two separate geometries for 100% material isolation
                const tyreGeom = child.geometry.clone();
                tyreGeom.setIndex(new THREE.BufferAttribute(new Uint32Array(tyreIndices), 1));
                tyreGeom.clearGroups();

                const rimGeom = child.geometry.clone();
                rimGeom.setIndex(new THREE.BufferAttribute(new Uint32Array(rimIndices), 1));
                rimGeom.clearGroups();

                const tyreMesh = new THREE.Mesh(tyreGeom, tyreMaterial);
                tyreMesh.name = 'wheel_tyre';
                tyreMesh.userData.partType = 'tyre';
                tyreMesh.castShadow = true;
                tyreMesh.receiveShadow = true;

                const rimMesh = new THREE.Mesh(rimGeom, alloyMaterial);
                rimMesh.name = 'wheel_rim';
                rimMesh.userData.partType = 'rim';
                rimMesh.castShadow = true;
                rimMesh.receiveShadow = true;

                // Create pivot group positioned at the wheel hub center
                const pivot = new THREE.Group();
                pivot.position.copy(meshCenter);
                pivot.userData.isWheelPivot = true;
                pivot.userData.isSpare = isSpareWheel;
                pivot.userData.isLeft = meshCenter.x < 0;
                pivot.userData.hubCenter = meshCenter.clone();
                pivot.userData.wheelRadius = R;

                pivot.add(tyreMesh);
                pivot.add(rimMesh);

                // Attach centered procedural 3D 5-Spoke / Beadlock / Vossen / Turbine alloy overlay sharing alloyMaterial
                const overlay = createAlloyOverlay({
                  isLeft: meshCenter.x < 0,
                  isSpare: isSpareWheel,
                  radius: 0.56 * R,
                  alloyRimMaterial: alloyMaterial
                });
                pivot.add(overlay);

                if (isCornerWheel) {
                  wheelsGroup.add(pivot);
                } else {
                  bodyGroup.add(pivot); // Spare wheel mounted to tailgate
                }

                classifiedCounts.wheel++;
                continue;
              }

              // Rule 2: Brake Discs & Calipers (Never painted body color)
              const isBrake =
                meshCenter.y < 0.55 &&
                Math.abs(meshCenter.x) > 0.85 &&
                (Math.abs(meshCenter.z - 1.43) < 0.2 || Math.abs(meshCenter.z + 1.09) < 0.2) &&
                meshSize.y > 0.2 &&
                meshSize.z > 0.2 &&
                meshSize.x < 0.05;

              if (isBrake) {
                child.userData.partType = 'brake';
                child.material = caliperMaterial;
                child.geometry.translate(-meshCenter.x, -meshCenter.y, -meshCenter.z);

                const caliperPivot = new THREE.Group();
                caliperPivot.position.copy(meshCenter);
                caliperPivot.userData.isBrakePivot = true;
                caliperPivot.add(child);

                wheelsGroup.add(caliperPivot);
                classifiedCounts.brake++;
                continue;
              }

              // Rule 3a: Front Headlamps & Projector Halos ONLY (Tightened to exclude lower bumper corner y < 0.78)
              const isHeadlight =
                meshCenter.z > 1.76 &&
                meshCenter.y > 0.95 &&
                meshCenter.y < 1.25 &&
                Math.abs(meshCenter.x) > 0.45 &&
                Math.abs(meshCenter.x) < 0.70;
              if (isHeadlight) {
                child.userData.partType = 'headlight';
                child.material = headlightMaterial;
                bodyGroup.add(child);
                classifiedCounts.headlight++;
                continue;
              }

              // Rule 3b: Center Front Grille Slats (Dark Satin Gunmetal/Black #1c1e22)
              const isGrille =
                meshCenter.z > 1.78 &&
                meshCenter.y > 0.72 &&
                Math.abs(meshCenter.x) <= 0.38;
              if (isGrille) {
                child.userData.partType = 'grille';
                child.material = grilleMaterial;
                bodyGroup.add(child);
                classifiedCounts.grille++;
                continue;
              }

              // Rule 3c: Rear Taillights & Reflectors (Smoked Charcoal / Bright Red LED Signature)
              const isTaillight =
                meshCenter.z < -1.75 &&
                meshCenter.y > 0.60 &&
                meshCenter.y < 1.18 &&
                Math.abs(meshCenter.x) > 0.55;
              if (isTaillight) {
                child.userData.partType = 'taillight';
                child.material = taillightMaterial;
                bodyGroup.add(child);
                classifiedCounts.taillight++;
                continue;
              }

              // Rule 4: Hard-Top Roof ONLY (Matte Black #18191b)
              if (meshBox.min.y > 1.32 && meshCenter.z < 0.25) {
                child.userData.partType = 'roof';
                child.material = roofMaterial;
                bodyGroup.add(child);
                classifiedCounts.roof++;
                continue;
              }

              // Rule 4b: Front Side Door Assembly (Relative Bounding-Box Ratio Door Split)
              // In thar.obj, front side doors and window glass are merged in meshes
              // with Math.abs(meshCenter.x) > 0.65, meshCenter.z > -0.55, meshCenter.z < 0.45,
              // and bounding box spanning from bottom sill (y ≈ 0.55-0.66) up to roof line (y ≈ 1.90-1.92).
              const isSideDoor =
                Math.abs(meshCenter.x) > 0.65 &&
                meshCenter.z > -0.55 &&
                meshCenter.z < 0.45 &&
                meshBox.min.y < 1.05 &&
                meshBox.max.y > 1.25;

              if (isSideDoor) {
                const doorBox = meshBox;
                const doorHeight = doorBox.max.y - doorBox.min.y;

                const pos = child.geometry.attributes.position;
                let index = child.geometry.index;
                if (!index) {
                  const indices = new Uint32Array(pos.count);
                  for (let i = 0; i < pos.count; i++) indices[i] = i;
                  child.geometry.setIndex(new THREE.BufferAttribute(indices, 1));
                  index = child.geometry.index;
                }

                const triCount = index.count / 3;
                const metalIndices = [];
                const glassIndices = [];

                for (let t = 0; t < triCount; t++) {
                  const i0 = index.getX(t * 3);
                  const i1 = index.getX(t * 3 + 1);
                  const i2 = index.getX(t * 3 + 2);

                  const cy = (pos.getY(i0) + pos.getY(i1) + pos.getY(i2)) / 3;
                  const yRatio = doorHeight > 0 ? (cy - doorBox.min.y) / doorHeight : 0;

                  // Relative bounding-box door height percentage split (0.0 = bottom sill, 1.0 = top roof edge):
                  // Upper door window glass (yRatio > 0.58 && yRatio < 0.93): Dark Tinted Automotive Glass
                  // Bottom 58% of door (yRatio <= 0.58) AND top/side window frame border (yRatio >= 0.93): Solid Opaque Body Paint Material
                  if (yRatio > 0.58 && yRatio < 0.93) {
                    glassIndices.push(i0, i1, i2);
                  } else {
                    metalIndices.push(i0, i1, i2);
                  }
                }

                if (metalIndices.length > 0) {
                  const metalGeom = child.geometry.clone();
                  metalGeom.setIndex(new THREE.BufferAttribute(new Uint32Array(metalIndices), 1));
                  metalGeom.clearGroups();
                  const metalMesh = new THREE.Mesh(metalGeom, paintMaterial);
                  metalMesh.name = (child.name || 'door') + '_metal';
                  metalMesh.castShadow = true;
                  metalMesh.receiveShadow = true;
                  metalMesh.userData.partType = 'body';
                  bodyGroup.add(metalMesh);
                  classifiedCounts.body++;
                }

                if (glassIndices.length > 0) {
                  const glassGeom = child.geometry.clone();
                  glassGeom.setIndex(new THREE.BufferAttribute(new Uint32Array(glassIndices), 1));
                  glassGeom.clearGroups();
                  const glassMesh = new THREE.Mesh(glassGeom, glassMaterial);
                  glassMesh.name = (child.name || 'door') + '_window';
                  glassMesh.castShadow = false;
                  glassMesh.receiveShadow = true;
                  glassMesh.userData.partType = 'glass';
                  bodyGroup.add(glassMesh);
                  classifiedCounts.glass++;
                }

                continue;
              }

              // Rule 5: Front Windshield & Rear/Quarter Glass (Dark Tinted Automotive Glass)
              // Note: Side doors are already split into metal body + glass above
              const isDoorNamed = name.includes('door');
              const isNamedGlass = !isDoorNamed && (name.includes('glass') || name.includes('windshield'));
              const isUpperCabin = meshCenter.y > 1.15 && meshCenter.y < 1.75;

              // Front windshield pane
              const isWindshield =
                isUpperCabin &&
                meshCenter.z > 0.15 &&
                meshCenter.z < 0.90 &&
                Math.abs(meshCenter.x) < 0.68 &&
                meshBox.min.y > 1.20 &&
                !name.includes('frame') &&
                !name.includes('front_body');

              // Rear tailgate windscreen glass (exclude lower tailgate door metal)
              const isRearWindscreen =
                meshCenter.y > 1.35 &&
                meshCenter.z < -1.40 &&
                Math.abs(meshCenter.x) < 0.65 &&
                meshSize.y > 0.25 &&
                meshBox.min.y > 1.25 &&
                !isDoorNamed;

              // Thin rear side quarter glass panes
              const isSideQuarterGlass =
                meshCenter.y > 1.15 &&
                meshCenter.y < 1.35 &&
                meshCenter.z < -0.65 &&
                meshCenter.z > -1.05 &&
                Math.abs(meshCenter.x) > 0.75 &&
                meshSize.x < 0.05;

              if (isNamedGlass || isWindshield || isRearWindscreen || isSideQuarterGlass) {
                child.userData.partType = 'glass';
                child.material = glassMaterial;
                bodyGroup.add(child);
                classifiedCounts.glass++;
                continue;
              }

              // Rule 6: Wheel Arch Flares, Front/Rear Bumpers & Side Footsteps (Matte Black #1a1c1e)
              const isWheelWellFlare =
                Math.abs(meshCenter.x) > 0.72 &&
                meshBox.max.y < 1.05 &&
                meshBox.min.y > 0.35;
              const isBumper = Math.abs(meshCenter.z) > 1.72 && meshCenter.y < 0.78;
              const isFootstep = Math.abs(meshCenter.x) > 0.72 && meshCenter.y < 0.42;

              if (isWheelWellFlare || isBumper || isFootstep) {
                child.userData.partType = 'bumper_flares';
                child.material = bumperFlaresMaterial;
                bodyGroup.add(child);
                classifiedCounts.bumper_flares++;
                continue;
              }

              // Rule 7: Main Metal Body (ONLY Hood, Doors, Rear Quarter Panels, Windshield Frame)
              child.userData.partType = 'body';
              child.material = paintMaterial;
              bodyGroup.add(child);
              classifiedCounts.body++;
            }

            normalizedRoot.updateMatrixWorld(true);
            if (!customGlbUrl) {
              cachedNormalizedTharGroup = normalizedRoot.clone(true);
            }
            console.log('[3D Studio] 🎯 Exact 3D Spatial Classification & Vertex Split Complete:', classifiedCounts);

            setModelGroup(normalizedRoot);
            setIsLoading(false);
          } catch (err) {
            console.error('[3D Studio] ❌ Geometry processing error:', err);
            setLoadError(err.message || 'Error processing 3D model');
            setIsLoading(false);
          }
        },
        (xhr) => {
          if (!isMounted) return;
          if (xhr.lengthComputable && xhr.total > 0) {
            setLoadingProgress(Math.min(100, Math.round((xhr.loaded / xhr.total) * 100)));
          } else if (xhr.loaded) {
            const approxTotal = 17734364;
            setLoadingProgress(Math.min(99, Math.round((xhr.loaded / approxTotal) * 100)));
          }
        },
        (err) => {
          if (!isMounted) return;
          console.error('[3D Studio] ❌ Error loading /models/thar.obj:', err);
          setLoadError('Failed to load 3D model. Please verify /models/thar.obj exists.');
          setIsLoading(false);
        }
      );
    } else {
      // GLTF/GLB Loader for custom uploaded models
      const loader = new GLTFLoader();
      loader.load(
        modelUrl,
        (gltf) => {
          if (!isMounted) return;
          const scene = gltf.scene;

          scene.traverse((child) => {
            if (child.isMesh && child.geometry) {
              child.geometry.computeVertexNormals();
              child.castShadow = true;
              child.receiveShadow = true;
            }
          });

          scene.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(scene);
          const center = box.getCenter(new THREE.Vector3());
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z);
          const calculatedScale = maxDim > 0 ? 4.2 / maxDim : 1;

          scene.position.set(-center.x, -box.min.y + 0.01, -center.z);
          scene.scale.set(calculatedScale, calculatedScale, calculatedScale);
          scene.updateMatrixWorld(true);

          scene.traverse((child) => {
            if (child.isMesh) {
              const name = (child.name || '').toLowerCase();
              if (name.includes('tyre') || name.includes('tire') || name.includes('rubber')) {
                child.userData.partType = 'tyre';
                child.material = tyreMaterial;
              } else if (name.includes('rim') || name.includes('wheel') || name.includes('alloy')) {
                child.userData.partType = 'rim';
                child.material = alloyMaterial;
              } else if (name.includes('brake') || name.includes('caliper')) {
                child.userData.partType = 'brake';
                child.material = caliperMaterial;
              } else if (name.includes('headlight') || name.includes('lamp') || name.includes('led')) {
                child.userData.partType = 'headlight';
                child.material = headlightMaterial;
              } else if (name.includes('tail') || name.includes('rear_light') || name.includes('taillight') || name.includes('brakelight')) {
                child.userData.partType = 'taillight';
                child.material = taillightMaterial;
              } else if (name.includes('grille') || name.includes('mesh')) {
                child.userData.partType = 'grille';
                child.material = grilleMaterial;
              } else if (name.includes('glass') || name.includes('window') || name.includes('windshield')) {
                child.userData.partType = 'glass';
                child.material = glassMaterial;
              } else if (name.includes('roof') || name.includes('canopy')) {
                child.userData.partType = 'roof';
                child.material = roofMaterial;
              } else if (name.includes('bumper') || name.includes('flare') || name.includes('cladding')) {
                child.userData.partType = 'bumper_flares';
                child.material = bumperFlaresMaterial;
              } else {
                child.userData.partType = 'body';
                child.material = paintMaterial;
              }
            }
          });

          setModelGroup(scene);
          setIsLoading(false);
        },
        (xhr) => {
          if (xhr.lengthComputable && xhr.total > 0) {
            setLoadingProgress(Math.round((xhr.loaded / xhr.total) * 100));
          }
        },
        (err) => {
          if (!isMounted) return;
          console.error('[3D Studio] ❌ Error loading GLB model:', err);
          setLoadError('Failed to load custom GLB model.');
          setIsLoading(false);
        }
      );
    }

    return () => {
      isMounted = false;
      // Dispose custom GLB geometries & materials on unmount to eliminate memory leaks
      if (customGlbUrl && modelGroup) {
        modelGroup.traverse((child) => {
          if (child.isMesh) {
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
              if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
              else child.material.dispose();
            }
          }
        });
      }
    };
  }, [customGlbUrl, customGlbName]);

  // Real-Time Material Application & Wheel/Tyre Customization Transformation
  useEffect(() => {
    if (!modelGroup) return;

    // Trace & Log exact state props for debugging & guarantee zero mismatches
    console.log(`[3D Studio] 🛞 Alloy Rim update => Color: ${alloyColor}, Finish: ${alloyFinish}`);

    const rawTyre = (config.tyreType || 'offroad').toLowerCase();
    const isOffroad = rawTyre.includes('off');
    const isHighway = rawTyre.includes('high') || rawTyre.includes('street');
    const activeTyreMode = isOffroad ? 'offroad' : isHighway ? 'highway' : 'normal';

    const widthMul = isOffroad ? 1.22 : isHighway ? 1.15 : 1.0;
    const profileMul = isOffroad ? 1.08 : isHighway ? 0.96 : 1.0;
    const suspensionLift = isOffroad ? 0.06 : isHighway ? -0.04 : 0.0;
    const tyreBumpScale = isOffroad ? 0.04 : isHighway ? 0.012 : 0.02;
    const tyreRoughness = isOffroad ? 0.78 : isHighway ? 0.62 : 0.72;

    // 1. Update Tyre Rubber Material (Locked matte black #161719)
    tyreMaterial.color.set('#161719');
    tyreMaterial.roughness = tyreRoughness;
    tyreMaterial.metalness = 0.05;
    tyreMaterial.bumpScale = tyreBumpScale;
    tyreMaterial.bumpMap = getTyreBumpTexture(activeTyreMode);
    tyreMaterial.needsUpdate = true;

    // 2. Update Alloy Rim Material Color & Finish
    let metalness = 0.75;
    let roughness = 0.16;
    let clearcoat = 1.0;
    let clearcoatRoughness = 0.06;
    let envMapIntensity = 1.4;

    if (alloyFinish === 'chrome' || alloyFinish === 'polished') {
      metalness = 0.98;
      roughness = 0.08;
      clearcoat = 1.0;
      clearcoatRoughness = 0.05;
      envMapIntensity = 1.8;
    } else if (alloyFinish === 'matte') {
      metalness = 0.45;
      roughness = 0.68;
      clearcoat = 0.0;
      clearcoatRoughness = 0.50;
      envMapIntensity = 0.8;
    } else if (alloyFinish === 'satin' || alloyFinish === 'machined') {
      metalness = 0.85;
      roughness = 0.32;
      clearcoat = 0.40;
      clearcoatRoughness = 0.25;
      envMapIntensity = 1.2;
    }

    alloyMaterial.color.set(alloyColor);
    alloyMaterial.metalness = metalness;
    alloyMaterial.roughness = roughness;
    alloyMaterial.clearcoat = clearcoat;
    alloyMaterial.clearcoatRoughness = clearcoatRoughness;
    alloyMaterial.envMapIntensity = envMapIntensity;
    alloyMaterial.needsUpdate = true;

    // 3. Update Caliper Material Color
    const caliperColors = {
      stock: '#4A4E53',
      red: '#FF1E27',
      yellow: '#FFD700',
      neon: '#39FF14',
      silver: '#E2E8F0'
    };
    const activeCaliper = config.caliperColor || 'red';
    const hexCaliper = caliperColors[activeCaliper] || (activeCaliper.startsWith('#') ? activeCaliper : '#FF1E27');
    caliperMaterial.color.set(hexCaliper);
    caliperMaterial.needsUpdate = true;

    // 4. Calculate Wheel Inches Scale (0.88x at 15" to 1.12x at 20")
    const rawWheelSize = Number(config.wheelSize || config.wheelSizeInch || config.rimInches || 18);
    const inchScale = 0.88 + ((rawWheelSize - 15) / 5) * 0.24;

    // 5. Floor contact lift & suspension offset
    const effectiveProfileScale = inchScale * profileMul;
    const tyreFloorLift = (effectiveProfileScale - 1.0) * 0.44;

    const bodyGroup = modelGroup.getObjectByName('carBodyGroup');
    const wheelsGroup = modelGroup.getObjectByName('carWheelsGroup');

    if (wheelsGroup) {
      wheelsGroup.position.y = tyreFloorLift;
    }
    if (bodyGroup) {
      const base = tyreFloorLift + suspensionLift;
      bodyGroup.position.y = base;
      bodyGroup.userData.baseY = base;
      bodyGroupRef.current = bodyGroup;
    }

    // 6. Scale Wheel Pivots & Caliper Pivots from hub center without positional drift
    modelGroup.traverse((node) => {
      if (node.userData && node.userData.isWheelPivot) {
        if (node.userData.isSpare) {
          node.scale.set(inchScale * profileMul, inchScale * profileMul, inchScale * widthMul);
        } else {
          node.scale.set(inchScale * widthMul, inchScale * profileMul, inchScale * profileMul);
        }
      } else if (node.userData && node.userData.isBrakePivot) {
        node.scale.set(inchScale, inchScale, inchScale);
      }
    });

    // 7. Toggle Alloy Style Overlay Visibility
    const rawStyle = (config.alloyStyle || config.wheelStyle || config.rimStyle || 'stock').toLowerCase();
    const activeStyle =
      rawStyle.includes('bead') ? 'style_beadlock' :
      (rawStyle.includes('voss') || rawStyle.includes('deep')) ? 'style_deepdish' :
      (rawStyle.includes('turb') || rawStyle.includes('sport')) ? 'style_turbine' :
      'style_stock';

    modelGroup.traverse((node) => {
      if (node.name && node.name.startsWith('style_')) {
        node.visible = (node.name === activeStyle);
      }
    });

    // 8. Apply materials strictly to matching meshes
    modelGroup.traverse((child) => {
      if (!child.isMesh) return;
      const partType = child.userData.partType;
      switch (partType) {
        case 'tyre':
          child.material = tyreMaterial;
          break;
        case 'rim':
          child.material = alloyMaterial;
          break;
        case 'brake':
          child.material = caliperMaterial;
          break;
        case 'headlight':
          child.material = headlightMaterial;
          break;
        case 'taillight':
          child.material = taillightMaterial;
          break;
        case 'grille':
          child.material = grilleMaterial;
          break;
        case 'roof':
          child.material = roofMaterial;
          break;
        case 'glass':
          child.material = glassMaterial;
          break;
        case 'bumper_flares':
          child.material = bumperFlaresMaterial;
          break;
        case 'body':
          child.material = paintMaterial;
          break;
        default:
          break;
      }
    });

    modelGroup.updateMatrixWorld(true);
  }, [
    modelGroup,
    config.wheelSize,
    config.wheelSizeInch,
    config.rimInches,
    config.alloyStyle,
    config.wheelStyle,
    config.rimStyle,
    alloyColor,
    alloyFinish,
    config.caliperColor,
    config.tyreType,
    config.paintColor,
    config.paintFinish,
    paintMaterial,
    tyreMaterial,
    alloyMaterial,
    caliperMaterial,
    roofMaterial,
    glassMaterial,
    bumperFlaresMaterial,
    headlightMaterial,
    taillightMaterial,
    grilleMaterial,
    isBeamOn,
    headlampType,
    isSmokedTaillights
  ]);

  // Exploded View Offset Rigging
  const explodedGroupPosition = useMemo(() => {
    return [0, explodedOffset * 0.15, 0];
  }, [explodedOffset]);

  return (
    <group position={explodedGroupPosition}>
      {/* Loading Progress Indicator Overlay */}
      {isLoading && (
        <Html center position={[0, 1.2, 0]}>
          <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-carbon-900/90 border border-tuner-neon/40 shadow-2xl backdrop-blur-md min-w-[240px]">
            <div className="w-9 h-9 border-3 border-tuner-neon border-t-transparent rounded-full animate-spin mb-3"></div>
            <span className="text-sm font-bold tracking-wider text-white uppercase">
              Loading 3D Thar 4x4...
            </span>
            {loadingProgress > 0 && (
              <div className="w-full mt-3">
                <div className="w-full bg-carbon-800 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-tuner-neon h-full transition-all duration-200"
                    style={{ width: `${loadingProgress}%` }}
                  ></div>
                </div>
                <div className="text-right text-[10px] text-tuner-neon font-mono mt-1 font-bold">
                  {loadingProgress}%
                </div>
              </div>
            )}
          </div>
        </Html>
      )}

      {/* Error Indicator Overlay */}
      {loadError && (
        <Html center position={[0, 1.2, 0]}>
          <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-red-950/90 border border-red-500/50 shadow-2xl backdrop-blur-md text-center max-w-sm">
            <span className="text-sm font-bold text-red-200 mb-1">Failed to Load 3D Model</span>
            <span className="text-xs text-red-300 font-mono">{loadError}</span>
          </div>
        </Html>
      )}

      {/* Real 3D Thar 4x4 Vehicle Assembly (Scaled & Centered) */}
      {modelGroup && <primitive object={modelGroup} />}

      {/* Real Three.js Headlight Spotlights */}
      <HeadlightBeams isBeamOn={isBeamOn} headlampType={headlampType} />

      {/* 360° Ground Effect Underbody Neon Kit */}
      <UnderbodyNeonKit enabled={hasUnderbodyNeon} color={activeNeonColor} />

      {/* 3D Rear Exhaust Tailpipes & Animated Backfire Flames */}
      <ExhaustTailpipes exhaustType={config.exhaust} isRevving={isRevving} />

      {/* Integrated 3D Thar 4x4 Interior Cabin (Dashboard, RHD Steering Wheel, Seats, Ambient LED) */}
      <TharInterior
        upholstery={config.upholstery}
        ambientLighting={config.ambientLighting}
        ambientColor={config.ambientColor}
        explodedOffset={explodedOffset}
      />
    </group>
  );
}

export default CarModel;
