import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { DataTexture, EquirectangularReflectionMapping, PMREMGenerator, SRGBColorSpace } from 'three';

export default function GrillLighting({ time, reduced }) {
  const rim = useRef(null);
  const ambient = useRef(null);
  const light = useRef(null);
  const { gl, scene } = useThree();

  useEffect(() => {
    const width = 128;
    const height = 64;
    const pixels = new Uint8Array(width * height * 4);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const u = x / width;
        const v = y / height;
        const softbox = Math.exp(-((u - 0.34) ** 2 / 0.023 + (v - 0.65) ** 2 / 0.012));
        const ember = Math.exp(-((u - 0.78) ** 2 / 0.042 + (v - 0.28) ** 2 / 0.027));
        const offset = (y * width + x) * 4;
        pixels[offset] = 38 + 184 * softbox + 125 * ember;
        pixels[offset + 1] = 31 + 199 * softbox + 42 * ember;
        pixels[offset + 2] = 33 + 211 * softbox + 12 * ember;
        pixels[offset + 3] = 255;
      }
    }
    const texture = new DataTexture(pixels, width, height);
    texture.mapping = EquirectangularReflectionMapping;
    texture.colorSpace = SRGBColorSpace;
    texture.needsUpdate = true;
    const generator = new PMREMGenerator(gl);
    const reflection = generator.fromEquirectangular(texture);
    const previous = scene.environment;
    scene.environment = reflection.texture;
    texture.dispose();
    generator.dispose();
    return () => {
      scene.environment = previous;
      reflection.dispose();
    };
  }, [gl, scene]);

  useFrame(() => {
    const t = time.value;
    const ignition = reduced ? 1 : Math.min(1, t / 1.5);
    rim.current.intensity = 2.1 * ignition;
    ambient.current.intensity = 0.12 * ignition;
    scene.environmentIntensity = 0.42 * ignition;
    light.current.intensity = ignition * (4 + 0.45 * Math.sin(4.7 * t) + 0.38 * Math.sin(12.2 * t));
  });
  return (
    <>
      <fog attach="fog" args={['#151416', 2.8, 6.4]} />
      <directionalLight color="#ffe1bd" position={[-1, 5, 4]} intensity={1.5} />
      <ambientLight ref={ambient} intensity={0} />
      <directionalLight ref={rim} color="#c2d5ed" position={[-3, 2.3, -2]} intensity={2.1} />
      <pointLight ref={light} color="#ff762e" position={[0.24, -0.19, 0.2]} intensity={8} distance={4.3} />
    </>
  );
}
