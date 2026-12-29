import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RealisticWheel } from './RealisticWheel.jsx';
import { InteriorCabin } from './InteriorCabin.jsx';

export function ProceduralVehicle({
  carId = 'thar-4x4',
  config = {},
  headlightsOn = true,
  explodedOffset = 0,
  focusTarget = 'none',
  isIgniting = false
}) {
  const {
    paintColor = '#B01018', // Default Rage Red
    paintFinish = 'metallic',
    dualToneRoof = true,
    roofColor = '#18191B', // Solid Matte-Black Hard-top
    wheelStyle = 'stock', // 5-Spoke Diamond-Cut Alloys
    wheelSizeInch = 18,
    caliperColor = 'red',
    suspension = 'stock',
    windowTintVlt = 70,
    headlights = 'bi-led',
    headlightColor = 'white',
    smokedTaillights = false,
    underbodyNeon = false,
    neonColor = '#00F0FF',
    upholstery = 'tanNappa',
    ambientLighting = true,
    ambientColor = '#FFB800',
    bullbar = false,
    spoiler = false,
    roofRack = false
  } = config;

  // Suspension stance adjustment
  const suspensionOffsets = {
    stock: 0,
    'lowering-springs': -0.06,
    'track-coilovers': -0.1,
    'offroad-lift': +0.12,
    'air-suspension': -0.04
  };
  const bodyYOffset = suspensionOffsets[suspension] || 0;
  const wheelScale = 0.94 + (wheelSizeInch - 15) * 0.035;

  // 1. High-Specular Rage Red Automotive Clearcoat Paint Material
  const paintMaterial = useMemo(() => {
    let metalness = 0.6;
    let roughness = 0.18;
    let clearcoat = 1.0;
    let clearcoatRoughness = 0.05;

    if (paintFinish === 'matte') {
      metalness = 0.1;
      roughness = 0.55;
      clearcoat = 0.0;
      clearcoatRoughness = 0.45;
    } else if (paintFinish === 'satin') {
      metalness = 0.5;
      roughness = 0.28;
      clearcoat = 0.4;
      clearcoatRoughness = 0.2;
    }

    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(paintColor),
      metalness,
      roughness,
      clearcoat,
      clearcoatRoughness,
      reflectivity: 0.95,
      envMapIntensity: 1.5
    });
  }, [paintColor, paintFinish]);

  // 2. Solid Matte-Black Rear Hard-Top Canopy Material (#18191b, roughness: 0.8)
  const hardtopMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#18191B',
      roughness: 0.80,
      metalness: 0.05
    });
  }, []);

  // 3. Matte-Black ABS Cladding (Bumper, wheel arches, mirrors)
  const claddingMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#18191B',
      roughness: 0.80,
      metalness: 0.05
    });
  }, []);

  // 4. Brushed Silver Central Skid Insert Material (#d4d8de)
  const silverSkidMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: '#D4D8DE',
      roughness: 0.25,
      metalness: 0.88,
      clearcoat: 0.5
    });
  }, []);

  // 5. Dark Tinted Flush Glass for Hard-Top Side Windows (opacity: 0.82)
  const darkTintGlassMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#080B0F'),
      metalness: 0.1,
      roughness: 0.05,
      transmission: 0.35,
      ior: 1.52,
      reflectivity: 0.95,
      transparent: true,
      opacity: 0.82,
      depthWrite: false
    });
  }, []);

  // 6. Transparent Dark Front Windshield Glass
  const windshieldGlassMaterial = useMemo(() => {
    const isPrivacyShutter = focusTarget === 'password';
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(isPrivacyShutter ? '#040608' : '#0B1118'),
      metalness: 0.1,
      roughness: 0.04,
      transmission: isPrivacyShutter ? 0.05 : 0.70,
      ior: 1.52,
      reflectivity: 0.95,
      transparent: true,
      opacity: isPrivacyShutter ? 0.90 : 0.45,
      depthWrite: false
    });
  }, [focusTarget]);

  // Headlight Light Intensity & Color
  const headlightBeamColor = useMemo(() => {
    if (focusTarget === 'email') return '#FFB800'; // Amber DRLs
    if (headlightColor === 'amber') return '#FFB800';
    if (headlightColor === 'warm') return '#FFF2D6';
    if (headlightColor === 'blue') return '#7DD3FC';
    return '#E0F2FE';
  }, [focusTarget, headlightColor]);

  const lightPower = isIgniting ? 5.5 : headlightsOn || focusTarget === 'email' ? 3.0 : 0.0;

  // Slim, Angular Trapezoidal Matte-Black Wheel Arch Flare with Subtle Lip
  const slimArchGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    // Trapezoidal arch profile in side view
    const halfWidth = 0.52;
    const topWidth = 0.44;
    const archHeight = 0.22;
    const rIn = 0.44;

    shape.moveTo(-halfWidth, 0);
    shape.lineTo(-topWidth, archHeight);
    shape.lineTo(topWidth, archHeight);
    shape.lineTo(halfWidth, 0);
    shape.lineTo(halfWidth - 0.03, 0);

    // Inner cutout arc leaving proper wheel-well gap above tyre (R=0.44)
    const segs = 24;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI;
      const x = -Math.cos(a) * (rIn + 0.04);
      const y = Math.sin(a) * (archHeight - 0.03);
      shape.lineTo(x, y);
    }
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.10, // Slim profile flaring outward
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 4
    });
  }, []);

  return (
    <group position={[0, bodyYOffset, 0]}>
      {/* =========================================================================
          1. MAHINDRA THAR 4x4 (EXACT OEM DESIGN & PROPORTIONS)
         ========================================================================= */}
      {carId === 'thar-4x4' && (
        <group>
          {/* --- Heavy Steel Box Ladder Chassis (chassisHeight = 0.55) --- */}
          <group position={[0, 0.48, 0]}>
            <mesh position={[-0.45, 0, 0]} castShadow>
              <boxGeometry args={[0.1, 0.14, 3.4]} />
              <meshStandardMaterial color="#0F1114" roughness={0.7} metalness={0.8} />
            </mesh>
            <mesh position={[0.45, 0, 0]} castShadow>
              <boxGeometry args={[0.1, 0.14, 3.4]} />
              <meshStandardMaterial color="#0F1114" roughness={0.7} metalness={0.8} />
            </mesh>
            {/* Front & Rear Live Solid Axles connecting to wheel hubs at y = 0.44 */}
            <mesh position={[0, -0.04, 1.25]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.038, 0.038, 1.48, 16]} />
              <meshStandardMaterial color="#1A1C20" roughness={0.6} metalness={0.7} />
            </mesh>
            <mesh position={[0, -0.04, -1.25]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.038, 0.038, 1.48, 16]} />
              <meshStandardMaterial color="#1A1C20" roughness={0.6} metalness={0.7} />
            </mesh>
          </group>

          {/* --- Lower Tub / Main Body (Sits directly on chassis: y = 0.55 to 1.15) --- */}
          <group position={[0, 0.85, 0]}>
            {/* Body-Colored Red Main Body Shell (Rage Red) */}
            <mesh material={paintMaterial} castShadow receiveShadow>
              <boxGeometry args={[1.74, 0.60, 3.50]} />
            </mesh>

            {/* Black External Door Hinges (2 per door - Thar Hallmark) */}
            {[-0.88, 0.88].map((x, sideIdx) => (
              <group key={sideIdx}>
                <mesh position={[x, 0.14, 0.40]}>
                  <boxGeometry args={[0.03, 0.065, 0.035]} />
                  <meshStandardMaterial color="#0A0B0E" metalness={0.9} roughness={0.2} />
                </mesh>
                <mesh position={[x, -0.14, 0.40]}>
                  <boxGeometry args={[0.03, 0.065, 0.035]} />
                  <meshStandardMaterial color="#0A0B0E" metalness={0.9} roughness={0.2} />
                </mesh>
                {/* Recessed Door Handle */}
                <mesh position={[x, 0.08, -0.28]}>
                  <boxGeometry args={[0.03, 0.035, 0.15]} />
                  <meshStandardMaterial color="#0A0B0E" roughness={0.5} />
                </mesh>
                {/* Silver "THAR" Badge behind Front Fender */}
                <mesh position={[x, 0.15, 0.76]} rotation={[0, x > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
                  <planeGeometry args={[0.16, 0.04]} />
                  <meshStandardMaterial color="#D4D8DE" metalness={0.95} roughness={0.12} />
                </mesh>
                {/* Silver "4x4" Badge on Rear Quarter Panel */}
                <mesh position={[x, 0.15, -1.35]} rotation={[0, x > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
                  <planeGeometry args={[0.12, 0.05]} />
                  <meshStandardMaterial color="#D4D8DE" metalness={0.95} roughness={0.12} />
                </mesh>
              </group>
            ))}

            {/* Matte-Black Side Footstep Running Boards */}
            {[-0.94, 0.94].map((x, idx) => (
              <group key={idx} position={[x, -0.26, 0]}>
                <mesh castShadow material={claddingMaterial}>
                  <boxGeometry args={[0.13, 0.04, 2.05]} />
                </mesh>
                {/* Anti-Slip Tread Plate */}
                <mesh position={[0, 0.024, 0]}>
                  <boxGeometry args={[0.10, 0.008, 1.85]} />
                  <meshStandardMaterial color="#2A2D33" roughness={0.6} metalness={0.7} />
                </mesh>
              </group>
            ))}
          </group>

          {/* --- Tapered Hood with Central Power Bulge & Corner Latches --- */}
          <group position={[0, 1.19 + explodedOffset * 0.5, 0.975 + explodedOffset * 0.3]}>
            {/* Tapered Hood Body (width 1.52 at cowl tapering to 1.44 at front) */}
            <mesh material={paintMaterial} castShadow>
              <boxGeometry args={[1.50, 0.08, 1.55]} />
            </mesh>
            {/* Raised Central Power Bulge */}
            <mesh position={[0, 0.06, 0.02]} material={paintMaterial}>
              <boxGeometry args={[0.68, 0.04, 1.35]} />
            </mesh>
            {/* Two Black Rubber Hood Latches on Front Left and Right Corners */}
            {[-0.68, 0.68].map((x, idx) => (
              <group key={idx} position={[x, 0.02, 0.50]}>
                <mesh>
                  <boxGeometry args={[0.035, 0.06, 0.04]} />
                  <meshStandardMaterial color="#0A0B0E" roughness={0.5} metalness={0.7} />
                </mesh>
                <mesh position={[0, 0.03, 0]}>
                  <cylinderGeometry args={[0.008, 0.008, 0.025, 8]} rotation={[0, 0, Math.PI / 2]} />
                  <meshStandardMaterial color="#D4D8DE" metalness={0.9} roughness={0.15} />
                </mesh>
              </group>
            ))}
          </group>

          {/* --- Body-Colored Red Windshield Frame & Rubber Gasket --- */}
          <group position={[0, 1.33, 0.05]} rotation={[-0.38, 0, 0]}>
            {/* Primary Body-Colored (Rage Red) Windshield Frame */}
            <mesh material={paintMaterial} castShadow>
              <boxGeometry args={[1.56, 0.50, 0.05]} />
            </mesh>
            {/* Black Rubber Windshield Gasket */}
            <mesh position={[0, 0, 0.005]}>
              <boxGeometry args={[1.46, 0.42, 0.03]} />
              <meshStandardMaterial color="#0A0B0E" roughness={0.8} />
            </mesh>
            {/* Transparent Dark Windshield Glass */}
            <mesh position={[0, 0, 0.015]} material={windshieldGlassMaterial}>
              <boxGeometry args={[1.40, 0.38, 0.01]} />
            </mesh>
            {/* Dual Black Wipers */}
            {[-0.30, 0.30].map((wx, wIdx) => (
              <group key={wIdx} position={[wx, -0.16, 0.03]} rotation={[0, 0, 0.35]}>
                <mesh>
                  <boxGeometry args={[0.012, 0.36, 0.01]} />
                  <meshStandardMaterial color="#0A0B0E" />
                </mesh>
              </group>
            ))}
          </group>

          {/* --- Body-Colored Red Central B-Pillar Frame --- */}
          {[-0.82, 0.82].map((bx, bIdx) => (
            <mesh key={bIdx} position={[bx, 1.32, -0.25]} material={paintMaterial} castShadow>
              <boxGeometry args={[0.06, 0.34, 0.10]} />
            </mesh>
          ))}

          {/* --- Solid Textured Matte-Black Rear Hard-Top Canopy (#18191b, roughness: 0.8) --- */}
          <group position={[0, 1.34 + explodedOffset * 0.7, -0.82]}>
            {/* Solid Matte-Black Hard-Top Roof Slab */}
            <mesh position={[0, 0.17, 0]} material={hardtopMaterial} castShadow>
              <boxGeometry args={[1.66, 0.06, 1.50]} />
            </mesh>
            {/* Solid Rear Hard-Top Cabin Shell & Pillars */}
            <mesh position={[0, 0, -0.73]} material={hardtopMaterial} castShadow>
              <boxGeometry args={[1.66, 0.32, 0.05]} />
            </mesh>
            <mesh position={[-0.81, 0, -0.05]} material={hardtopMaterial}>
              <boxGeometry args={[0.05, 0.32, 0.08]} />
            </mesh>
            <mesh position={[0.81, 0, -0.05]} material={hardtopMaterial}>
              <boxGeometry args={[0.05, 0.32, 0.08]} />
            </mesh>

            {/* Dark Tinted Flush Side Windows (opacity: 0.82) */}
            <mesh position={[-0.815, 0, -0.36]} rotation={[0, Math.PI / 2, 0]} material={darkTintGlassMaterial}>
              <boxGeometry args={[0.85, 0.28, 0.02]} />
            </mesh>
            <mesh position={[0.815, 0, -0.36]} rotation={[0, Math.PI / 2, 0]} material={darkTintGlassMaterial}>
              <boxGeometry args={[0.85, 0.28, 0.02]} />
            </mesh>
            {/* Dark Tinted Flush Rear Tailgate Window */}
            <mesh position={[0, 0.02, -0.74]} material={darkTintGlassMaterial}>
              <boxGeometry args={[1.34, 0.26, 0.02]} />
            </mesh>
            {/* High-Mounted Stop Lamp (HMSL) */}
            <mesh position={[0, 0.17, -0.74]}>
              <boxGeometry args={[0.24, 0.025, 0.02]} />
              <meshStandardMaterial color="#FF1E27" emissive="#FF1E27" emissiveIntensity={2.5} />
            </mesh>
          </group>

          {/* Black ORVM Side Mirrors on Dual Arms */}
          {[-0.92, 0.92].map((mx, mIdx) => (
            <group key={mIdx} position={[mx, 1.18, 0.22]}>
              {/* Dual Mounting Arms */}
              <mesh position={[mx > 0 ? -0.05 : 0.05, 0.02, 0]} rotation={[0, 0, mx > 0 ? -0.35 : 0.35]}>
                <cylinderGeometry args={[0.008, 0.008, 0.10, 8]} />
                <meshStandardMaterial color="#0E1013" metalness={0.8} roughness={0.3} />
              </mesh>
              <mesh position={[mx > 0 ? -0.05 : 0.05, -0.05, 0]} rotation={[0, 0, mx > 0 ? -0.35 : 0.35]}>
                <cylinderGeometry args={[0.008, 0.008, 0.10, 8]} />
                <meshStandardMaterial color="#0E1013" metalness={0.8} roughness={0.3} />
              </mesh>
              {/* Mirror Housing */}
              <mesh castShadow material={claddingMaterial}>
                <boxGeometry args={[0.07, 0.18, 0.12]} />
              </mesh>
              {/* Reflective Mirror Glass */}
              <mesh position={[mx > 0 ? -0.036 : 0.036, 0, -0.02]}>
                <planeGeometry args={[0.05, 0.14]} />
                <meshStandardMaterial color="#E2E8F0" metalness={0.98} roughness={0.05} />
              </mesh>
            </group>
          ))}

          {/* --- Slim Textured Matte-Black Wheel Arches (#18191b) with Proper Gap --- */}
          <group>
            {/* Front Left Arch */}
            <group position={[-0.88 - explodedOffset * 0.2, 0.44, 1.25]}>
              <mesh
                geometry={slimArchGeometry}
                material={claddingMaterial}
                rotation={[0, -Math.PI / 2, 0]}
                castShadow
              />
              {/* Front Fender DRL & Amber Indicator Pod */}
              <group position={[-0.11, 0.28, 0.36]}>
                <mesh position={[0, 0.01, 0]}>
                  <boxGeometry args={[0.02, 0.02, 0.12]} />
                  <meshStandardMaterial
                    color="#FFFFFF"
                    emissive="#FFFFFF"
                    emissiveIntensity={lightPower > 0 ? 2.5 : 0.8}
                  />
                </mesh>
                <mesh position={[0, -0.01, 0]}>
                  <boxGeometry args={[0.02, 0.02, 0.12]} />
                  <meshStandardMaterial
                    color="#FF9900"
                    emissive="#FF9900"
                    emissiveIntensity={focusTarget === 'email' ? 3.5 : lightPower > 0 ? 1.5 : 0.2}
                  />
                </mesh>
              </group>
            </group>

            {/* Front Right Arch */}
            <group position={[0.88 + explodedOffset * 0.2, 0.44, 1.25]}>
              <mesh
                geometry={slimArchGeometry}
                material={claddingMaterial}
                rotation={[0, Math.PI / 2, 0]}
                castShadow
              />
              <group position={[0.11, 0.28, 0.36]}>
                <mesh position={[0, 0.01, 0]}>
                  <boxGeometry args={[0.02, 0.02, 0.12]} />
                  <meshStandardMaterial
                    color="#FFFFFF"
                    emissive="#FFFFFF"
                    emissiveIntensity={lightPower > 0 ? 2.5 : 0.8}
                  />
                </mesh>
                <mesh position={[0, -0.01, 0]}>
                  <boxGeometry args={[0.02, 0.02, 0.12]} />
                  <meshStandardMaterial
                    color="#FF9900"
                    emissive="#FF9900"
                    emissiveIntensity={focusTarget === 'email' ? 3.5 : lightPower > 0 ? 1.5 : 0.2}
                  />
                </mesh>
              </group>
            </group>

            {/* Rear Left Arch */}
            <mesh
              position={[-0.88 - explodedOffset * 0.2, 0.44, -1.25]}
              geometry={slimArchGeometry}
              material={claddingMaterial}
              rotation={[0, -Math.PI / 2, 0]}
              castShadow
            />

            {/* Rear Right Arch */}
            <mesh
              position={[0.88 + explodedOffset * 0.2, 0.44, -1.25]}
              geometry={slimArchGeometry}
              material={claddingMaterial}
              rotation={[0, Math.PI / 2, 0]}
              castShadow
            />
          </group>

          {/* --- Body-Colored Rage Red Grille Surround + 6 Vertical Slots --- */}
          <group position={[0, 0.90, 1.76]}>
            {/* Rage Red Painted Grille Shroud Frame */}
            <mesh castShadow material={paintMaterial}>
              <boxGeometry args={[1.48, 0.46, 0.05]} />
            </mesh>
            {/* Recessed Dark Honeycomb Mesh Backing */}
            <mesh position={[0, 0, -0.015]}>
              <planeGeometry args={[0.92, 0.34]} />
              <meshStandardMaterial color="#050608" roughness={0.9} />
            </mesh>
            {/* 6 Vertical Dark Grille Slots (#0d0e12) */}
            {[-0.38, -0.23, -0.08, 0.08, 0.23, 0.38].map((x, idx) => (
              <mesh key={idx} position={[x, 0, 0.02]} castShadow>
                <boxGeometry args={[0.045, 0.32, 0.03]} />
                <meshStandardMaterial color="#0D0E12" roughness={0.4} metalness={0.6} />
              </mesh>
            ))}
            {/* Small Red & Chrome "THAR" Grille Badge */}
            <group position={[0, 0.18, 0.028]}>
              <mesh>
                <boxGeometry args={[0.16, 0.025, 0.01]} />
                <meshStandardMaterial color="#880010" />
              </mesh>
              <mesh position={[0, 0, 0.005]}>
                <planeGeometry args={[0.12, 0.018]} />
                <meshStandardMaterial color="#D4D8DE" metalness={0.98} roughness={0.1} />
              </mesh>
            </group>

            {/* Recessed Round LED Halo Headlights (emissiveIntensity: 1.4) */}
            {[-0.58, 0.58].map((hx, hIdx) => (
              <group key={hIdx} position={[hx, 0.02, 0.02]}>
                <mesh position={[0, 0, -0.02]}>
                  <cylinderGeometry args={[0.13, 0.08, 0.03, 32]} rotation={[Math.PI / 2, 0, 0]} />
                  <meshStandardMaterial color="#F8FAFC" metalness={0.96} roughness={0.08} />
                </mesh>
                {/* Glowing Crisp Halo Ring DRL (emissiveIntensity: 1.4) */}
                <mesh>
                  <ringGeometry args={[0.115, 0.135, 36]} />
                  <meshStandardMaterial
                    color={headlightBeamColor}
                    emissive={headlightBeamColor}
                    emissiveIntensity={lightPower > 0 ? 1.4 : 0.3}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                <mesh position={[0, 0, 0.01]}>
                  <sphereGeometry args={[0.065, 24, 24]} />
                  <meshStandardMaterial
                    color={headlightBeamColor}
                    emissive={headlightBeamColor}
                    emissiveIntensity={lightPower > 0 ? 1.6 : 0.4}
                    roughness={0.05}
                  />
                </mesh>
                <mesh position={[0, 0, 0.02]}>
                  <circleGeometry args={[0.138, 32]} />
                  <meshPhysicalMaterial
                    color="#E0F2FE"
                    transmission={0.95}
                    roughness={0.05}
                    transparent
                    opacity={0.25}
                  />
                </mesh>
                {lightPower > 0 && (
                  <spotLight
                    position={[0, 0, 0.2]}
                    target-position={[hx * 0.4, 0, 10]}
                    color={headlightBeamColor}
                    intensity={lightPower * 3.5}
                    angle={0.55}
                    penumbra={0.6}
                    distance={16}
                    castShadow
                  />
                )}
              </group>
            ))}
          </group>

          {/* --- Two-Tone Front Bumper with Brushed Silver Skid Insert & Fog Lamps --- */}
          <group position={[0, 0.54, 1.84]}>
            {/* Sculpted Matte-Black Bumper Shell */}
            <mesh castShadow material={claddingMaterial}>
              <boxGeometry args={[1.82, 0.22, 0.18]} />
            </mesh>
            {/* Center "THAR" Embossed License Plate */}
            <group position={[0, 0.02, 0.10]}>
              <mesh>
                <boxGeometry args={[0.28, 0.09, 0.02]} />
                <meshStandardMaterial color="#0A0B0E" />
              </mesh>
              <mesh position={[0, 0, 0.012]}>
                <planeGeometry args={[0.22, 0.06]} />
                <meshStandardMaterial color="#E2E8F0" roughness={0.2} metalness={0.8} />
              </mesh>
            </group>
            {/* Twin Round Projector Fog Lamps */}
            {[-0.64, 0.64].map((fx, fIdx) => (
              <group key={fIdx} position={[fx, -0.01, 0.095]}>
                <mesh>
                  <circleGeometry args={[0.045, 20]} />
                  <meshStandardMaterial
                    color="#FFFFFF"
                    emissive="#FFFFFF"
                    emissiveIntensity={lightPower > 0 ? 1.8 : 0.4}
                  />
                </mesh>
              </group>
            ))}
            {/* Brushed Silver Central Skid Insert (#d4d8de) */}
            <group position={[0, -0.12, 0.02]} rotation={[0.22, 0, 0]}>
              <mesh material={silverSkidMaterial}>
                <boxGeometry args={[0.82, 0.16, 0.04]} />
              </mesh>
              {/* Vertical Stamped Cooling Vents */}
              {[-0.28, -0.14, 0, 0.14, 0.28].map((rx, rIdx) => (
                <mesh key={rIdx} position={[rx, 0, 0.022]}>
                  <boxGeometry args={[0.028, 0.09, 0.01]} />
                  <meshStandardMaterial color="#1E232B" roughness={0.4} />
                </mesh>
              ))}
            </group>
          </group>

          {/* --- Rear Tailgate & Full-Size 5th Spare Wheel --- */}
          <group position={[0, 0.88, -1.76]}>
            <mesh position={[0.45, 0, 0.02]}>
              <boxGeometry args={[0.14, 0.04, 0.03]} />
              <meshStandardMaterial color="#0A0B0E" />
            </mesh>
            <mesh position={[0.05, 0, -0.06]}>
              <boxGeometry args={[0.26, 0.26, 0.12]} />
              <meshStandardMaterial color="#0E1013" metalness={0.9} roughness={0.3} />
            </mesh>
            <group position={[0.05, 0.06, -0.20]}>
              <RealisticWheel
                position={[0, 0, 0]}
                rotation={[0, Math.PI / 2, 0]}
                scale={wheelScale * 0.94}
                wheelStyle={wheelStyle}
                caliperColor="stock"
                alloyColor={config.alloyColor || config.rimColor || '#D8DEE9'}
                alloyFinish={config.alloyFinish || config.rimFinish || 'gloss'}
                explodedOffset={explodedOffset * 0.3}
                isLeft={false}
                isSpare={true}
              />
            </group>
          </group>

          {/* --- Vertical Stacked LED Taillights --- */}
          {[-0.78, 0.78].map((x, idx) => (
            <group key={idx} position={[x, 0.88, -1.76]}>
              <mesh>
                <boxGeometry args={[0.15, 0.38, 0.06]} />
                <meshStandardMaterial
                  color={smokedTaillights ? '#180005' : '#880010'}
                  roughness={0.3}
                />
              </mesh>
              <mesh position={[0, 0, 0.015]}>
                <boxGeometry args={[0.11, 0.32, 0.04]} />
                <meshStandardMaterial
                  color="#FF1E27"
                  emissive="#FF1E27"
                  emissiveIntensity={smokedTaillights ? 1.4 : 3.0}
                  roughness={0.1}
                />
              </mesh>
            </group>
          ))}

          {/* Optional Off-Road Bullbar */}
          {bullbar && (
            <group position={[0, 0.65, 1.95]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.032, 0.032, 1.45, 16]} rotation={[0, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#111317" metalness={0.8} roughness={0.3} />
              </mesh>
            </group>
          )}

          {/* Optional Roof Expedition Rack */}
          {roofRack && (
            <group position={[0, 1.56 + explodedOffset * 0.7, -0.80]}>
              <mesh castShadow>
                <boxGeometry args={[1.45, 0.06, 1.7]} />
                <meshStandardMaterial color="#0A0B0E" metalness={0.8} roughness={0.4} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* =========================================================================
          2. TATA NEXON EV (Coupe SUV)
         ========================================================================= */}
      {carId === 'tata-nexon' && (
        <group>
          <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.76, 0.2, 3.8]} />
            <meshStandardMaterial color="#0D0E11" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.68, -0.05]} material={paintMaterial} castShadow receiveShadow>
            <boxGeometry args={[1.8, 0.44, 3.7]} />
          </mesh>
          <mesh
            position={[0, 0.94 + explodedOffset * 0.5, 1.05 + explodedOffset * 0.3]}
            material={paintMaterial}
            castShadow
          >
            <boxGeometry args={[1.6, 0.15, 1.4]} />
          </mesh>
          <group position={[0, 1.34 + explodedOffset * 0.6, -0.15]}>
            <mesh material={hardtopMaterial} castShadow>
              <boxGeometry args={[1.56, 0.44, 2.2]} />
            </mesh>
            <mesh position={[0, 0.02, 1.05]} rotation={[-0.42, 0, 0]} material={windshieldGlassMaterial}>
              <boxGeometry args={[1.45, 0.58, 0.05]} />
            </mesh>
            <mesh position={[-0.78, 0.02, 0]} rotation={[0, Math.PI / 2, 0]} material={darkTintGlassMaterial}>
              <boxGeometry args={[1.9, 0.38, 0.05]} />
            </mesh>
            <mesh position={[0.78, 0.02, 0]} rotation={[0, Math.PI / 2, 0]} material={darkTintGlassMaterial}>
              <boxGeometry args={[1.9, 0.38, 0.05]} />
            </mesh>
            <mesh position={[0, 0.04, -1.06]} rotation={[0.44, 0, 0]} material={darkTintGlassMaterial}>
              <boxGeometry args={[1.4, 0.52, 0.05]} />
            </mesh>
          </group>
          {[-0.62, 0.62].map((x, idx) => (
            <group key={idx} position={[x, 0.88, 1.86]}>
              <mesh>
                <boxGeometry args={[0.28, 0.06, 0.08]} />
                <meshStandardMaterial
                  color={headlightBeamColor}
                  emissive={headlightBeamColor}
                  emissiveIntensity={lightPower * 2.2}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* =========================================================================
          3. SUZUKI SWIFT SPORT (Hot Hatchback)
         ========================================================================= */}
      {carId === 'swift-sport' && (
        <group>
          <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.68, 0.18, 3.65]} />
            <meshStandardMaterial color="#0A0B0D" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.56, -0.05]} material={paintMaterial} castShadow receiveShadow>
            <boxGeometry args={[1.72, 0.38, 3.55]} />
          </mesh>
          <mesh
            position={[0, 0.74 + explodedOffset * 0.5, 0.95 + explodedOffset * 0.3]}
            material={paintMaterial}
            castShadow
          >
            <boxGeometry args={[1.5, 0.12, 1.3]} />
          </mesh>
          <group position={[0, 1.2 + explodedOffset * 0.6, -0.1]}>
            <mesh material={hardtopMaterial} castShadow>
              <boxGeometry args={[1.5, 0.42, 2.2]} />
            </mesh>
            <mesh position={[0, 0, 1.05]} rotation={[-0.45, 0, 0]} material={windshieldGlassMaterial}>
              <boxGeometry args={[1.42, 0.62, 0.05]} />
            </mesh>
            <mesh position={[-0.74, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={darkTintGlassMaterial}>
              <boxGeometry args={[1.9, 0.38, 0.05]} />
            </mesh>
            <mesh position={[0.74, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={darkTintGlassMaterial}>
              <boxGeometry args={[1.9, 0.38, 0.05]} />
            </mesh>
            <mesh position={[0, 0.02, -1.06]} rotation={[0.48, 0, 0]} material={darkTintGlassMaterial}>
              <boxGeometry args={[1.36, 0.54, 0.05]} />
            </mesh>
          </group>
          {[-0.58, 0.58].map((x, idx) => (
            <group key={idx} position={[x, 0.72, 1.72]}>
              <mesh>
                <boxGeometry args={[0.26, 0.08, 0.08]} />
                <meshStandardMaterial
                  color={headlightBeamColor}
                  emissive={headlightBeamColor}
                  emissiveIntensity={lightPower * 2.2}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* =========================================================================
          4. HYUNDAI VERNA TURBO FASTBACK (Sedan)
         ========================================================================= */}
      {carId === 'verna-turbo' && (
        <group>
          <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.72, 0.18, 4.3]} />
            <meshStandardMaterial color="#0E1014" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.58, -0.05]} material={paintMaterial} castShadow receiveShadow>
            <boxGeometry args={[1.76, 0.42, 4.2]} />
          </mesh>
          <mesh
            position={[0, 0.78 + explodedOffset * 0.5, 1.25 + explodedOffset * 0.3]}
            material={paintMaterial}
            castShadow
          >
            <boxGeometry args={[1.62, 0.12, 1.65]} />
          </mesh>
          <group position={[0, 1.15 + explodedOffset * 0.6, -0.1]}>
            <mesh material={hardtopMaterial} castShadow>
              <boxGeometry args={[1.54, 0.38, 2.45]} />
            </mesh>
            <mesh position={[0, 0, 1.2]} rotation={[-0.52, 0, 0]} material={windshieldGlassMaterial}>
              <boxGeometry args={[1.46, 0.68, 0.05]} />
            </mesh>
            <mesh position={[-0.76, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={darkTintGlassMaterial}>
              <boxGeometry args={[2.2, 0.34, 0.05]} />
            </mesh>
            <mesh position={[0.76, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={darkTintGlassMaterial}>
              <boxGeometry args={[2.2, 0.34, 0.05]} />
            </mesh>
            <mesh position={[0, 0.02, -1.22]} rotation={[0.54, 0, 0]} material={darkTintGlassMaterial}>
              <boxGeometry args={[1.42, 0.76, 0.05]} />
            </mesh>
          </group>
          {/* Horizon LED Lightbar across front bonnet */}
          <group position={[0, 0.76, 2.05]}>
            <mesh>
              <boxGeometry args={[1.56, 0.03, 0.05]} />
              <meshStandardMaterial
                color={headlightBeamColor}
                emissive={headlightBeamColor}
                emissiveIntensity={lightPower * 2.5}
              />
            </mesh>
          </group>
          {[-0.66, 0.66].map((x, idx) => (
            <group key={idx} position={[x, 0.58, 2.02]}>
              <mesh>
                <boxGeometry args={[0.22, 0.12, 0.06]} />
                <meshStandardMaterial
                  color={headlightBeamColor}
                  emissive={headlightBeamColor}
                  emissiveIntensity={lightPower * 2.0}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* =========================================================================
          INTERIOR CABIN
         ========================================================================= */}
      <InteriorCabin
        upholstery={upholstery}
        ambientLighting={ambientLighting}
        ambientColor={ambientColor}
        explodedOffset={explodedOffset}
      />

      {/* =========================================================================
          4-CORNER WHEELS & TYRES (Strictly Grounded at position.y = tyreRadius = 0.44)
         ========================================================================= */}
      {(() => {
        // tyreRadius = 0.44 -> groundY = 0.44 ensures tyre bottom touches ground at Y = 0.00
        const wheelbaseMap = {
          'thar-4x4': { trackW: 0.90, wheelbaseZ: 1.25, groundY: 0.44 },
          'tata-nexon': { trackW: 0.86, wheelbaseZ: 1.28, groundY: 0.44 },
          'swift-sport': { trackW: 0.84, wheelbaseZ: 1.22, groundY: 0.44 },
          'verna-turbo': { trackW: 0.86, wheelbaseZ: 1.42, groundY: 0.44 }
        };
        const dims = wheelbaseMap[carId] || wheelbaseMap['thar-4x4'];
        const wheelY = dims.groundY - bodyYOffset;

        return (
          <group>
            <RealisticWheel
              position={[-dims.trackW, wheelY, dims.wheelbaseZ]}
              scale={wheelScale}
              wheelStyle={config.alloyStyle || wheelStyle}
              caliperColor={caliperColor}
              alloyColor={config.alloyColor || config.rimColor || '#D8DEE9'}
              alloyFinish={config.alloyFinish || config.rimFinish || 'gloss'}
              explodedOffset={explodedOffset * 0.4}
              isLeft={true}
            />
            <RealisticWheel
              position={[dims.trackW, wheelY, dims.wheelbaseZ]}
              scale={wheelScale}
              wheelStyle={config.alloyStyle || wheelStyle}
              caliperColor={caliperColor}
              alloyColor={config.alloyColor || config.rimColor || '#D8DEE9'}
              alloyFinish={config.alloyFinish || config.rimFinish || 'gloss'}
              explodedOffset={explodedOffset * 0.4}
              isLeft={false}
            />
            <RealisticWheel
              position={[-dims.trackW, wheelY, -dims.wheelbaseZ]}
              scale={wheelScale}
              wheelStyle={config.alloyStyle || wheelStyle}
              caliperColor={caliperColor}
              alloyColor={config.alloyColor || config.rimColor || '#D8DEE9'}
              alloyFinish={config.alloyFinish || config.rimFinish || 'gloss'}
              explodedOffset={explodedOffset * 0.4}
              isLeft={true}
            />
            <RealisticWheel
              position={[dims.trackW, wheelY, -dims.wheelbaseZ]}
              scale={wheelScale}
              wheelStyle={config.alloyStyle || wheelStyle}
              caliperColor={caliperColor}
              alloyColor={config.alloyColor || config.rimColor || '#D8DEE9'}
              alloyFinish={config.alloyFinish || config.rimFinish || 'gloss'}
              explodedOffset={explodedOffset * 0.4}
              isLeft={false}
            />
          </group>
        );
      })()}

      {/* =========================================================================
          UNDERBODY NEON
         ========================================================================= */}
      {underbodyNeon && (
        <group position={[0, 0.16, 0]}>
          <mesh position={[-0.72, 0, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 2.4, 16]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color={neonColor} emissive={neonColor} emissiveIntensity={3.5} />
          </mesh>
          <mesh position={[0.72, 0, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 2.4, 16]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color={neonColor} emissive={neonColor} emissiveIntensity={3.5} />
          </mesh>
          <pointLight position={[-0.6, 0.08, 0]} color={neonColor} intensity={2.8} distance={3.0} />
          <pointLight position={[0.6, 0.08, 0]} color={neonColor} intensity={2.8} distance={3.0} />
          <pointLight position={[0, 0.08, 1.0]} color={neonColor} intensity={2.2} distance={2.5} />
          <pointLight position={[0, 0.08, -1.0]} color={neonColor} intensity={2.2} distance={2.5} />
        </group>
      )}
    </group>
  );
}

export default ProceduralVehicle;
