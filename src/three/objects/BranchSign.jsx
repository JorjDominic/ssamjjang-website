import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { site } from '../../data/site.js';

export default function BranchSign({ branch, reduced }) {
  const { invalidate, gl } = useThree();
  const face = useRef(), changed = useRef(-100);
  const name = branch || site.branches[0].name;
  const artwork = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768; canvas.height = 256;
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return { canvas, texture };
  }, []);
  useEffect(() => () => artwork.texture.dispose(), [artwork]);
  useEffect(() => {
    const ctx = artwork.canvas.getContext('2d');
    ctx.fillStyle = '#101516'; ctx.fillRect(0, 0, 768, 256);
    ctx.strokeStyle = '#cf9565'; ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 732, 220);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#b8bda9'; ctx.font = '600 21px sans-serif';
    ctx.fillText(site.brand + ' / MEET YOU AT THE GRILL', 384, 66);
    ctx.shadowColor = '#ff9c51'; ctx.shadowBlur = 15;
    ctx.fillStyle = '#ffd6ac'; ctx.font = '700 65px sans-serif';
    ctx.fillText(name.toUpperCase(), 384, 155, 690);
    ctx.shadowBlur = 0; ctx.fillStyle = '#c8ba9b'; ctx.font = '17px sans-serif';
    ctx.fillText('DIFFERENT NEIGHBOURHOODS. SAME FULL TABLE.', 384, 204);
    artwork.texture.needsUpdate = true;
    changed.current = performance.now();
    gl.domElement.dataset.branch = name;
    invalidate();
  }, [name, artwork, gl, invalidate]);
  useFrame(() => {
    const age = (performance.now() - changed.current) / 1000;
    face.current.color.setScalar(reduced || age > .45 ? 1 : (Math.sin(age * 85) > -.2 ? 1 : .18));
    if (!reduced && age < .45) invalidate();
  });
  return <group position={[12.5, 2.7, -3.05]} rotation={[-.12, 0, 0]}>
    <mesh><boxGeometry args={[6.6, 2.25, .16]} /><meshStandardMaterial color="#35312a" metalness={.8} roughness={.3} /></mesh>
    <mesh position={[0, 0, .085]}><planeGeometry args={[6.4, 2.12]} /><meshBasicMaterial ref={face} map={artwork.texture} toneMapped={false} /></mesh>
    {[-2.7, 2.7].map(x => <mesh key={x} position={[x, -2, -.07]}><cylinderGeometry args={[.035,.035,2.1,8]} /><meshStandardMaterial color="#7e6950" roughness={.32} metalness={.8} /></mesh>)}
    <pointLight position={[0, .4, .8]} color="#ffb77d" intensity={10} distance={6} />
  </group>;
}
