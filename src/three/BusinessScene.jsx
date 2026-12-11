import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { roundedCut } from './objects/foodGeometry.js';
import HeroModels from './HeroModels.jsx';
import CameraRig from './rig/CameraRig.jsx';
import { useImportedGrill } from './objects/ImportedGrill.jsx';

export default function BusinessScene({ story, reduced, onGrillReady, restaurantActive, ...modelProps }) {
  const invalidate = useThree(state => state.invalidate);
  const geometry = useMemo(() => roundedCut(1, 1, 1, .14), []);
  const grillParts = useImportedGrill();
  const time = useRef({ value: 0 });

  useEffect(() => { onGrillReady(Boolean(grillParts)); }, [grillParts, onGrillReady]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => { invalidate(); }, [invalidate, restaurantActive]);
  useFrame((_, delta) => {
    if (!reduced) time.current.value += Math.min(delta, .05);
  });

  return (
    <>
      <HeroModels {...modelProps} geometry={geometry} story={story} time={time.current}
        grillParts={grillParts} reduced={reduced} restaurantActive={restaurantActive} />
      <CameraRig story={story} reduced={reduced} />
    </>
  );
}
