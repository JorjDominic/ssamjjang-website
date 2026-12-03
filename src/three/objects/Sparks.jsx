import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { AdditiveBlending } from 'three';

export default function Sparks({ time, reduced }) {
  const geometry=useRef(), material=useRef();
  const mobile=useThree(state=>state.size.width<=640);
  const data=useMemo(()=>({positions:new Float32Array(24*3),seeds:Float32Array.from({length:24},(_,i)=>(i*.6180339)%1),uniforms:{uTime:{value:0}}}),[]);
  useEffect(()=>{geometry.current.setDrawRange(0,reduced ? 0 : mobile ? 8 : 24);},[mobile,reduced]);
  useFrame(()=>{material.current.uniforms.uTime.value=time.value;});
  return <points frustumCulled={false}>
    <bufferGeometry ref={geometry}><bufferAttribute attach="attributes-position" args={[data.positions,3]} /><bufferAttribute attach="attributes-aSeed" args={[data.seeds,1]} /></bufferGeometry>
    <shaderMaterial ref={material} uniforms={data.uniforms} transparent depthWrite={false} blending={AdditiveBlending}
      vertexShader={`attribute float aSeed; uniform float uTime; varying float vAlpha;
      void main(){float life=fract(aSeed+uTime*(.12+aSeed*.06));float angle=aSeed*71.0;vec3 p=vec3(cos(angle)*(.7+life*.4),.05+life*1.6,sin(angle)*(.8+life*.3));vec4 v=modelViewMatrix*vec4(p,1.0);vAlpha=sin(life*3.14159)*(1.0-life);gl_PointSize=clamp(17.0/max(1.0,-v.z),1.0,4.0);gl_Position=projectionMatrix*v;}`}
      fragmentShader={`varying float vAlpha; void main(){float a=1.0-smoothstep(.1,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(1.0,.35,.055,a*vAlpha); #include <colorspace_fragment> }`.replace('#include <colorspace_fragment>', '\n#include <colorspace_fragment>\n')} />
  </points>;
}
