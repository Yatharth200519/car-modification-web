import React, { useState, useEffect } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export function HybridCarModel({
  carId,
  paintMaterial,
  fallbackProcedural
}) {
  const [customModel, setCustomModel] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const modelUrl = `/models/${carId}.glb`;

    // Check if external GLB file exists at /models/<carId>.glb
    fetch(modelUrl, { method: 'HEAD' })
      .then(res => {
        if (!res.ok) throw new Error('No local GLB file');
        const loader = new GLTFLoader();
        loader.load(
          modelUrl,
          (gltf) => {
            if (!isMounted) return;
            const scene = gltf.scene.clone();

            // Apply custom PBR paint material to relevant body meshes
            scene.traverse((child) => {
              if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
                const name = (child.name || '').toLowerCase();
                if (
                  name.includes('body') ||
                  name.includes('paint') ||
                  name.includes('car_paint') ||
                  name.includes('exterior')
                ) {
                  child.material = paintMaterial;
                }
              }
            });

            setCustomModel(scene);
            setLoadFailed(false);
          },
          undefined,
          () => {
            if (isMounted) setLoadFailed(true);
          }
        );
      })
      .catch(() => {
        if (isMounted) setLoadFailed(true);
      });

    return () => {
      isMounted = false;
    };
  }, [carId, paintMaterial]);

  // If a valid high-poly custom GLB model exists, render it
  if (customModel && !loadFailed) {
    return <primitive object={customModel} scale={1} />;
  }

  // Otherwise render the high-detail procedural assembly (guaranteed zero broken links)
  return fallbackProcedural;
}
