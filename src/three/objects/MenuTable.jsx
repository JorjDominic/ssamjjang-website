import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, DoubleSide, Object3D, Raycaster, Vector2 } from 'three';
import { ceramicPlate, roundedCut, ingredientGeometry, cabbage, leafDetail, surfaceDetail } from './foodGeometry.js';
import { damp } from '../../utils/damp.js';

const centers = [[11.3,-.95],[13.3,-.95],[11.3,1.05],[13.3,1.05]];
const counts = [6,18,16,5];
const foodColors = ['#c58b59','#754125','#b74a21','#548a2e'];
const baseColors = ['#2f4443','#ded2af','#344440','#d3c8a6'];

function porkDetail(shader) {
  surfaceDetail(shader);
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float fat=smoothstep(.43,.7,sin(vFoodPos.x*39.0+sin(vFoodPos.z*11.0)));
    float sear=pow(.5+.5*sin(vFoodPos.z*43.0+vFoodPos.x*5.0),14.0);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.58,.35),fat*.65);
    diffuseColor.rgb*=1.0-sear*.7;
  `);
}
export default function MenuTable({ progress, pointer, reduced, dishIndex, onDish }) {
  const { gl, camera, invalidate }=useThree();
  const plates=useRef(), food=useRef([]), garnish=useRef();
  const hovered=useRef(-1), lifts=useRef([0,0,0,0]), timer=useRef(0);
  const resources=useMemo(() => ({plate:ceramicPlate(), food:[roundedCut(.28,.08,.85,.035),ingredientGeometry(0),ingredientGeometry(0),cabbage()], colors:baseColors.map(c=>new Color(c)), highlight:new Color('#f4c58c'), dummy:new Object3D(), ray:new Raycaster(), point:new Vector2()}),[]);
  useEffect(()=>()=>{resources.plate.dispose();resources.food.forEach(g=>g.dispose());},[resources]);
  useEffect(()=>{invalidate();},[dishIndex,invalidate]);
  useEffect(()=>{
    let down=null;
    const pointerDown=event=>{down=[event.clientX,event.clientY];};
    const click=event=>{
      if(down && Math.hypot(event.clientX-down[0],event.clientY-down[1])>8) return;
      if(Math.round(progress.current*4)!==2) return;
      const rect=gl.domElement.getBoundingClientRect();
      resources.point.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);
      resources.ray.setFromCamera(resources.point,camera);
      const hit=resources.ray.intersectObject(plates.current,false)[0];
      if(hit) onDish(hit.instanceId);
    };
    gl.domElement.addEventListener('pointerdown',pointerDown);
    gl.domElement.addEventListener('click',click);
    return ()=>{gl.domElement.removeEventListener('pointerdown',pointerDown);gl.domElement.removeEventListener('click',click);};
  },[gl,camera,onDish,progress,resources]);
  useFrame((_,delta)=>{
    const active=Math.round(progress.current*4)===2;
    timer.current+=Math.min(delta,.1);
    if(timer.current>.05){
      timer.current=0;
      resources.point.set(pointer.current.x,-pointer.current.y);
      resources.ray.setFromCamera(resources.point,camera);
      hovered.current=active ? resources.ray.intersectObject(plates.current,false)[0]?.instanceId ?? -1 : -1;
      if(active) gl.domElement.style.cursor=hovered.current>=0 ? 'pointer' : '';
    }
    let animating=false;
    const d=resources.dummy;
    for(let i=0;i<4;i++){
      const desired=active && (hovered.current===i || dishIndex===i) ? .18 : 0;
      lifts.current[i]=reduced ? desired : damp(lifts.current[i],desired,10,Math.min(delta,.05));
      if(Math.abs(lifts.current[i]-desired)>.0001) animating=true;
      const [x,z]=centers[i],y=-.55+lifts.current[i];
      d.position.set(x,y,z);d.rotation.set(reduced ? 0 : pointer.current.y*.012,0,reduced ? 0 : -pointer.current.x*.012);d.scale.setScalar(1);d.updateMatrix();plates.current.setMatrixAt(i,d.matrix);
      plates.current.setColorAt(i,hovered.current===i ? resources.highlight : resources.colors[i]);
      for(let j=0;j<counts[i];j++){
        const angle=j*2.399, radius=.5*Math.sqrt((j+.5)/counts[i]);
        d.position.set(x+Math.cos(angle)*radius,y+.17+(j%3)*.025,z+Math.sin(angle)*radius);
        d.rotation.set(i===3 ? .15 : .08*Math.sin(j),i===0 ? -.3+(j%2)*.2 : angle,i===3 ? -.2 : .15*Math.cos(j));
        if(i===0){d.position.set(x+(j%3-1)*.32,y+.2+Math.floor(j/3)*.025,z+(Math.floor(j/3)-.5)*.7);d.scale.setScalar(.85);}
        else if(i===1)d.scale.set(.31,.19,.25);
        else if(i===2)d.scale.set(.24,.25,.26);
        else d.scale.set(.36,.8,.4);
        d.updateMatrix();food.current[i].setMatrixAt(j,d.matrix);
      }
      food.current[i].instanceMatrix.needsUpdate=true;
      for(let j=0;j<22;j++){
        const angle=j*2.399, radius=.48*Math.sqrt((j+.5)/22);
        d.position.set(x+Math.cos(angle)*radius,y+.3+(j%4)*.008,z+Math.sin(angle)*radius);
        d.rotation.set(.3,angle,.25);d.scale.set(.012,.007,.025);d.updateMatrix();garnish.current.setMatrixAt(i*22+j,d.matrix);
      }
    }
    plates.current.instanceMatrix.needsUpdate=true;
    if(plates.current.instanceColor) plates.current.instanceColor.needsUpdate=true;
    garnish.current.instanceMatrix.needsUpdate=true;
    if(animating) invalidate();
  });
  return <group>
    <instancedMesh ref={plates} args={[resources.plate,undefined,4]} frustumCulled={false}><meshStandardMaterial roughness={.28} metalness={.035} /></instancedMesh>
    {foodColors.map((color,i)=><instancedMesh key={color} ref={el=>{food.current[i]=el;}} args={[resources.food[i],undefined,counts[i]]} frustumCulled={false}>
      <meshStandardMaterial color={color} roughness={i===3 ? .65 : .38} side={i===3 ? DoubleSide : undefined} onBeforeCompile={i===0 ? porkDetail : i===3 ? leafDetail : surfaceDetail} />
    </instancedMesh>)}
    <instancedMesh ref={garnish} args={[undefined,undefined,88]} frustumCulled={false}><sphereGeometry args={[1,6,4]} /><meshStandardMaterial color="#e9cfa0" roughness={.7} /></instancedMesh>
    <pointLight position={[12,3.8,2]} intensity={55} color="#ffe4c2" distance={9} />
    <pointLight position={[14,2,-2]} intensity={24} color="#c4dbe3" distance={7} />
  </group>;
}
