import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import { damp } from '../../utils/damp.js';
import { stations } from '../stations.js';

export default function CameraRig({ pointer, progress, reduced, time }) {
  const value = useRef(progress.current);
  const target = useRef(new Vector3());
  useFrame(({ camera, size, scene, invalidate }, delta) => {
    const destination = progress.current * (stations.length - 1);
    value.current = reduced ? Math.round(destination) : damp(value.current, destination, 7, Math.min(delta, 0.1));
    const i = Math.min(stations.length - 2, Math.floor(value.current));
    const a = stations[i], b = stations[i + 1];
    const t = value.current - i, ease = t * t * (3 - 2 * t);
    const mobile = size.width <= 640;
    const mobileEnd = Math.max(0, value.current - 2) / 2;
    const mix = (x, y) => x + (y - x) * ease;
    const breath = reduced ? 0 : Math.sin(time.value * .4) * .015;
    camera.position.set(mix(a.camPos[0], b.camPos[0]) + (mobile ? 0 : pointer.current.x * .025), mix(a.camPos[1], b.camPos[1]) + breath + (mobile ? 1.1 + mobileEnd * 3 : 0), mix(a.camPos[2], b.camPos[2]) + (mobile ? 2 + mobileEnd * 14 : 0));
    target.current.set(mix(a.camTarget[0], b.camTarget[0]) + (mobile ? 1.1 : 0), mix(a.camTarget[1], b.camTarget[1]) + (mobile ? -.35 : 0), mix(a.camTarget[2], b.camTarget[2]));
    camera.lookAt(target.current);
    camera.fov = mix(a.fov, b.fov) + (mobile ? 9 + mobileEnd * 8 : 0);
    const banchanWeight = Math.min(1, Math.max(0, value.current));
    if (mobile) camera.setViewOffset(size.width, size.height, 0, size.height * .20 * banchanWeight, size.width, size.height);
    else if (camera.view?.enabled) camera.clearViewOffset();
    camera.updateProjectionMatrix();
    if (scene.fog) { const distance = camera.position.distanceTo(target.current); scene.fog.near = Math.max(10, distance - 10); scene.fog.far = distance + 25; }
    if (!reduced && Math.abs(destination - value.current) > .0001) invalidate();
  });
  return null;
}
