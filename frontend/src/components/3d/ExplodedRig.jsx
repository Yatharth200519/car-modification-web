import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CarModel } from './CarModel.jsx';

export function ExplodedRig({
  carId,
  config,
  isExploded,
  headlightsOn,
  beamOn,
  focusTarget,
  isIgniting,
  isComparisonMode
}) {
  const currentOffsetRef = useRef(0);
  const targetOffset = isExploded ? 1.0 : 0.0;
  const effectiveBeam = beamOn !== undefined ? beamOn : headlightsOn;

  useFrame((_, delta) => {
    // Smooth lerping with spring dampening
    currentOffsetRef.current = THREE.MathUtils.lerp(
      currentOffsetRef.current,
      targetOffset,
      Math.min(1, delta * 5.0)
    );
  });

  // If in Split / Before-After Comparison Mode, render modified car alongside stock car
  if (isComparisonMode) {
    const stockConfig = {
      ...config,
      paintFinish: 'metallic',
      wheelStyle: 'stock',
      tyreType: 'normal',
      suspension: 'stock',
      dualToneRoof: false,
      underbodyNeon: false,
      bullbar: false,
      spoiler: false,
      roofRack: false,
      windowTintVlt: 85
    };

    return (
      <group>
        {/* Left Side: Original Stock Build */}
        <group position={[-2.4, 0, 0]}>
          <CarModel
            carId={carId}
            config={stockConfig}
            headlightsOn={effectiveBeam}
            beamOn={effectiveBeam}
            explodedOffset={0}
            focusTarget={focusTarget}
            isIgniting={isIgniting}
          />
        </group>

        {/* Right Side: Fully Customized Tuner Build */}
        <group position={[2.4, 0, 0]}>
          <CarModel
            carId={carId}
            config={config}
            headlightsOn={effectiveBeam}
            beamOn={effectiveBeam}
            explodedOffset={currentOffsetRef.current}
            focusTarget={focusTarget}
            isIgniting={isIgniting}
          />
        </group>
      </group>
    );
  }

  return (
    <CarModel
      carId={carId}
      config={config}
      headlightsOn={effectiveBeam}
      beamOn={effectiveBeam}
      explodedOffset={currentOffsetRef.current}
      focusTarget={focusTarget}
      isIgniting={isIgniting}
    />
  );
}
