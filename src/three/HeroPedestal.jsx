import React, { useImperativeHandle, useMemo, useRef } from 'react';
import { AdditiveBlending, Color } from 'three';
import { damp } from '../utils/damp.js';

const flat = [-Math.PI / 2, 0, 0];
const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const fragmentShader = `
  varying vec2 vUv;
  uniform vec3 tint;
  uniform float strength;
  void main() {
    float distanceFromCenter = length(vUv * 2.0 - 1.0);
    float falloff = 1.0 - smoothstep(0.06, 1.0, distanceFromCenter);
    gl_FragColor = vec4(tint, falloff * falloff * strength);
    #include <colorspace_fragment>
  }
`;

export default function HeroPedestal({ ref, accent, foot, radius }) {
  const group = useRef(null);
  const body = useRef(null);
  const rim = useRef(null);
  const shadow = useRef(null);
  const glow = useRef(0);
  const palette = useMemo(() => {
    const tint = new Color(accent);
    return {
      body: new Color('#2e261f').lerp(tint, .16),
      rim: new Color('#78624b').lerp(tint, .42),
      pool: { tint: { value: tint }, strength: { value: 0 } },
      shadow: { tint: { value: new Color('#180e09') }, strength: { value: 0 } },
    };
  }, [accent]);

  useImperativeHandle(ref, () => ({
    paint(opacity, height, focused, reduced, delta) {
      group.current.visible = opacity > .005;
      if (!group.current.visible) return;
      body.current.opacity = opacity;
      rim.current.opacity = opacity;
      const rise = Math.max(0, height);
      const spread = 1 + rise * .85;
      shadow.current.scale.set(spread, spread, 1);
      palette.shadow.strength.value = opacity * Math.max(.18, .65 - rise * 1.9);
      const target = focused ? .72 : .38;
      glow.current = reduced ? target : damp(glow.current, target, 8, delta);
      palette.pool.strength.value = glow.current * opacity;
    },
  }), [palette]);

  return (
    <group ref={group} position={[0, foot, 0]}>
      <mesh position={[0, -.082, 0]}>
        <cylinderGeometry args={[radius, radius * 1.015, .145, 40]} />
        <meshStandardMaterial ref={body} color={palette.body} roughness={.72} transparent />
      </mesh>
      <mesh position={[0, -.011, 0]}>
        <cylinderGeometry args={[radius * .99, radius, .025, 40]} />
        <meshStandardMaterial ref={rim} color={palette.rim} roughness={.48} transparent />
      </mesh>
      <mesh ref={shadow} position={[0, .007, 0]} rotation={flat}>
        <planeGeometry args={[radius * 1.8, radius * 1.22]} />
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader}
          uniforms={palette.shadow} transparent depthWrite={false} />
      </mesh>
      <mesh position={[0, -.16, 0]} rotation={flat}>
        <planeGeometry args={[radius * 4.05, radius * 4.05]} />
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader}
          uniforms={palette.pool} blending={AdditiveBlending} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}
