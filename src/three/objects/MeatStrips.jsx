import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { InstancedBufferAttribute, Object3D, Raycaster, Vector2 } from 'three';
import { roundedCut } from './foodGeometry.js';
import vertexShader from '../shaders/meat.vert.glsl?raw';
import fragmentShader from '../shaders/meat.frag.glsl?raw';

const positions = [
  [-0.87, -0.57], [-0.44, -0.57], [0, -0.57], [0.44, -0.57], [0.87, -0.57],
  [-0.48, 0.54], [0, 0.54], [0.48, 0.54],
];
const overviewPositions = [[-.52, 0], [0, .14], [.52, -.13]];
const stagger = new Float32Array(positions.map((_, index) => index / (positions.length - 1)));

export default function MeatStrips({ controls, reduced, interaction, onFlip, pointer, active, overview = false }) {
  const slices = overview ? overviewPositions : positions;
  const { gl, camera } = useThree();
  const picking = useMemo(() => ({ ray: new Raycaster(), point: new Vector2() }), []);
  const hoverTime = useRef(0);
  const geometry = useMemo(() => {
    const shape = roundedCut(.34,.075,.91,.033);
    shape.setAttribute('aStagger',new InstancedBufferAttribute(stagger,1));
    return shape;
  }, []);
  useEffect(() => () => geometry.dispose(),[geometry]);
  const mesh = useRef(null);
  const material = useRef(null);
  const hovered = useRef(-1);
  const request = useRef(0);
  const transform = useMemo(() => new Object3D(), []);
  const flips = useRef(positions.map(() => ({ turns: 0, started: null })));
  const uniforms = useMemo(() => ({ uStory: { value: 1 }, uCook: { value: 0.75 }, uHover: { value: -1 } }), []);

  function updateSlice(index, angle = 0, lift = 0) {
    const [x, z] = slices[index];
    transform.position.set(x, 0.005 + lift, z);
    transform.rotation.set(0, 0.11 * (index % 3 - 1), angle);
    transform.updateMatrix();
    mesh.current.setMatrixAt(index, transform.matrix);
  }

  function flip(index) {
    const state = flips.current[index];
    if (state.started !== null) return;
    state.turns += 1;
    if (reduced) {
      updateSlice(index, state.turns * Math.PI);
      mesh.current.instanceMatrix.needsUpdate = true;
    } else state.started = performance.now();
    onFlip?.(index);
    interaction.current.invalidate?.();
  }

  useLayoutEffect(() => {
    slices.forEach((_, index) => updateSlice(index));
    mesh.current.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    const click = event => {
      if (!active || interaction.current.dragged) return;
      const rect = gl.domElement.getBoundingClientRect();
      picking.point.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
      picking.ray.setFromCamera(picking.point,camera);
      const hit = picking.ray.intersectObject(mesh.current,false)[0];
      if (hit) flip(hit.instanceId);
    };
    gl.domElement.addEventListener('click',click);
    return () => { gl.domElement.removeEventListener('click', click); if (active) gl.domElement.style.cursor = ''; };
  }, [gl,camera,picking,active,interaction,reduced,onFlip]);

  useFrame((_, delta) => {
    hoverTime.current += Math.min(delta,.1);
    if (hoverTime.current >= .05) {
      hoverTime.current = 0;
      picking.point.set(pointer.current.x,-pointer.current.y);
      picking.ray.setFromCamera(picking.point,camera);
      hovered.current = active && pointer.current.inside ? picking.ray.intersectObject(mesh.current,false)[0]?.instanceId ?? -1 : -1;
      if (active) gl.domElement.style.cursor = hovered.current >= 0 ? 'pointer' : '';
    }
    material.current.uniforms.uStory.value = controls.story.value;
    material.current.uniforms.uCook.value = controls.cook.value;
    material.current.uniforms.uHover.value = hovered.current < 0 ? -1 : stagger[hovered.current];
    if (overview) return;
    if (request.current !== interaction.current.request) {
      request.current = interaction.current.request;
      flip((request.current - 1) % positions.length);
    }
    let changed = false;
    flips.current.forEach((state, index) => {
      if (state.started === null) return;
      const t = reduced ? 1 : Math.min(1, (performance.now() - state.started) / 620);
      const ease = t * t * (3 - 2 * t);
      updateSlice(index, (state.turns - 1 + ease) * Math.PI, Math.sin(t * Math.PI) * 0.52);
      if (t === 1) state.started = null;
      changed = true;
    });
    if (changed) mesh.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={mesh} args={[geometry, undefined, slices.length]} frustumCulled={false}>
    <shaderMaterial ref={material} vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} />
  </instancedMesh>;
}
