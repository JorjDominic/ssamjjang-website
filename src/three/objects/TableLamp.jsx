import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

export default function TableLamp({ bookingPulse, reduced, time }) {
  const lamp = useRef(), light = useRef(), bulb = useRef();
  const start = useRef(-10000);
  const { invalidate, gl } = useThree();
  useEffect(() => {
    if (!bookingPulse) return;
    start.current = performance.now();
    gl.domElement.dataset.bookingPulse = String(bookingPulse);
    invalidate();
  }, [bookingPulse, gl, invalidate]);
  useFrame(() => {
    const age = (performance.now() - start.current) / 1000;
    const duration = reduced ? .15 : 1.2;
    const flare = age < duration ? (reduced ? .5 : Math.exp(-age * 4)) : 0;
    lamp.current.rotation.z = reduced ? 0 : Math.sin(time.value * .65) * .025;
    light.current.intensity = 115 + flare * 145;
    bulb.current.emissiveIntensity = 2 + flare * 3;
    gl.domElement.dataset.lampFlare = flare.toFixed(2);
    if (age < duration) invalidate();
  });
  return <group position={[10, 5.2, 0]} ref={lamp}>
    <mesh position={[0, 1.5, 0]}><cylinderGeometry args={[.018,.018,3,8]} /><meshStandardMaterial color="#232323" roughness={.8} /></mesh>
    <mesh position={[0, -.28, 0]}><coneGeometry args={[1.05,.72,40,1,true]} /><meshStandardMaterial color="#25332f" metalness={.7} roughness={.32} side={2} /></mesh>
    <mesh position={[0, -.63, 0]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[1.05,.035,8,48]} /><meshStandardMaterial color="#cba568" metalness={.8} roughness={.25} /></mesh>
    <mesh position={[0,-.49,0]} scale={[1,1.2,1]}><sphereGeometry args={[.19,16,12]} /><meshStandardMaterial ref={bulb} color="#fff1c2" emissive="#ffbb63" emissiveIntensity={2} toneMapped={false} /></mesh>
    <pointLight ref={light} position={[0,-.8,0]} color="#ffd2a0" intensity={115} distance={23} decay={2} />
  </group>;
}
