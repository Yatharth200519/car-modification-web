import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';

// Cached procedural tyre textures for high performance
let cachedTyreTextures = null;

function getProceduralTyreTextures() {
  if (cachedTyreTextures) return cachedTyreTextures;

  const width = 1024;
  const height = 1024;

  // 1. Albedo Canvas (Deep matte vulcanized rubber #17181a)
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const ctx = albedoCanvas.getContext('2d');

  ctx.fillStyle = '#17181a';
  ctx.fillRect(0, 0, width, height);

  // Subtle rubber micro-grain
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 5;
    data[i] = Math.max(18, Math.min(28, data[i] + noise));
    data[i + 1] = Math.max(19, Math.min(29, data[i + 1] + noise));
    data[i + 2] = Math.max(21, Math.min(31, data[i + 2] + noise));
  }
  ctx.putImageData(imgData, 0, 0);

  // Deep Circumferential Water Drainage Channels
  ctx.fillStyle = '#0f1012';
  ctx.fillRect(0, 425, width, 20);
  ctx.fillRect(0, 470, width, 24);
  ctx.fillRect(0, 520, width, 24);
  ctx.fillRect(0, 565, width, 20);

  // Dense Chunky Off-Road Tread Siping & Shoulder Blocks
  ctx.fillStyle = '#111214';
  for (let x = 0; x < width; x += 26) {
    ctx.fillRect(x, 395, 5, 32);
    ctx.fillRect(x + 12, 445, 5, 25);
    ctx.fillRect(x + 6, 495, 5, 25);
    ctx.fillRect(x + 16, 545, 5, 25);
    ctx.fillRect(x + 3, 585, 5, 32);
  }

  // Sidewall Concentric Mold Lines
  ctx.strokeStyle = '#222428';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 750);
  ctx.lineTo(width, 750);
  ctx.moveTo(0, 870);
  ctx.lineTo(width, 870);
  ctx.stroke();

  // Sidewall Radial Cooling Vents
  ctx.strokeStyle = '#1e2024';
  ctx.lineWidth = 2;
  for (let x = 0; x < width; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, 830);
    ctx.lineTo(x, 865);
    ctx.stroke();
  }

  // Crisp White Outlined Brand Markings (CEAT CZAR A/T)
  ctx.fillStyle = '#d0d4dc';
  ctx.font = 'bold 24px "Inter", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CEAT CZAR A/T', width * 0.25, 795);
  ctx.fillText('CEAT CZAR A/T', width * 0.75, 795);

  ctx.fillStyle = '#949ba6';
  ctx.font = 'bold 13px "Inter", sans-serif';
  ctx.fillText('255 / 65 R18   110T   ALL-TERRAIN 4x4', width * 0.25, 825);
  ctx.fillText('RADIAL TUBELESS   MAX LOAD 1060 KG', width * 0.75, 825);

  // 2. High-Res Bump Canvas
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#141414';
  bCtx.fillRect(0, 425, width, 20);
  bCtx.fillRect(0, 470, width, 24);
  bCtx.fillRect(0, 520, width, 24);
  bCtx.fillRect(0, 565, width, 20);

  bCtx.fillStyle = '#222222';
  for (let x = 0; x < width; x += 26) {
    bCtx.fillRect(x, 395, 5, 32);
    bCtx.fillRect(x + 12, 445, 5, 25);
    bCtx.fillRect(x + 6, 495, 5, 25);
    bCtx.fillRect(x + 16, 545, 5, 25);
    bCtx.fillRect(x + 3, 585, 5, 32);
  }

  // Embossed Sidewall Lettering
  bCtx.fillStyle = '#e8e8e8';
  bCtx.font = 'bold 24px "Inter", "Arial Black", sans-serif';
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.fillText('CEAT CZAR A/T', width * 0.25, 795);
  bCtx.fillText('CEAT CZAR A/T', width * 0.75, 795);

  const albedoTexture = new THREE.CanvasTexture(albedoCanvas);
  albedoTexture.wrapS = THREE.RepeatWrapping;
  albedoTexture.wrapT = THREE.ClampToEdgeWrapping;

  const bumpTexture = new THREE.CanvasTexture(bumpCanvas);
  bumpTexture.wrapS = THREE.RepeatWrapping;
  bumpTexture.wrapT = THREE.ClampToEdgeWrapping;

  cachedTyreTextures = { albedoTexture, bumpTexture };
  return cachedTyreTextures;
}

export function RealisticWheel({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  wheelStyle = 'stock', // 'stock' (Thar Diamond-Cut) | 'beadlock' | 'vossen' | 'turbine'
  caliperColor = 'red',
  alloyColor = '#D8DEE9',
  alloyFinish = 'gloss',
  explodedOffset = 0,
  isLeft = true,
  isSpare = false
}) {
  const groupRef = useRef();

  const caliperColors = {
    stock: '#2B3037',
    red: '#C21528',
    yellow: '#F59E0B',
    neon: '#10B981',
    silver: '#E2E8F0'
  };

  const alloyMaterial = useMemo(() => {
    let metalness = 0.75;
    let roughness = 0.16;
    let clearcoat = 1.0;
    let clearcoatRoughness = 0.06;
    let envMapIntensity = 1.4;

    const finish = (alloyFinish || 'gloss').toLowerCase();
    if (finish === 'chrome' || finish === 'polished') {
      metalness = 0.98;
      roughness = 0.08;
      clearcoat = 1.0;
      clearcoatRoughness = 0.05;
      envMapIntensity = 1.8;
    } else if (finish === 'matte') {
      metalness = 0.45;
      roughness = 0.68;
      clearcoat = 0.0;
      clearcoatRoughness = 0.50;
      envMapIntensity = 0.8;
    } else if (finish === 'satin' || finish === 'machined') {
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
      side: THREE.DoubleSide
    });
  }, [alloyColor, alloyFinish]);

  const effectiveX = isSpare
    ? position[0]
    : isLeft
    ? position[0] - explodedOffset
    : position[0] + explodedOffset;

  // 1. Chunky Off-Road Tyre Profile (outerRadius: 0.44, rimRadius: 0.25, width: 0.27)
  // Ordered from negative Y to positive Y so outer normals point outward!
  const tyreGeometry = useMemo(() => {
    const rawPoints = [
      new THREE.Vector2(0.250, -0.090), // Outer rim seat bead
      new THREE.Vector2(0.258, -0.110), // Outer bead seat
      new THREE.Vector2(0.285, -0.130), // Outer lower sidewall
      new THREE.Vector2(0.350, -0.135), // Outer bulged sidewall apex (Width = 0.27)
      new THREE.Vector2(0.400, -0.130), // Outer upper sidewall
      new THREE.Vector2(0.425, -0.115), // Outer smooth rounded shoulder curve
      new THREE.Vector2(0.438, -0.080), // Outer beveled shoulder
      new THREE.Vector2(0.440, -0.040), // Contact patch start (Radius = 0.44)
      new THREE.Vector2(0.440, 0.000),  // Contact patch center
      new THREE.Vector2(0.440, 0.040),  // Contact patch end
      new THREE.Vector2(0.438, 0.080),  // Inner beveled shoulder
      new THREE.Vector2(0.425, 0.115),  // Inner smooth rounded shoulder curve
      new THREE.Vector2(0.400, 0.130),  // Inner upper sidewall
      new THREE.Vector2(0.350, 0.135),  // Inner bulged sidewall apex
      new THREE.Vector2(0.285, 0.130),  // Inner lower sidewall
      new THREE.Vector2(0.258, 0.110),  // Inner bead seat
      new THREE.Vector2(0.250, 0.090)   // Inner rim seat bead
    ];

    const geom = new THREE.LatheGeometry(rawPoints, 64);
    geom.computeVertexNormals();
    return geom;
  }, []);

  // 2. Deep Matte Vulcanized Rubber Material
  const tyreMaterial = useMemo(() => {
    const { albedoTexture, bumpTexture } = getProceduralTyreTextures();
    return new THREE.MeshStandardMaterial({
      color: '#17181a',
      map: albedoTexture,
      bumpMap: bumpTexture,
      bumpScale: 0.038,
      roughness: 0.75,
      metalness: 0.04,
      side: THREE.DoubleSide
    });
  }, []);

  // Outer rim face position: sits recessed inside the tyre
  const faceX = isLeft ? -0.075 : 0.075;
  const sign = isLeft ? -1 : 1;

  // Brake disc position: moved deep inward along axle so it NEVER clips through spokes!
  const brakeX = isLeft ? 0.06 : -0.06;

  return (
    <group
      ref={groupRef}
      position={[effectiveX, position[1], position[2]]}
      rotation={rotation}
      scale={scale}
    >
      {/* =========================================================================
          1. CHUNKY 4x4 TYRE (R=0.44, W=0.27, Matte Vulcanized Rubber)
         ========================================================================= */}
      <mesh
        geometry={tyreGeometry}
        material={tyreMaterial}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
        receiveShadow
      />

      {/* Dark Gunmetal Inner Barrel (#23262b) */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0]}>
        <cylinderGeometry args={[0.248, 0.248, 0.17, 48, 1, true]} />
        <meshStandardMaterial
          color="#23262b"
          roughness={0.35}
          metalness={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* =========================================================================
          2. MAHINDRA THAR 5-SPOKE DIAMOND-CUT ALLOY RIM
         ========================================================================= */}
      <group position={[faceX, 0, 0]}>
        {/* Stepped Machined Outer Lip */}
        <mesh rotation={[0, 0, Math.PI / 2]} material={alloyMaterial}>
          <cylinderGeometry args={[0.248, 0.248, 0.016, 48, 1, true]} />
        </mesh>

        {/* Central Dark Hub Boss */}
        <mesh rotation={[0, 0, Math.PI / 2]} position={[sign * 0.005, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.024, 32]} />
          <meshStandardMaterial
            color="#1d2025"
            roughness={0.3}
            metalness={0.8}
          />
        </mesh>

        {/* Center Chrome Thar Hub Cap */}
        <mesh rotation={[0, 0, Math.PI / 2]} position={[sign * 0.017, 0, 0]}>
          <cylinderGeometry args={[0.034, 0.034, 0.006, 24]} />
          <meshPhysicalMaterial
            color="#FFFFFF"
            roughness={0.1}
            metalness={0.98}
            clearcoat={0.9}
          />
        </mesh>

        {/* 5 Recessed Chrome Lug Nuts */}
        {[0, 1, 2, 3, 4].map(i => {
          const a = (i * 2 * Math.PI) / 5;
          return (
            <mesh
              key={i}
              position={[sign * 0.015, Math.sin(a) * 0.05, Math.cos(a) * 0.05]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.007, 0.007, 0.012, 6]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.12} metalness={0.98} />
            </mesh>
          );
        })}

        {/* Rubber Valve Stem */}
        <mesh
          position={[sign * 0.006, 0.19, 0.04]}
          rotation={[0, 0, isLeft ? -0.3 : 0.3]}
        >
          <cylinderGeometry args={[0.004, 0.004, 0.022, 8]} />
          <meshStandardMaterial color="#0b0d10" roughness={0.7} />
        </mesh>

        {/* --- STYLE 1: ICONIC THAR 5-SPOKE DIAMOND-CUT STAR RIMS --- */}
        {(wheelStyle === 'stock' || wheelStyle === 'oem-star' || wheelStyle === 'oem') && (
          <group>
            {[0, 1, 2, 3, 4].map(i => {
              const a = (i * 2 * Math.PI) / 5;
              return (
                <group key={i} rotation={[a, 0, 0]}>
                  {/* Left Spoke */}
                  <mesh position={[0, 0.145, 0.022]} rotation={[0, 0, 0.04]} material={alloyMaterial}>
                    <boxGeometry args={[0.016, 0.17, 0.016]} />
                  </mesh>
                  {/* Right Spoke */}
                  <mesh position={[0, 0.145, -0.022]} rotation={[0, 0, -0.04]} material={alloyMaterial}>
                    <boxGeometry args={[0.016, 0.17, 0.016]} />
                  </mesh>
                  {/* Recessed Dark Gunmetal Webbing (#23262b) */}
                  <mesh position={[-sign * 0.006, 0.142, 0]}>
                    <boxGeometry args={[0.012, 0.16, 0.034]} />
                    <meshStandardMaterial color="#23262b" roughness={0.35} metalness={0.85} />
                  </mesh>
                </group>
              );
            })}
          </group>
        )}

        {/* --- STYLE 2: HEAVY-DUTY OFF-ROAD BEADLOCK --- */}
        {wheelStyle === 'beadlock' && (
          <group>
            <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0]} material={alloyMaterial}>
              <ringGeometry args={[0.21, 0.246, 36]} />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map(i => {
              const a = (i * 2 * Math.PI) / 6;
              return (
                <mesh key={i} position={[0, Math.sin(a) * 0.14, Math.cos(a) * 0.14]} rotation={[a, 0, 0]} material={alloyMaterial}>
                  <boxGeometry args={[0.026, 0.046, 0.14]} />
                </mesh>
              );
            })}
          </group>
        )}

        {/* --- STYLE 3: DIRECTIONAL MULTI-SPOKE --- */}
        {(wheelStyle === 'vossen' || wheelStyle === 'turbine' || wheelStyle === 'deepdish') && (
          <group>
            {[...Array(10)].map((_, i) => {
              const a = (i * 2 * Math.PI) / 10;
              return (
                <mesh key={i} position={[0, Math.sin(a) * 0.14, Math.cos(a) * 0.14]} rotation={[a + 0.3, 0, 0]} material={alloyMaterial}>
                  <boxGeometry args={[0.015, 0.022, 0.18]} />
                </mesh>
              );
            })}
          </group>
        )}
      </group>

      {/* =========================================================================
          3. NON-CLIPPING BRAKE DISC & CALIPER (MOVED DEEP INWARD AT x = brakeX)
         ========================================================================= */}
      {!isSpare && (
        <group position={[brakeX, 0, 0]}>
          {/* Ventilated Steel Brake Rotor (Radius: 0.62 * 0.25 = 0.155) */}
          <group>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <ringGeometry args={[0.08, 0.155, 32]} />
              <meshStandardMaterial
                color="#88929e"
                roughness={0.25}
                metalness={0.92}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Center Mounting Hat */}
            <mesh rotation={[0, 0, Math.PI / 2]} position={[isLeft ? -0.005 : 0.005, 0, 0]}>
              <cylinderGeometry args={[0.075, 0.075, 0.016, 24]} />
              <meshStandardMaterial color="#282e38" roughness={0.5} metalness={0.75} />
            </mesh>
          </group>

          {/* Stationary Monobloc Performance Brake Caliper */}
          <group
            position={[0, 0.115, 0.025]}
            rotation={[0, 0, isLeft ? -0.2 : 0.2]}
          >
            <mesh castShadow>
              <boxGeometry args={[0.045, 0.07, 0.13]} />
              <meshPhysicalMaterial
                color={caliperColors[caliperColor] || caliperColors.red}
                roughness={0.2}
                metalness={0.8}
                clearcoat={0.8}
                clearcoatRoughness={0.06}
              />
            </mesh>
            {/* Hydraulic Piston Arches */}
            <mesh position={[0, -0.01, 0.025]}>
              <cylinderGeometry args={[0.014, 0.014, 0.048, 14]} rotation={[0, 0, Math.PI / 2]} />
              <meshStandardMaterial color={caliperColors[caliperColor] || caliperColors.red} roughness={0.25} metalness={0.8} />
            </mesh>
            <mesh position={[0, -0.01, -0.025]}>
              <cylinderGeometry args={[0.014, 0.014, 0.048, 14]} rotation={[0, 0, Math.PI / 2]} />
              <meshStandardMaterial color={caliperColors[caliperColor] || caliperColors.red} roughness={0.25} metalness={0.8} />
            </mesh>
          </group>
        </group>
      )}

      {/* =========================================================================
          4. GROUND CONTACT OCCLUSION (Tyre touches ground at y = -0.44)
         ========================================================================= */}
      {!isSpare && (
        <mesh position={[0, -0.439, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.34, 0.22]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.5} />
        </mesh>
      )}
    </group>
  );
}

export default RealisticWheel;
