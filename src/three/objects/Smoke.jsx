import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { AdditiveBlending, NormalBlending } from 'three';
import vertexShader from '../shaders/smoke.vert.glsl?raw';
import fragmentShader from '../shaders/smoke.frag.glsl?raw';

const count = 64;
const positions = new Float32Array(count * 3);
const seeds = Float32Array.from({ length: count }, (_, index) => (index * 0.61803399) % 1);
export default function Smoke({ controls, steam = false }) {
  const geometry = useRef();
  const mobile = useThree(state => state.size.width <= 640);
  const smokeUniforms = useMemo(() => ({
    uTime: { value: 0 }, uCook: { value: 0 }, uSize: { value: steam ? .32 : 1 },
  }), [steam]);
  useEffect(() => {
    geometry.current.setDrawRange(0, steam ? (mobile ? 8 : 18) : mobile ? 24 : count);
  }, [mobile, steam]);
  const material = useRef(null);
  useFrame(() => {
    material.current.uniforms.uTime.value = controls.time.value;
    material.current.uniforms.uCook.value = controls.cook.value;
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry ref={geometry}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={smokeUniforms}
        transparent
        depthWrite={false}
        blending={steam ? NormalBlending : AdditiveBlending}
      />
    </points>
  );
}
