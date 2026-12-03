import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import Scene from './Scene.jsx';

const camera = { position: [-0.5, 2, 3.2], fov: 58, near: 0.1, far: 80 };
const dpr = [1, 1.5];

function ReadySignal({ onReady }) {
  const frames = useRef(0);
  const rendered = useRef(0);
  useFrame(({ invalidate, gl }) => {
    queueMicrotask(() => {
      const canvas = gl.domElement;
      const calls = String(gl.info.render.calls), triangles = String(gl.info.render.triangles);
      if (canvas.dataset.drawCalls !== calls) canvas.dataset.drawCalls = calls;
      if (canvas.dataset.triangles !== triangles) canvas.dataset.triangles = triangles;
    });
    rendered.current += 1;
    gl.domElement.dataset.frames = String(rendered.current);
    if (frames.current >= 2) return;
    frames.current += 1;
    if (frames.current === 2) onReady();
    else invalidate();
  });
  return null;
}

export default function SceneCanvas({ active, reduced, paused, interaction, onReady, onFailure, ...sceneProps }) {
  const [visible, setVisible] = useState(() => !document.hidden);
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

  useEffect(() => {
    const redraw = () => interaction.current.invalidate?.();
    window.addEventListener("scroll", redraw, { passive: true });
    redraw();
    return () => window.removeEventListener("scroll", redraw);
  }, [interaction, sceneProps.branch, sceneProps.bookingPulse]);

  return (
    <div className="grill-canvas" aria-hidden="true">
      <Canvas
        camera={camera}
        dpr={dpr}
        gl={{ alpha: true, antialias: window.devicePixelRatio < 2, powerPreference: 'low-power' }}
        frameloop={active && visible ? (reduced || paused ? 'demand' : 'always') : 'never'}
        onCreated={({ gl, scene, invalidate }) => {
          interaction.current.invalidate = invalidate;
          scene.environmentIntensity = 0.42;
          setCanvas(gl.domElement);
        }}
      >
        <ReadySignal onReady={onReady} />
        <Scene {...sceneProps} interaction={interaction} reduced={reduced || paused} />
      </Canvas>
    </div>
  );
}
