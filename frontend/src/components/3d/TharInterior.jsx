import React, { useMemo } from 'react';
import * as THREE from 'three';

// Procedural Infotainment UI Canvas Texture for Thar 4x4 Center Touchscreen
let cachedScreenTexture = null;
function getInfotainmentTexture() {
  if (typeof document === 'undefined') return null;
  if (cachedScreenTexture) return cachedScreenTexture;

  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Deep tech cockpit background
  ctx.fillStyle = '#060a12';
  ctx.fillRect(0, 0, width, height);

  // Top status bar
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, width, 30);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('THAR 4x4 OFF-ROAD TELEMETRY', 14, 20);
  ctx.fillStyle = '#10b981';
  ctx.fillText('GPS ACTIVE', width - 105, 20);

  // Left widget: Inclinometer / Tilt gauge
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 42, 136, 202);

  ctx.fillStyle = '#0ea5e9';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('INCLINOMETER', 20, 62);

  ctx.strokeStyle = '#0284c7';
  ctx.beginPath();
  ctx.arc(80, 134, 40, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('+8° PITCH', 80, 130);
  ctx.font = '11px monospace';
  ctx.fillText('4° ROLL', 80, 146);
  ctx.textAlign = 'left';

  // Center widget: 3D GPS Trail Navigation
  ctx.fillStyle = '#090e17';
  ctx.fillRect(158, 42, 218, 202);
  ctx.strokeStyle = '#334155';
  ctx.strokeRect(158, 42, 218, 202);

  // Background map terrain lines
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(170, 220);
  ctx.lineTo(230, 150);
  ctx.lineTo(310, 110);
  ctx.lineTo(350, 60);
  ctx.stroke();

  // Active glowing route line
  ctx.strokeStyle = '#00F0FF';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(200, 210);
  ctx.lineTo(240, 160);
  ctx.lineTo(285, 120);
  ctx.lineTo(340, 75);
  ctx.stroke();

  // Vehicle position marker
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(240, 160, 5, 0, Math.PI * 2);
  ctx.fill();

  // Destination pin
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(340, 75, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('LADAKH EXPEDITION', 170, 68);

  // Right widget: Transfer Case & Speedometer
  ctx.strokeStyle = '#1e293b';
  ctx.strokeRect(386, 42, 114, 202);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('TRANSFER CASE', 394, 62);

  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('4H AUTO', 394, 94);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '10px sans-serif';
  ctx.fillText('DIFF LOCK: READY', 394, 118);
  ctx.fillText('HILL DESCENT: ON', 394, 134);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('0', 394, 185);
  ctx.font = '11px sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText('KM/H', 420, 185);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;

  cachedScreenTexture = texture;
  return texture;
}

export function TharInterior({
  upholstery = 'tanNappa',
  ambientLighting = true,
  ambientColor = '#00F0FF',
  explodedOffset = 0
}) {
  // Seat colors & tactile material parameters
  const upholsteryConfigs = {
    stock: { primary: '#22262e', accent: '#181b20', stitch: '#475569', roughness: 0.75, metalness: 0.1 },
    tanNappa: { primary: '#9e6938', accent: '#4a2c13', stitch: '#d97706', roughness: 0.42, metalness: 0.1 },
    alcantaraSport: { primary: '#16181b', accent: '#b91c1c', stitch: '#ef4444', roughness: 0.60, metalness: 0.05 },
    ivoryExecutive: { primary: '#e2e8f0', accent: '#94a3b8', stitch: '#cbd5e1', roughness: 0.35, metalness: 0.15 }
  };

  const currentUpholstery = upholsteryConfigs[upholstery] || upholsteryConfigs.tanNappa;

  const seatPrimaryMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: currentUpholstery.primary,
      roughness: currentUpholstery.roughness,
      metalness: currentUpholstery.metalness,
      side: THREE.DoubleSide
    });
  }, [currentUpholstery]);

  const seatAccentMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: currentUpholstery.accent,
      roughness: 0.45,
      metalness: 0.1,
      side: THREE.DoubleSide
    });
  }, [currentUpholstery]);

  const seatStitchMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: currentUpholstery.stitch,
      roughness: 0.35,
      metalness: 0.2
    });
  }, [currentUpholstery]);

  const dashMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#1a1d22',
      roughness: 0.65,
      metalness: 0.2,
      side: THREE.DoubleSide
    });
  }, []);

  const metallicTrimMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: '#d4d8de',
      roughness: 0.18,
      metalness: 0.88,
      clearcoat: 0.6
    });
  }, []);

  const rollCageMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#181a1d',
      roughness: 0.50,
      metalness: 0.60
    });
  }, []);

  const screenTexture = useMemo(() => getInfotainmentTexture(), []);

  return (
    <group position={[0, 0, 0]}>
      {/* =========================================================================
          1. CABIN FLOOR BED & TRANSMISSION TUNNEL
         ========================================================================= */}
      {/* Floor pan (tightly bounded inside x: [-0.60, 0.60], y: 0.58, z: [-0.85, 0.55]) */}
      <mesh position={[0, 0.58, -0.15]} receiveShadow>
        <boxGeometry args={[1.20, 0.04, 1.40]} />
        <meshStandardMaterial color="#121417" roughness={0.88} />
      </mesh>

      {/* Center Console & 4x4 Tunnel */}
      <mesh position={[0, 0.68, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.18, 0.70]} />
        <meshStandardMaterial color="#181a1f" roughness={0.6} metalness={0.25} />
      </mesh>

      {/* Dual Cup Holders */}
      <group position={[0, 0.77, -0.05]}>
        <mesh position={[0, 0, -0.04]}>
          <cylinderGeometry args={[0.038, 0.038, 0.015, 20]} />
          <meshStandardMaterial color="#0b0d10" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <cylinderGeometry args={[0.038, 0.038, 0.015, 20]} />
          <meshStandardMaterial color="#0b0d10" roughness={0.9} />
        </mesh>
      </group>

      {/* Center Armrest Console Box */}
      <mesh position={[0, 0.78, -0.24]} material={seatAccentMaterial} castShadow>
        <boxGeometry args={[0.22, 0.08, 0.28]} />
      </mesh>

      {/* Main 6-Speed Manual / Auto Gear Shifter Lever */}
      <group position={[0.04, 0.77, 0.18]}>
        {/* Leather gaiter boot */}
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.024, 0.048, 0.06, 16]} />
          <meshStandardMaterial color="#111316" roughness={0.8} />
        </mesh>
        {/* Shifter shaft & chrome knob */}
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.08, 12]} />
          <primitive object={metallicTrimMaterial} attach="material" />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <sphereGeometry args={[0.022, 16, 16]} />
          <meshStandardMaterial color="#181a1e" roughness={0.25} metalness={0.85} />
        </mesh>
      </group>

      {/* Thar 4x4 Manual Transfer-Case Selector Lever (2H - 4H - N - 4L) */}
      <group position={[-0.05, 0.75, 0.26]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.018, 0.034, 0.045, 14]} />
          <meshStandardMaterial color="#111316" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.065, 0]}>
          <cylinderGeometry args={[0.007, 0.007, 0.06, 12]} />
          <primitive object={metallicTrimMaterial} attach="material" />
        </mesh>
        <mesh position={[0, 0.095, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.025, 16]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.3} metalness={0.6} />
        </mesh>
      </group>

      {/* =========================================================================
          2. THAR 4x4 HORIZONTAL DASHBOARD & CONTROLS
         ========================================================================= */}
      {/* Main horizontal dashboard assembly */}
      <group position={[0, 0.96, 0.44]}>
        <mesh castShadow receiveShadow material={dashMaterial}>
          <boxGeometry args={[1.18, 0.22, 0.24]} />
        </mesh>

        {/* Lower dash trim tray */}
        <mesh position={[0, -0.11, -0.04]}>
          <boxGeometry args={[1.16, 0.05, 0.18]} />
          <meshStandardMaterial color="#14161a" roughness={0.8} />
        </mesh>

        {/* 4 Circular Thar AC Vents with Metallic Chrome Bezels */}
        {[-0.48, -0.14, 0.14, 0.48].map((vx, i) => (
          <group key={i} position={[vx, 0.04, 0.12]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.038, 0.038, 0.012, 24]} />
              <primitive object={metallicTrimMaterial} attach="material" />
            </mesh>
            <mesh position={[0, 0, 0.007]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.030, 0.030, 0.006, 16]} />
              <meshStandardMaterial color="#0c0e12" roughness={0.7} />
            </mesh>
          </group>
        ))}

        {/* Passenger Co-Driver Grab Handle (Iconic 'THAR' Style) at x = -0.32 */}
        <group position={[-0.32, 0.04, 0.13]}>
          {/* Base mounting brackets */}
          <mesh position={[-0.12, 0, 0]}>
            <boxGeometry args={[0.03, 0.04, 0.02]} />
            <primitive object={metallicTrimMaterial} attach="material" />
          </mesh>
          <mesh position={[0.12, 0, 0]}>
            <boxGeometry args={[0.03, 0.04, 0.02]} />
            <primitive object={metallicTrimMaterial} attach="material" />
          </mesh>
          {/* Heavy-duty grab bar */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.014, 0.014, 0.24, 16]} />
            <meshStandardMaterial color="#111316" roughness={0.5} metalness={0.7} />
          </mesh>
          {/* Metallic badge plate */}
          <mesh position={[0, 0, 0.01]}>
            <boxGeometry args={[0.09, 0.02, 0.005]} />
            <primitive object={metallicTrimMaterial} attach="material" />
          </mesh>
        </group>

        {/* Driver Twin-Dial Instrument Cluster (Right-Hand Drive: x = +0.34) */}
        <group position={[0.34, 0.07, 0.08]} rotation={[-0.15, 0, 0]}>
          {/* Cluster binnacle cowl */}
          <mesh position={[0, 0.04, 0]}>
            <boxGeometry args={[0.32, 0.14, 0.12]} />
            <meshStandardMaterial color="#131518" roughness={0.8} />
          </mesh>
          {/* Speedometer dial */}
          <mesh position={[-0.07, 0.03, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.044, 0.044, 0.008, 24]} />
            <meshStandardMaterial color="#0b0f17" emissive="#38bdf8" emissiveIntensity={0.6} roughness={0.2} />
          </mesh>
          {/* Tachometer dial */}
          <mesh position={[0.07, 0.03, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.044, 0.044, 0.008, 24]} />
            <meshStandardMaterial color="#0b0f17" emissive="#38bdf8" emissiveIntensity={0.6} roughness={0.2} />
          </mesh>
        </group>

        {/* Center Touchscreen Infotainment Display at x = 0 */}
        <group position={[0, 0.06, 0.11]} rotation={[-0.18, 0, 0]}>
          {/* Bezel frame */}
          <mesh>
            <boxGeometry args={[0.24, 0.14, 0.02]} />
            <meshStandardMaterial color="#0a0c10" roughness={0.2} metalness={0.85} />
          </mesh>
          {/* Screen with live Navigation & 4x4 Off-Road UI */}
          <mesh position={[0, 0, 0.011]}>
            <planeGeometry args={[0.224, 0.126]} />
            <meshStandardMaterial
              map={screenTexture}
              emissive="#ffffff"
              emissiveMap={screenTexture}
              emissiveIntensity={1.3}
              roughness={0.15}
            />
          </mesh>
        </group>

        {/* Climate Control Dial Knobs under Infotainment Screen */}
        {[-0.05, 0, 0.05].map((cx, i) => (
          <mesh key={i} position={[cx, -0.06, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.012, 16]} />
            <primitive object={metallicTrimMaterial} attach="material" />
          </mesh>
        ))}

        {/* Dynamic Ambient Fiber-Optic LED Light Strip Across Dashboard */}
        {ambientLighting && (
          <group position={[0, -0.01, 0.122]}>
            <mesh>
              <boxGeometry args={[1.14, 0.012, 0.012]} />
              <meshStandardMaterial
                color={ambientColor}
                emissive={ambientColor}
                emissiveIntensity={2.2}
                roughness={0.1}
              />
            </mesh>
            {/* Subtle cockpit soft point light */}
            <pointLight position={[0, -0.02, 0.15]} color={ambientColor} intensity={0.85} distance={1.8} />
          </group>
        )}
      </group>

      {/* =========================================================================
          3. RIGHT-HAND DRIVE STEERING WHEEL (India RHD: x = +0.34, y = 1.05, z = 0.28)
         ========================================================================= */}
      <group position={[0.34, 1.05, 0.28]} rotation={[-0.38, 0, 0]}>
        {/* Steering column stem */}
        <mesh position={[0, 0, 0.10]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.20, 16]} />
          <meshStandardMaterial color="#15171b" roughness={0.7} />
        </mesh>

        {/* Outer grip rim ring */}
        <mesh castShadow>
          <torusGeometry args={[0.165, 0.016, 16, 36]} />
          <meshStandardMaterial color="#1c1f24" roughness={0.45} metalness={0.15} />
        </mesh>

        {/* 12 o'clock center alignment stripe */}
        <mesh position={[0, 0.165, 0.005]}>
          <boxGeometry args={[0.018, 0.034, 0.018]} />
          <meshStandardMaterial
            color={ambientColor || '#00F0FF'}
            emissive={ambientColor || '#00F0FF'}
            emissiveIntensity={1.8}
          />
        </mesh>

        {/* Center horn pad with Thar emblem */}
        <mesh position={[0, 0, 0.015]}>
          <cylinderGeometry args={[0.052, 0.052, 0.022, 24]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#111316" roughness={0.3} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0, 0.027]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.005, 20]} />
          <primitive object={metallicTrimMaterial} attach="material" />
        </mesh>

        {/* 3 Metallic Satin Spokes: Left (9 o'clock), Right (3 o'clock), Bottom (6 o'clock) */}
        {/* Left spoke */}
        <mesh position={[-0.088, 0, 0.008]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.028, 0.09, 0.012]} />
          <primitive object={metallicTrimMaterial} attach="material" />
        </mesh>
        {/* Right spoke */}
        <mesh position={[0.088, 0, 0.008]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.028, 0.09, 0.012]} />
          <primitive object={metallicTrimMaterial} attach="material" />
        </mesh>
        {/* Bottom spoke */}
        <mesh position={[0, -0.088, 0.008]}>
          <boxGeometry args={[0.028, 0.09, 0.012]} />
          <primitive object={metallicTrimMaterial} attach="material" />
        </mesh>
      </group>

      {/* =========================================================================
          4. FRONT SCULPTED BUCKET SEATS (Driver RHD: x = +0.32, Co-Driver: x = -0.32)
         ========================================================================= */}
      {/* Driver Seat (Right-Hand Drive: x = +0.32) */}
      <group position={[0.32, 0.62 + explodedOffset * 0.35, -0.05]}>
        {/* Seat Base Cushion */}
        <mesh position={[0, 0.06, 0]} castShadow receiveShadow material={seatPrimaryMaterial}>
          <boxGeometry args={[0.40, 0.12, 0.44]} />
        </mesh>
        {/* Left/Right Base Bolsters */}
        <mesh position={[-0.17, 0.11, 0]} rotation={[0, 0, 0.2]} material={seatPrimaryMaterial}>
          <boxGeometry args={[0.08, 0.09, 0.42]} />
        </mesh>
        <mesh position={[0.17, 0.11, 0]} rotation={[0, 0, -0.2]} material={seatPrimaryMaterial}>
          <boxGeometry args={[0.08, 0.09, 0.42]} />
        </mesh>

        {/* Seat Backrest */}
        <group position={[0, 0.40, -0.19]} rotation={[0.16, 0, 0]}>
          {/* Main Backrest */}
          <mesh castShadow receiveShadow material={seatPrimaryMaterial}>
            <boxGeometry args={[0.38, 0.54, 0.11]} />
          </mesh>
          {/* Side Support Wings */}
          <mesh position={[-0.16, 0, 0.03]} rotation={[0, 0.25, 0]} material={seatPrimaryMaterial}>
            <boxGeometry args={[0.08, 0.52, 0.09]} />
          </mesh>
          <mesh position={[0.16, 0, 0.03]} rotation={[0, -0.25, 0]} material={seatPrimaryMaterial}>
            <boxGeometry args={[0.08, 0.52, 0.09]} />
          </mesh>
          {/* Diamond-Stitch Accent Panel */}
          <mesh position={[0, 0, 0.058]} material={seatAccentMaterial}>
            <boxGeometry args={[0.16, 0.50, 0.012]} />
          </mesh>
          {/* Center Vertical Stitch Stripe */}
          <mesh position={[0, 0, 0.066]} material={seatStitchMaterial}>
            <boxGeometry args={[0.018, 0.48, 0.005]} />
          </mesh>
          {/* Headrest Mount Stems */}
          <mesh position={[-0.05, 0.31, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.08, 12]} />
            <primitive object={metallicTrimMaterial} attach="material" />
          </mesh>
          <mesh position={[0.05, 0.31, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.08, 12]} />
            <primitive object={metallicTrimMaterial} attach="material" />
          </mesh>
          {/* Adjustable Headrest */}
          <mesh position={[0, 0.38, 0]} castShadow material={seatPrimaryMaterial}>
            <boxGeometry args={[0.22, 0.14, 0.09]} />
          </mesh>
        </group>
      </group>

      {/* Co-Driver Seat (Left-Hand Side: x = -0.32) */}
      <group position={[-0.32, 0.62 + explodedOffset * 0.35, -0.05]}>
        {/* Seat Base Cushion */}
        <mesh position={[0, 0.06, 0]} castShadow receiveShadow material={seatPrimaryMaterial}>
          <boxGeometry args={[0.40, 0.12, 0.44]} />
        </mesh>
        {/* Left/Right Base Bolsters */}
        <mesh position={[-0.17, 0.11, 0]} rotation={[0, 0, 0.2]} material={seatPrimaryMaterial}>
          <boxGeometry args={[0.08, 0.09, 0.42]} />
        </mesh>
        <mesh position={[0.17, 0.11, 0]} rotation={[0, 0, -0.2]} material={seatPrimaryMaterial}>
          <boxGeometry args={[0.08, 0.09, 0.42]} />
        </mesh>

        {/* Seat Backrest */}
        <group position={[0, 0.40, -0.19]} rotation={[0.16, 0, 0]}>
          <mesh castShadow receiveShadow material={seatPrimaryMaterial}>
            <boxGeometry args={[0.38, 0.54, 0.11]} />
          </mesh>
          <mesh position={[-0.16, 0, 0.03]} rotation={[0, 0.25, 0]} material={seatPrimaryMaterial}>
            <boxGeometry args={[0.08, 0.52, 0.09]} />
          </mesh>
          <mesh position={[0.16, 0, 0.03]} rotation={[0, -0.25, 0]} material={seatPrimaryMaterial}>
            <boxGeometry args={[0.08, 0.52, 0.09]} />
          </mesh>
          <mesh position={[0, 0, 0.058]} material={seatAccentMaterial}>
            <boxGeometry args={[0.16, 0.50, 0.012]} />
          </mesh>
          <mesh position={[0, 0, 0.066]} material={seatStitchMaterial}>
            <boxGeometry args={[0.018, 0.48, 0.005]} />
          </mesh>
          <mesh position={[-0.05, 0.31, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.08, 12]} />
            <primitive object={metallicTrimMaterial} attach="material" />
          </mesh>
          <mesh position={[0.05, 0.31, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.08, 12]} />
            <primitive object={metallicTrimMaterial} attach="material" />
          </mesh>
          <mesh position={[0, 0.38, 0]} castShadow material={seatPrimaryMaterial}>
            <boxGeometry args={[0.22, 0.14, 0.09]} />
          </mesh>
        </group>
      </group>

      {/* =========================================================================
          5. REAR BENCH SEAT (Positioned at z = -0.62)
         ========================================================================= */}
      <group position={[0, 0.62 + explodedOffset * 0.25, -0.62]}>
        {/* Base Cushion */}
        <mesh position={[0, 0.06, 0]} castShadow receiveShadow material={seatPrimaryMaterial}>
          <boxGeometry args={[1.06, 0.12, 0.38]} />
        </mesh>
        {/* Backrest */}
        <group position={[0, 0.38, -0.16]} rotation={[0.15, 0, 0]}>
          <mesh castShadow receiveShadow material={seatPrimaryMaterial}>
            <boxGeometry args={[1.06, 0.50, 0.11]} />
          </mesh>
          {/* Twin Accent Inserts */}
          <mesh position={[-0.26, 0, 0.058]} material={seatAccentMaterial}>
            <boxGeometry args={[0.22, 0.44, 0.012]} />
          </mesh>
          <mesh position={[0.26, 0, 0.058]} material={seatAccentMaterial}>
            <boxGeometry args={[0.22, 0.44, 0.012]} />
          </mesh>
          {/* Twin Rear Headrests */}
          <mesh position={[-0.26, 0.34, 0]} castShadow material={seatPrimaryMaterial}>
            <boxGeometry args={[0.20, 0.13, 0.08]} />
          </mesh>
          <mesh position={[0.26, 0.34, 0]} castShadow material={seatPrimaryMaterial}>
            <boxGeometry args={[0.20, 0.13, 0.08]} />
          </mesh>
        </group>
      </group>

      {/* =========================================================================
          6. THAR 4x4 INTERIOR TUBULAR ROLL-CAGE BARS (Visible through windows)
         ========================================================================= */}
      <group position={[0, 0, 0]}>
        {/* B-Pillar Overhead Arch Hoop at z = -0.28 */}
        <group position={[0, 0, -0.28]}>
          {/* Left upright bar */}
          <mesh position={[-0.56, 1.02, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.68, 16]} />
            <primitive object={rollCageMaterial} attach="material" />
          </mesh>
          {/* Right upright bar */}
          <mesh position={[0.56, 1.02, 0]}>
            <cylinderGeometry args={[0.024, 0.024, 0.68, 16]} />
            <primitive object={rollCageMaterial} attach="material" />
          </mesh>
          {/* Overhead cross bar */}
          <mesh position={[0, 1.36, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.024, 0.024, 1.12, 16]} />
            <primitive object={rollCageMaterial} attach="material" />
          </mesh>
        </group>

        {/* C-Pillar Rear Diagonal Down-Braces (from z: -0.28 to z: -0.80) */}
        {/* Left diagonal bar */}
        <mesh position={[-0.56, 1.05, -0.54]} rotation={[0.42, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.66, 16]} />
          <primitive object={rollCageMaterial} attach="material" />
        </mesh>
        {/* Right diagonal bar */}
        <mesh position={[0.56, 1.05, -0.54]} rotation={[0.42, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.66, 16]} />
          <primitive object={rollCageMaterial} attach="material" />
        </mesh>

        {/* Longitudinal Roof Header Runner Bars (from z: -0.28 forward to z: +0.40) */}
        <mesh position={[-0.54, 1.36, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.020, 0.020, 0.68, 14]} />
          <primitive object={rollCageMaterial} attach="material" />
        </mesh>
        <mesh position={[0.54, 1.36, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.020, 0.020, 0.68, 14]} />
          <primitive object={rollCageMaterial} attach="material" />
        </mesh>
      </group>
    </group>
  );
}

export default TharInterior;
