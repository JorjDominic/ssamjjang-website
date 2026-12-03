import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, Plane, Vector2, Vector3 } from 'three';
import { stations } from './stations.js';

const fogTints = ['#151512','#141a14','#201811','#1b151c','#211913'];
export default function WorldAtmosphere({ progress, pointer, reduced }) {
  const glow = useRef(), wash = useRef();
  const location = useRef(progress.current * 4);
  const { gl, invalidate } = useThree();
  const resources = useMemo(() => ({
    light: stations.map(item => new Color(item.lightColor)),
    fog: fogTints.map(color => new Color(color)),
    color: new Color(), tint: new Color(), point: new Vector3(), plane: new Plane(new Vector3(0,1,0), .45), screen: new Vector2(),
  }), []);
  useEffect(() => () => document.documentElement.style.removeProperty('--world-background'), []);
  useEffect(() => {
    const redraw = () => invalidate();
    gl.domElement.addEventListener('pointermove', redraw, { passive: true });
    return () => gl.domElement.removeEventListener('pointermove', redraw);
  }, [gl, invalidate]);
  useFrame(({ camera, raycaster, scene }, delta) => {
    const destination = Math.min(4, Math.max(0, progress.current * 4));
    location.current = reduced ? Math.round(destination) : location.current + (destination-location.current)*(1-Math.exp(-7*Math.min(delta,.1)));
    const value = location.current;
    const i = Math.min(3, Math.floor(value)), t = value-i;
    resources.color.copy(resources.light[i]).lerp(resources.light[i+1],t);
    resources.tint.copy(resources.fog[i]).lerp(resources.fog[i+1],t);
    if (scene.fog) scene.fog.color.copy(resources.tint);
    const background = '#' + resources.tint.getHexString();
    document.documentElement.style.setProperty('--world-background',background);
    gl.domElement.dataset.station = stations[Math.round(value)].id;
    wash.current.color.copy(resources.color);
    if (Math.round(value) >= 3) gl.domElement.style.cursor = '';
    resources.screen.set(pointer.current.x,-pointer.current.y);
    raycaster.setFromCamera(resources.screen,camera);
    if (raycaster.ray.intersectPlane(resources.plane,resources.point)) {
      resources.point.x = Math.max(-2,Math.min(22,resources.point.x));
      resources.point.z = Math.max(-2.2,Math.min(2.2,resources.point.z));
      resources.point.y = 1.5;
      glow.current.position.lerp(resources.point,reduced ? 1 : 1-Math.exp(-8*Math.min(delta,.05)));
    }
  });
  return <>
    <pointLight ref={glow} position={[0,1.5,0]} color="#ffbd76" intensity={reduced ? 4 : 10} distance={5} />
    <directionalLight ref={wash} position={[6,7,3]} intensity={.45} />
  </>;
}
