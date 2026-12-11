import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color } from 'three';
import { damp } from '../../utils/damp.js';
import grillUrl from '../../../korean_bbq_v3.glb?url';
import { disposeGrillModel, readGrillModel } from './readGrillModel.js';

export function useImportedGrill() {
  const [parts, setParts] = useState(null);
  const invalidate = useThree(state => state.invalidate);

  useEffect(() => {
    const request = new AbortController();
    let batches = [];

    async function load() {
      try {
        const response = await fetch(grillUrl, { signal: request.signal });
        if (!response.ok) throw new Error(`GLB request returned ${response.status}`);
        const buffer = await response.arrayBuffer();
        if (request.signal.aborted) return;
        batches = readGrillModel(buffer);
        if (batches.length) setParts(batches);
      } catch (error) {
        if (!request.signal.aborted) console.warn('Could not load the supplied grill model. Using the procedural grill.', error);
      }
    }

    load();
    return () => {
      request.abort();
      disposeGrillModel(batches);
    };
  }, []);

  useEffect(() => { invalidate(); }, [invalidate, parts]);
  return parts;
}

const seared = new Color('#99522d');

function PorkSlice({ part, action, active, reduced, onCook, onSlice }) {
  const mesh = useRef(null);
  const motion = useRef({ elapsed: 0, revision: -1 });
  useFrame((_, delta) => {
    const state = motion.current;
    const slice = action?.current.slices[part.slice];
    if (!slice) return;
    if (state.revision !== slice.revision) {
      state.revision = slice.revision;
      state.elapsed = 0;
      mesh.current.rotation.z = 0;
    }
    if (active && slice.started) {
      state.elapsed = Math.min(1, state.elapsed + Math.min(delta, .05) / 4);
      if (reduced) state.elapsed = 1;
    }
    part.material.color.copy(part.baseColor).lerp(seared, state.elapsed);
    if (active && slice.started) onCook(state.elapsed);
    const angle = reduced ? slice.turns * Math.PI
      : damp(mesh.current.rotation.z, slice.turns * Math.PI, 10, Math.min(delta, .05));
    mesh.current.rotation.z = angle;
    mesh.current.position.y = part.center.y + (reduced ? 0 : .32 * Math.abs(Math.sin(angle)));
  });
  return <mesh ref={mesh} position={part.center} geometry={part.geometry} material={part.material}
    onClick={active ? event => { event.stopPropagation(); onSlice(part.slice); } : undefined} />;
}

export default function ImportedGrill({ parts, isolatedMaterials = false, action, active, reduced, onCook, onSlice }) {
  const displayParts = useMemo(() => isolatedMaterials
    ? parts.map(part => ({ ...part, material: part.material.clone(), baseColor: part.material.color.clone() }))
    : parts, [isolatedMaterials, parts]);
  useEffect(() => {
    if (isolatedMaterials) return () => displayParts.forEach(({ material }) => material.dispose());
  }, [displayParts, isolatedMaterials]);
  return (
    <group position={[0, -.54, 0]} scale={1.2} dispose={null}>
      {displayParts.map(part => part.center && isolatedMaterials
        ? <PorkSlice key={part.material.uuid} {...{ part, action, active, reduced, onCook, onSlice }} />
        : <mesh key={part.material.uuid} position={part.center ?? undefined} geometry={part.geometry} material={part.material} />)}
    </group>
  );
}
