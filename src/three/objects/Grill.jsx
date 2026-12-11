import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, Object3D, Vector2 } from 'three';
import coalsFragment from '../shaders/coals.frag.glsl?raw';

const coalsVertex = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// Cross-section of the spun metal dish, from its outer wall up and over the lip.
const profile = [
  [1.64, -0.43], [1.76, -0.25], [1.79, -0.08], [1.78, -0.035],
  [1.75, -0.014], [1.71, -0.016], [1.68, -0.045], [1.59, -0.063],
  [1.56, -0.09], [1.52, -0.26],
].map(([radius, height]) => new Vector2(radius, height));

const bars = Array.from({ length: 17 }, (_, i) => {
  const x = (i - 8) * 0.184;
  return { x, length: 2 * Math.sqrt(1.6 ** 2 - x ** 2) };
});

export default function Grill({ time, reduced }) {
  const grate = useRef(), charcoal = useRef();
  const dummy = useMemo(() => new Object3D(), []);
  const coalsUniforms = useMemo(() => ({ uTime: { value: 0 }, uIgnition: { value: 0 } }), []);
  useLayoutEffect(() => {
    bars.forEach(({x,length},i) => {
      dummy.position.set(x,-.056,0);dummy.rotation.set(Math.PI/2,0,0);dummy.scale.set(.026,length,.026);dummy.updateMatrix();grate.current.setMatrixAt(i,dummy.matrix);
    });
    for(let i=0;i<70;i++) {
      const angle=i*2.399,r=1.32*Math.sqrt((i+.5)/70);
      dummy.position.set(Math.cos(angle)*r,-.19,Math.sin(angle)*r);
      dummy.rotation.set(i*.7,i*.4,i*.9);dummy.scale.set(.12+(i%3)*.018,.065+(i%4)*.007,.10+(i%5)*.012);dummy.updateMatrix();charcoal.current.setMatrixAt(i,dummy.matrix);
      charcoal.current.setColorAt(i,new Color(i%4===0 ? '#782107' : i%3===0 ? '#302427' : '#272122'));
    }
    grate.current.instanceMatrix.needsUpdate=true;charcoal.current.instanceMatrix.needsUpdate=true;charcoal.current.instanceColor.needsUpdate=true;
  },[dummy]);
  const material = useRef(null);
  useFrame(() => {
    material.current.uniforms.uTime.value = time.value;
    material.current.uniforms.uIgnition.value = reduced ? 1 : Math.min(1, time.value / 1.5);
  });

  return (
    <group>
      <mesh>
        <latheGeometry args={[profile, 112]} />
        <meshStandardMaterial color="#656064" metalness={0.83} roughness={0.32} />
      </mesh>
      <mesh position={[0, -0.33, 0]}>
        <cylinderGeometry args={[1.74, 1.62, 0.19, 96]} />
        <meshStandardMaterial color="#262225" metalness={0.73} roughness={0.45} />
      </mesh>
      <mesh position={[0, -0.223, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.56, 96]} />
        <shaderMaterial ref={material} vertexShader={coalsVertex} fragmentShader={coalsFragment} uniforms={coalsUniforms} />
      </mesh>
      <instancedMesh ref={charcoal} args={[undefined,undefined,70]}>
        <icosahedronGeometry args={[1,1]} />
        <meshStandardMaterial roughness={.95} emissive="#ad2b06" emissiveIntensity={.13} />
      </instancedMesh>
      <mesh position={[0,-.028,0]} rotation={[-Math.PI/2,0,0]}>
        <torusGeometry args={[1.73,.025,8,80]} />
        <meshStandardMaterial color="#b7a99b" metalness={.95} roughness={.23} />
      </mesh>
      {[-1,1].map(side => <group key={side} position={[side*1.77,-.19,0]} rotation={[Math.PI/2,0,side*Math.PI/2]}>
        <mesh><torusGeometry args={[.2,.04,8,24,Math.PI]} /><meshStandardMaterial color="#393436" metalness={.8} roughness={.3} /></mesh>
      </group>)}
      <group rotation={[0, 0.29, 0]}>
        <instancedMesh ref={grate} args={[undefined,undefined,bars.length]}>
          <cylinderGeometry args={[1,1,1,10]} />
          <meshStandardMaterial color="#817a72" roughness={.27} metalness={.92} />
        </instancedMesh>
      </group>
    </group>
  );
}
