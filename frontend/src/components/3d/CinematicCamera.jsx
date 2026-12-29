import React, { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

export function CinematicCamera({
  viewMode = 'exterior',
  cameraPreset = 1,
  isCinematicReel = false,
  isComparisonMode = false
}) {
  const controlsRef = useRef();
  const { camera } = useThree();

  // Target positions and look-at vectors for presets
  const presetMap = {
    1: { pos: [4.5, 2.0, 4.8], target: [0, 0.9, 0] },       // Front 3/4 Exterior Stance
    2: { pos: [5.2, 1.2, 0.0], target: [0, 0.7, 0] },       // Side Stance
    3: { pos: [2.2, 0.65, 1.8], target: [0.9, 0.4, 1.25] }, // Front Wheel Detail
    4: { pos: [-3.4, 1.7, -4.2], target: [0, 0.7, 0] },      // Rear 3/4
    5: { pos: [0.01, 6.5, 0.01], target: [0, 0.7, 0] }       // Top Blueprint
  };

  // Interior view: seated inside cockpit with full view of dashboard, steering & seats
  const interiorConfig = {
    pos: [0.05, 1.24, -0.25],
    target: [0.15, 1.02, 0.45]
  };

  // Comparison mode pushes camera further back
  const comparisonConfig = {
    pos: [0, 2.5, 7.5],
    target: [0, 0.7, 0]
  };

  const targetPos = useRef(new THREE.Vector3(4.5, 2.0, 4.8));
  const targetLook = useRef(new THREE.Vector3(0, 0.9, 0));
  const orbitAngle = useRef(0);
  const isTransitioning = useRef(true);

  // Update target coordinates when settings change
  useEffect(() => {
    isTransitioning.current = true;
    if (isComparisonMode) {
      targetPos.current.set(...comparisonConfig.pos);
      targetLook.current.set(...comparisonConfig.target);
    } else if (viewMode === 'interior') {
      targetPos.current.set(...interiorConfig.pos);
      targetLook.current.set(...interiorConfig.target);
    } else {
      const config = presetMap[cameraPreset] || presetMap[1];
      targetPos.current.set(...config.pos);
      targetLook.current.set(...config.target);
    }
  }, [viewMode, cameraPreset, isComparisonMode]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;

    if (isCinematicReel && viewMode === 'exterior') {
      // 360 degree automated orbital reel
      orbitAngle.current += delta * 0.45;
      const radius = 5.2;
      const x = Math.sin(orbitAngle.current) * radius;
      const z = Math.cos(orbitAngle.current) * radius;
      const y = 1.4 + Math.sin(orbitAngle.current * 0.7) * 0.4;

      camera.position.set(x, y, z);
      controlsRef.current.target.set(0, 0.9, 0);
      controlsRef.current.update();
      return;
    }

    if (isTransitioning.current) {
      // Smooth lerp to target preset coordinates
      const lerpFactor = Math.min(1, delta * 4.5);
      camera.position.lerp(targetPos.current, lerpFactor);
      controlsRef.current.target.lerp(targetLook.current, lerpFactor);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(targetPos.current) < 0.02 &&
        controlsRef.current.target.distanceTo(targetLook.current) < 0.02
      ) {
        camera.position.copy(targetPos.current);
        controlsRef.current.target.copy(targetLook.current);
        isTransitioning.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      minDistance={viewMode === 'interior' ? 0.1 : 1.8}
      maxDistance={viewMode === 'interior' ? 0.85 : 14.0}
      maxPolarAngle={viewMode === 'interior' ? Math.PI : Math.PI / 2 - 0.04}
      rotateSpeed={viewMode === 'interior' ? 0.6 : 0.8}
      panSpeed={0.8}
      zoomSpeed={0.9}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

export default CinematicCamera;
