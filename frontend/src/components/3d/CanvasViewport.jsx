import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { StudioEnvironment } from './StudioEnvironment.jsx';
import { CinematicCamera } from './CinematicCamera.jsx';
import { ExplodedRig } from './ExplodedRig.jsx';
import { useCustomizer } from '../../contexts/CustomizerContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { ErrorBoundary } from '../common/ErrorBoundary.jsx';

export function CanvasViewport({ isGatekeeper = false }) {
  const {
    currentCarId,
    config,
    viewMode,
    cameraPreset,
    isExploded,
    isComparisonMode,
    isCinematicReel,
    headlightsOn,
    environment
  } = useCustomizer();

  const { focusTarget, isIgniting } = useAuth();
  const shouldBloom = headlightsOn || !!config?.underbodyNeon || isGatekeeper;

  return (
    <div className="w-full h-full relative overflow-hidden bg-carbon-950 select-none">
      <ErrorBoundary isCanvasOnly fallbackTitle="3D Vehicle Viewport Interruption">
        <Canvas
          shadows
          dpr={[1, 1.5]} // Optimized high-performance locked 60 FPS DPR
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
            stencil: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.95
          }}
          camera={{ position: [3.4, 1.8, 4.2], fov: 45 }}
        >
          <Suspense fallback={null}>
            {/* Photorealistic Studio Lighting, Softbox Lightformers & Contact Shadows */}
            <StudioEnvironment environment={environment} isGatekeeper={isGatekeeper} />

            {/* Interactive Camera & 360 Reel Engine */}
            <CinematicCamera
              viewMode={viewMode}
              cameraPreset={cameraPreset}
              isCinematicReel={isCinematicReel}
              isComparisonMode={isComparisonMode}
            />

            {/* High-Fidelity Vehicle Assembly */}
            <ExplodedRig
              carId={isGatekeeper ? 'thar-4x4' : currentCarId}
              config={
                isGatekeeper
                  ? {
                      ...config,
                      paintColor: '#B01018', // Iconic Rage Red Thar matching reference photo
                      paintFinish: 'metallic',
                      wheelStyle: 'stock', // 5-split-spoke star alloy
                      dualToneRoof: true,
                      roofColor: '#1E2022', // Matte black canopy
                      underbodyNeon: true,
                      bullbar: false,
                      roofRack: false,
                      neonColor: focusTarget === 'email' ? '#FFB800' : '#00F0FF'
                    }
                  : config
              }
              isExploded={isExploded}
              headlightsOn={headlightsOn}
              beamOn={headlightsOn}
              focusTarget={focusTarget}
              isIgniting={isIgniting}
              isComparisonMode={isComparisonMode}
            />

            {/* Subtle Bloom for Glowing Matrix DRLs & Specular Highlights (Bypassed when lights off for max FPS) */}
            {shouldBloom && (
              <EffectComposer multisampling={0} disableNormalPass>
                <Bloom
                  mipmapBlur
                  luminanceThreshold={2.2}
                  luminanceSmoothing={0.2}
                  intensity={0.25}
                  radius={0.6}
                />
              </EffectComposer>
            )}
          </Suspense>
        </Canvas>
      </ErrorBoundary>
    </div>
  );
}
