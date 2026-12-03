import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { LatheGeometry, Object3D, Vector2 } from 'three';
import { ceramicPlate } from './foodGeometry.js';

// Table settings continue into the later stations; no placeholder blocks.
export default function TableSettings() {
  const plates=useRef(), cups=useRef(), sticks=useRef();
  const resources=useMemo(()=>({
    plate:ceramicPlate(),
    cup:new LatheGeometry([[0,0],[.16,0],[.18,.04],[.2,.43],[.19,.45],[.17,.44],[.15,.08],[0,.08]].map(p=>new Vector2(...p)),32),
    dummy:new Object3D(),
  }),[]);
  useEffect(()=>()=>{resources.plate.dispose();resources.cup.dispose();},[resources]);
  useLayoutEffect(()=>{
    const d=resources.dummy;
    for(let i=0;i<6;i++) {
      const x=16.5+(i%3)*2.1,z=i<3 ? -1.2 : 1.2;
      d.position.set(x,-.55,z);d.rotation.set(0,0,0);d.scale.setScalar(.8);d.updateMatrix();plates.current.setMatrixAt(i,d.matrix);
      d.position.set(x+.75,-.5,z-.22);d.scale.setScalar(1);d.updateMatrix();cups.current.setMatrixAt(i,d.matrix);
      for(let j=0;j<2;j++){
        d.position.set(x+.7+j*.08,-.475,z+.35);d.rotation.set(Math.PI/2,0,-.12);d.scale.set(.012,.85,.012);d.updateMatrix();sticks.current.setMatrixAt(i*2+j,d.matrix);
      }
    }
    [plates,cups,sticks].forEach(ref=>{ref.current.instanceMatrix.needsUpdate=true;});
  },[resources]);
  return <group>
    <instancedMesh ref={plates} args={[resources.plate,undefined,6]}><meshStandardMaterial color="#304a46" roughness={.3} metalness={.03}/></instancedMesh>
    <instancedMesh ref={cups} args={[resources.cup,undefined,6]}><meshStandardMaterial color="#c0b297" roughness={.32}/></instancedMesh>
    <instancedMesh ref={sticks} args={[undefined,undefined,12]}><cylinderGeometry args={[1,.6,1,8]}/><meshStandardMaterial color="#a79d87" metalness={.8} roughness={.25}/></instancedMesh>
  </group>;
}
