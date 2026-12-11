import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Color, Plane, Vector2, Vector3 } from 'three';
import { stations } from './stations.js';

const backdropVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const backdropFragment = /* glsl */ `
  varying vec2 vUv;
  uniform vec3 uTint;
  uniform vec2 uPointer;
  uniform float uAspect;
  uniform float uTime;

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    vec2 origin = vec2(0.03 * sin(uTime * 0.4), 0.09) + uPointer * 0.13;
    vec2 pool = (p - origin) * vec2(1.0, 1.5);
    float light = 1.0 - smoothstep(0.06, 0.76, length(pool));
    float ground = smoothstep(-0.46, 0.15, p.y);
    float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
    float exposure = 0.89 + light * 0.17 + ground * 0.055 + grain * 0.014;
    gl_FragColor = vec4(uTint * exposure, 1.0);
    #include <colorspace_fragment>
  }
`;

export default function WorldAtmosphere({ progress, pointer, reduced, hero }) {
  const glow = useRef(), wash = useRef();
  const location = useRef(progress.current * (stations.length - 1));
  const theme = useRef(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  const { gl, invalidate } = useThree();
  const resources = useMemo(() => ({
    light: stations.map(item => new Color(item.lightColor)),
    fog: {
      light: stations.map(station => new Color(station.lightFog)),
      dark: stations.map(station => new Color(station.darkFog)),
    },
    color: new Color(), heroFog: new Color(), point: new Vector3(), plane: new Plane(new Vector3(0,1,0), .45), screen: new Vector2(),
    backdrop: {
      uTint: { value: new Color() },
      uPointer: { value: new Vector2() },
      uAspect: { value: 1 },
      uTime: { value: 0 },
    },
  }), []);
  useEffect(() => {
    const root = document.documentElement;
    const updateTheme = () => {
      theme.current = root.dataset.theme === 'dark' ? 'dark' : 'light';
      resources.heroFog.set(getComputedStyle(root).getPropertyValue('--color-background').trim());
      invalidate();
    };
    const observer = new MutationObserver(updateTheme);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    updateTheme();
    return () => observer.disconnect();
  }, [invalidate, resources]);
  useEffect(() => {
    const redraw = () => invalidate();
    gl.domElement.addEventListener('pointermove', redraw, { passive: true });
    return () => gl.domElement.removeEventListener('pointermove', redraw);
  }, [gl, invalidate]);
  useFrame(({ camera, raycaster, scene, size }, delta) => {
    const step = Math.min(delta, .05);
    const destination = Math.min(stations.length - 1, Math.max(0, progress.current * (stations.length - 1)));
    location.current = reduced ? Math.round(destination) : location.current + (destination-location.current)*(1-Math.exp(-7*Math.min(delta,.1)));
    const value = location.current;
    const i = Math.min(stations.length - 2, Math.floor(value)), t = value-i;
    resources.color.copy(resources.light[i]).lerp(resources.light[i+1],t);
    const fog = resources.fog[theme.current];
    const { uTint, uPointer, uAspect, uTime } = resources.backdrop;
    uTint.value.copy(fog[i]).lerp(fog[i+1], t);
    if (scene.fog) scene.fog.color.copy(hero ? resources.heroFog : uTint.value);
    const station = stations[Math.round(value)].id;
    if (gl.domElement.dataset.station !== station) gl.domElement.dataset.station = station;
    if (hero) return;
    wash.current.color.copy(resources.color);
    if (Math.round(value) >= 3) gl.domElement.style.cursor = '';
    resources.screen.set(reduced ? 0 : pointer.current.x, reduced ? 0 : -pointer.current.y);
    uAspect.value = size.width / Math.max(1, size.height);
    uPointer.value.lerp(resources.screen, reduced ? 1 : 1 - Math.exp(-5 * step));
    if (!reduced) uTime.value += step;
    raycaster.setFromCamera(uPointer.value, camera);
    if (raycaster.ray.intersectPlane(resources.plane,resources.point)) {
      resources.point.x = Math.max(-2, Math.min(35, resources.point.x));
      resources.point.z = Math.max(-2.2,Math.min(2.2,resources.point.z));
      resources.point.y = 1.5;
      glow.current.position.lerp(resources.point, reduced ? 1 : 1 - Math.exp(-8 * step));
    }
  });
  return !hero && <>
    <mesh frustumCulled={false} renderOrder={-100}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial vertexShader={backdropVertex} fragmentShader={backdropFragment}
        uniforms={resources.backdrop} depthTest={false} depthWrite={false} toneMapped={false} />
    </mesh>
    <pointLight ref={glow} position={[0,1.5,0]} color="#ffbd76" intensity={reduced ? 4 : 10} distance={5} />
    <directionalLight ref={wash} position={[6,7,3]} intensity={.45} />
  </>;
}
