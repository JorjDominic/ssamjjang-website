import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import Grill from './objects/Grill.jsx';
import ImportedGrill from './objects/ImportedGrill.jsx';
import MeatStrips from './objects/MeatStrips.jsx';
import Sparks from './objects/Sparks.jsx';
import Smoke from './objects/Smoke.jsx';
import Banchan from './objects/Banchan.jsx';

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
export default function RestaurantScene({ x, active, showingSsam, pointer, reduced, onCook, interaction, onFlip, ssam, onIngredient, grillParts }) {
  const grill = useRef(null);
  const controls = useRef({ story: { value: 1 }, cook: { value: .75 }, time: { value: 0 } }).current;
  const usingGrill = active && !showingSsam && !grillParts;

  useFrame((_, delta) => {
    if (!active) return;
    controls.cook.value = interaction.current.cook;
    onCook(controls.cook.value);
    if (!reduced) controls.time.value += Math.min(delta, .05);
    const blend = reduced ? 1 : 1 - Math.exp(-12 * Math.min(delta, .1));
    const yaw = Math.PI / 8 + interaction.current.yaw + (reduced ? 0 : pointer.current.x * .025);
    const pitch = -.045 + interaction.current.pitch + (reduced ? 0 : pointer.current.y * .012);
    grill.current.rotation.y += (yaw - grill.current.rotation.y) * blend;
    grill.current.rotation.x += (pitch - grill.current.rotation.x) * blend;
  }, -1);

  return (
    <group position={[x, 0, 0]}>
      <mesh position={[1.4, -.65, 0]}>
        <boxGeometry args={[7.8, .3, 4.5]} />
        <meshStandardMaterial color="#3b281c" roughness={.6} onBeforeCompile={woodGrain} />
      </mesh>
      <group ref={grill} rotation={[-.045, Math.PI / 8, -.028]}>
        {grillParts ? !showingSsam && <ImportedGrill parts={grillParts} /> : (
          <>
            <Grill time={controls.time} reduced={reduced} />
            <MeatStrips pointer={pointer} controls={controls} reduced={reduced}
              active={usingGrill} interaction={interaction} onFlip={onFlip} />
            <Smoke controls={controls} />
            <Sparks time={controls.time} reduced={reduced} />
          </>
        )}
      </group>
      <group position={[-2.65, 0, 0]} visible={!grillParts || showingSsam}>
        <Banchan ssam={ssam} onIngredient={onIngredient} active={active && showingSsam} pointer={pointer} reduced={reduced} />
      </group>
    </group>
  );
}
