import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import BusinessScene from './BusinessScene.jsx';
import { isLowEndDevice } from '../utils/device.js';

const camera = { position: [-0.5, 2, 3.2], fov: 58, near: 0.1, far: 80 };
const dpr = [1, 1.5];

function ReadySignal({ onReady }) {
  const frames = useRef(0);
  const rendered = useRef(0);
  useFrame(({ invalidate, gl, frameloop }) => {
    rendered.current += 1;
    if (frameloop === 'demand' || rendered.current <= 2 || rendered.current % 12 === 0) {
      queueMicrotask(() => {
        const canvas = gl.domElement;
        const calls = String(gl.info.render.calls), triangles = String(gl.info.render.triangles);
        canvas.dataset.frames = String(rendered.current);
        if (canvas.dataset.drawCalls !== calls) canvas.dataset.drawCalls = calls;
        if (canvas.dataset.triangles !== triangles) canvas.dataset.triangles = triangles;
      });
    }
    if (frames.current >= 2) return;
    frames.current += 1;
    if (frames.current === 2) onReady();
    else invalidate();
  });
  return null;
}

export default function SceneCanvas({ active, reduced, paused, interaction, onReady, onFailure, ...sceneProps }) {
  const [visible, setVisible] = useState(() => !document.hidden);
  const [pixelRatio] = useState(() => isLowEndDevice() ? 1 : dpr);
  const [canvas, setCanvas] = useState(null);

  useEffect(() => {
    const update = () => { setVisible(!document.hidden); if (!document.hidden) interaction.current.invalidate?.(); };
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, [interaction]);

  useEffect(() => {
    if (!canvas) return;
    const lost = (event) => {
      event.preventDefault();
      onFailure();
    };
    canvas.addEventListener('webglcontextlost', lost);
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [canvas, onFailure]);

  return (
    <div className="grill-canvas" aria-hidden="true">
      <Canvas
        camera={camera}
        dpr={pixelRatio}
        gl={{ alpha: true, antialias: window.devicePixelRatio < 2, powerPreference: 'low-power' }}
        frameloop={active && visible ? (reduced || paused ? 'demand' : 'always') : 'never'}
        onCreated={({ gl, scene, invalidate }) => {
          interaction.current.invalidate = invalidate;
          scene.environmentIntensity = 0.42;
          setCanvas(gl.domElement);
        }}
      >
        <ReadySignal onReady={onReady} />
        <BusinessScene {...sceneProps} interaction={interaction} reduced={reduced || paused} />
      </Canvas>
    </div>
  );
}
