import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  CanvasTexture, Color, InstancedBufferAttribute, Object3D, PlaneGeometry, Raycaster,
  ShaderMaterial, SphereGeometry, SRGBColorSpace, TextureLoader, Vector2,
} from 'three';
import { businesses, galleryPhotos } from '../data/site.js';
import { galleryStation } from './stations.js';
import ballVertex from './shaders/photoBall.vert.glsl?raw';
import ballFragment from './shaders/photoBall.frag.glsl?raw';
import shadowVertex from './shaders/photoShadow.vert.glsl?raw';
import shadowFragment from './shaders/photoShadow.frag.glsl?raw';

const homes = [
  [-.76, .24, 1.55, 1.13],
  [-.37, .53, -3.6, .86],
  [.76, .16, 1.95, 1.03],
  [.45, .54, -2.6, .75],
  [.09, .30, -.9, .91],
];

function readPalette() {
  const style = getComputedStyle(document.documentElement);
  return {
    background: style.getPropertyValue('--color-background').trim(),
    ink: style.getPropertyValue('--color-ink').trim(),
    dark: document.documentElement.dataset.theme === 'dark',
  };
}

function placeholderTexture(accent, palette) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  const tone = new Color(accent);
  const gradient = context.createLinearGradient(0, 0, 128, 128);
  gradient.addColorStop(0, `#${tone.clone().lerp(new Color(palette.ink), .20).getHexString()}`);
  gradient.addColorStop(.56, accent);
  gradient.addColorStop(1, `#${tone.lerp(new Color(palette.background), .58).getHexString()}`);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export default function PhotoGallery({ active, inView, ballHitTest, time, reduced }) {
  const { camera, size } = useThree();
  const compact = size.width <= 640;
  const meshes = useRef([]);
  const shadows = useRef(null);
  const [entered, setEntered] = useState(false);
  const [photos, setPhotos] = useState({});
  const [palette, setPalette] = useState(readPalette);
  const geometry = useMemo(() => new SphereGeometry(1, 32, 20), []);
  const accents = useMemo(() => Object.fromEntries(businesses.map(({ id, accent }) => [id, new Color(accent)])), []);
  const placeholders = useMemo(() => Object.fromEntries(businesses.map(({ id, accent }) => [id, placeholderTexture(accent, palette)])), [palette]);
  const ballMaterial = useMemo(() => new ShaderMaterial({
    vertexShader: ballVertex, fragmentShader: ballFragment, transparent: true, depthWrite: false, toneMapped: false,
    uniforms: {
      uPhoto: { value: null }, uAccent: { value: new Color() }, uBackground: { value: new Color() },
      uInk: { value: new Color() }, uDark: { value: 0 }, uTime: { value: 0 }, uPhase: { value: 0 },
    },
  }), []);
  const shadowGeometry = useMemo(() => {
    const plane = new PlaneGeometry(2, 2);
    plane.setAttribute('aOpacity', new InstancedBufferAttribute(new Float32Array(galleryPhotos.length), 1));
    return plane;
  }, []);
  const shadowMaterial = useMemo(() => new ShaderMaterial({
    vertexShader: shadowVertex, fragmentShader: shadowFragment, transparent: true, depthWrite: false, toneMapped: false,
    uniforms: { uColor: { value: new Color() } },
  }), []);
  const shadowTransform = useMemo(() => new Object3D(), []);
  const aspect = size.width / Math.max(1, size.height);
  const layout = useMemo(() => {
    const halfFov = Math.tan((galleryStation.fov * Math.PI) / 360);
    return homes.map(([x, y, z, radius]) => {
      const halfHeight = (galleryStation.camPos[2] - z) * halfFov;
      return {
        position: [x * aspect * halfHeight * (compact ? .84 : 1), (y + (compact ? .16 : 0)) * halfHeight, z],
        radius: radius * (compact ? .48 : 1),
      };
    });
  }, [aspect, compact]);

  useLayoutEffect(() => {
    ballMaterial.uniforms.uBackground.value.set(palette.background);
    ballMaterial.uniforms.uInk.value.set(palette.ink);
    ballMaterial.uniforms.uDark.value = Number(palette.dark);
    shadowMaterial.uniforms.uColor.value.set(palette.dark ? '#080503' : '#5c3826');
  }, [palette, ballMaterial, shadowMaterial]);

  useLayoutEffect(() => {
    const instances = shadows.current;
    const opacity = shadowGeometry.getAttribute('aOpacity');
    const floor = compact ? -.08 : -.45;
    shadowTransform.rotation.x = -Math.PI / 2 + .18;
    layout.forEach(({ position: [x, y, z], radius }, index) => {
      const gap = Math.max(0, y - radius - floor);
      const spread = radius * (1.02 + gap * .18);
      shadowTransform.position.set(x, floor, z);
      shadowTransform.scale.set(spread, spread * .82, 1);
      shadowTransform.updateMatrix();
      instances.setMatrixAt(index, shadowTransform.matrix);
      opacity.setX(index, (palette.dark ? .36 : .24) / (1 + gap * .55));
    });
    instances.instanceMatrix.needsUpdate = true;
    opacity.needsUpdate = true;
  }, [compact, layout, palette.dark, shadowGeometry, shadowTransform]);

  useFrame(() => {
    if (active) ballMaterial.uniforms.uTime.value = reduced ? 0 : time.value;
  });

  useEffect(() => {
    const observer = new MutationObserver(() => setPalette(readPalette()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!active || !inView) return;
    const raycaster = new Raycaster();
    const point = new Vector2();
    const hits = [];
    ballHitTest.current = (x, y) => {
      raycaster.setFromCamera(point.set(x, y), camera);
      hits.length = 0;
      raycaster.intersectObjects(meshes.current, false, hits);
      return galleryPhotos[hits[0]?.object.userData.photoIndex];
    };
    return () => { ballHitTest.current = null; };
  }, [active, inView, ballHitTest, camera]);

  useEffect(() => {
    if (active && inView) setEntered(true);
  }, [active, inView]);

  useEffect(() => {
    if (!entered) return;
    const loader = new TextureLoader();
    const textures = [];
    let mounted = true;
    for (const photo of galleryPhotos) {
      if (!photo.src) continue;
      const texture = loader.load(photo.src, loaded => {
        if (!mounted) {
          loaded.dispose();
          return;
        }
        setPhotos(current => ({ ...current, [photo.id]: loaded }));
      }, undefined, () => { texture.dispose(); });
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = 4;
      textures.push(texture);
    }
    return () => {
      mounted = false;
      textures.forEach(texture => texture.dispose());
    };
  }, [entered]);

  useEffect(() => () => {
    geometry.dispose();
    ballMaterial.dispose();
    shadowGeometry.dispose();
    shadowMaterial.dispose();
  }, [geometry, ballMaterial, shadowGeometry, shadowMaterial]);
  useEffect(() => () => {
    Object.values(placeholders).forEach(texture => texture.dispose());
  }, [placeholders]);

  return (
    <group position={[galleryStation.x, 0, 0]} visible={active}>
      <instancedMesh ref={shadows} args={[shadowGeometry, shadowMaterial, galleryPhotos.length]}
        frustumCulled={false} renderOrder={-1} />
      {galleryPhotos.map((photo, index) => {
        const { position, radius } = layout[index];
        return (
          <mesh key={photo.id} name={photo.id} geometry={geometry} material={ballMaterial} userData={{ photoIndex: index }}
            ref={mesh => { meshes.current[index] = mesh; }}
            position={position} scale={radius}
            onBeforeRender={() => {
              const uniforms = ballMaterial.uniforms;
              uniforms.uPhoto.value = photos[photo.id] ?? placeholders[photo.business];
              uniforms.uAccent.value = accents[photo.business];
              uniforms.uPhase.value = index * .92;
              ballMaterial.uniformsNeedUpdate = true;
            }} />
        );
      })}
    </group>
  );
}
