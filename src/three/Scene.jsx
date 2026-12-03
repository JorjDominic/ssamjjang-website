import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import BranchSign from './objects/BranchSign.jsx';
import TableLamp from './objects/TableLamp.jsx';
import WorldAtmosphere from './WorldAtmosphere.jsx';
import Grill from './objects/Grill.jsx';
import MeatStrips from './objects/MeatStrips.jsx';
import Sparks from './objects/Sparks.jsx';
import Smoke from './objects/Smoke.jsx';
import CameraRig from './rig/CameraRig.jsx';
import TableSettings from './objects/TableSettings.jsx';
import MenuTable from './objects/MenuTable.jsx';
import Banchan from './objects/Banchan.jsx';
import GrillLighting from './GrillLighting.jsx';

function woodGrain(shader) {
  shader.vertexShader='varying vec3 vWood;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWood=position;');
  shader.fragmentShader='varying vec3 vWood;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float grain=sin(vWood.z*110.0+sin(vWood.x*.9+vWood.z*4.0)*4.0);
    float fine=sin(vWood.z*370.0+sin(vWood.x*2.0)*3.0);
    float seam=smoothstep(.485,.5,abs(fract(vWood.z*1.4)-.5));
    diffuseColor.rgb *= .84 + grain*.09+fine*.035;
    diffuseColor.rgb *= 1.0-seam*.5;
  `);
}
export default function Scene({ progress, pointer, reduced, onCook, interaction, onFlip, ssam, onIngredient, dishIndex, onDish, branch, bookingPulse }) {
  const grill = useRef(null);
  const initial = 1;
  const controls = useRef({
    story: { value: initial },
    cook: { value: 0.75 },
    time: { value: 0 },
  }).current;

  useFrame((_, delta) => {
    controls.story.value = 1;
    controls.cook.value = interaction.current.cook;
    onCook(controls.cook.value);
    if (!reduced) controls.time.value += Math.min(delta, 0.05);
    const blend = reduced ? 1 : 1 - Math.exp(-12 * Math.min(delta, 0.1));
    grill.current.rotation.y += (Math.PI / 8 + interaction.current.yaw + (reduced ? 0 : pointer.current.x*.025) - grill.current.rotation.y) * blend;
    grill.current.rotation.x += (-0.045 + interaction.current.pitch + (reduced ? 0 : pointer.current.y*.012) - grill.current.rotation.x) * blend;
  }, -1);

  return (
    <>
      <GrillLighting time={controls.time} reduced={reduced} />
      <group ref={grill} rotation={[-0.045, Math.PI / 8, -0.028]}>
        <Grill time={controls.time} reduced={reduced} />
        <MeatStrips pointer={pointer} progress={progress} controls={controls} reduced={reduced} interaction={interaction} onFlip={onFlip} />
        <Smoke controls={controls} />
        <Sparks time={controls.time} reduced={reduced} />
      </group>
      <mesh position={[9, -.65, 0]}>
        <boxGeometry args={[24, .3, 5]} />
        <meshStandardMaterial color="#3b281c" roughness={.6} onBeforeCompile={woodGrain} />
      </mesh>
      <TableSettings />
      <BranchSign branch={branch} reduced={reduced} />
      <TableLamp bookingPulse={bookingPulse} reduced={reduced} time={controls.time} />
      <WorldAtmosphere progress={progress} pointer={pointer} reduced={reduced} />
      <Banchan ssam={ssam} onIngredient={onIngredient} progress={progress} pointer={pointer} reduced={reduced} />
      <MenuTable progress={progress} pointer={pointer} reduced={reduced} dishIndex={dishIndex} onDish={onDish} />
      <hemisphereLight args={['#cbd9df', '#25130c', .65]} />
      <CameraRig progress={progress} pointer={pointer} reduced={reduced} time={controls.time} />
    </>
  );
}
