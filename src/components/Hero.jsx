import React, { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { formatPrice, site } from '../data/site.js';
import { usePointer } from '../hooks/usePointer.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';


import { useSizzleAudio } from '../hooks/useSizzleAudio.js';
import { canLoadScene, supportsWebGL } from '../utils/device.js';

const SceneCanvas = lazy(() => import('../three/SceneCanvas.jsx'));
class SceneFallback extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function Hero({ progress, station, world, onWorldReady, ssam, onIngredient, dishIndex, onDish, branch, bookingPulse }) {
  const hero = useRef(null);
  const interaction = useRef({ yaw: 0, pitch: 0, cook: 0.75, request: 0, dragged: false, invalidate: null });
  const drag = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [paused, setPaused] = useState(false);
  const [cook, setCook] = useState(75);
  const [flipped, setFlipped] = useState(0);
  const [viewMessage, setViewMessage] = useState('Drag to turn. Tap a slice to flip.');
  const onFlip = useCallback(() => setFlipped((count) => count + 1), []);
  const reduced = useReducedMotion();
  const active = true;
  const pointer = usePointer(!reduced && active);
  const [settled, setSettled] = useState(false);
  const [loadScene, setLoadScene] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const onReady = useCallback(() => { setSceneReady(true); setSettled(true); onWorldReady(true); }, [onWorldReady]);
  const { enabled, failed, supported, stop, toggle, updateCook, cue } = useSizzleAudio(active);
  const onFailure = useCallback(() => { stop(); setSettled(true); setSceneFailed(true); onWorldReady(false); }, [stop, onWorldReady]);
  const ready = sceneReady && !sceneFailed;

  useEffect(() => {
    if (bookingPulse) cue('bell');
  }, [bookingPulse, cue]);
  useEffect(() => {
    if (settled) return;
    const timeout = window.setTimeout(onFailure, 12000);
    return () => window.clearTimeout(timeout);
  }, [settled, onFailure]);

  function rotate(amount) {
    interaction.current.yaw = Math.max(-1.2, Math.min(1.2, interaction.current.yaw + amount));
    interaction.current.invalidate?.();
    setViewMessage('View rotated. Keep exploring.');
  }

  function resetView() {
    interaction.current.yaw = 0;
    interaction.current.pitch = 0;
    interaction.current.invalidate?.();
    setViewMessage('View reset. Drag to explore again.');
  }

  useEffect(() => {
    if (!canLoadScene()) { setSettled(true); return; }
    let pending, cancelPending, secondFrame;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        const load = () => { if (supportsWebGL()) setLoadScene(true); else setSettled(true); };
        if ('requestIdleCallback' in window) {
          pending = window.requestIdleCallback(load, { timeout: 800 });
          cancelPending = window.cancelIdleCallback.bind(window);
        } else {
          pending = window.setTimeout(load, 100);
          cancelPending = window.clearTimeout.bind(window);
        }
      });
    });
    return () => { cancelAnimationFrame(firstFrame); cancelAnimationFrame(secondFrame); cancelPending?.(pending); };
  }, []);

  return (
    <>
    <div className="world-preloader" data-done={settled} role="status" aria-live="polite" aria-label={settled ? undefined : "Lighting the grill"} aria-hidden={settled}><div className="loading-coals" aria-hidden="true"><i /><i /><i /><i /><i /></div><strong>{site.brand}</strong><span>GOOD TIMES START WITH A LITTLE HEAT.</span></div>
    <section ref={hero} className="hero" id="top" aria-labelledby="hero-title" data-interactive={ready} data-station-active={station === 0} data-world={world}>
      <div className="hero-visual" data-ready={ready} data-dragging={dragging}
        onPointerDown={(event) => {
          if (!ready || station !== 0 || event.button !== 0) return;
          interaction.current.dragged = false;
          drag.current = { x: event.clientX, y: event.clientY, yaw: interaction.current.yaw, pitch: interaction.current.pitch };
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          const dx = event.clientX - drag.current.x;
          const dy = event.clientY - drag.current.y;
          if (Math.abs(dx) + Math.abs(dy) < 6) return;
          if (event.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          interaction.current.dragged = true;
          setDragging(true);
          interaction.current.yaw = Math.max(-1.2, Math.min(1.2, drag.current.yaw + dx * 0.006));
          interaction.current.pitch = Math.max(-0.2, Math.min(0.25, drag.current.pitch + dy * 0.002));
          interaction.current.invalidate?.();
        }}
        onPointerUp={() => { if (interaction.current.dragged) setViewMessage('View rotated. Tap a slice to flip it.'); drag.current = null; setDragging(false); }}
        onPointerCancel={() => { drag.current = null; setDragging(false); }}>
        <img className="hero-fallback" src="/food/samgyeopsal.webp" width="480" height="320" alt="" fetchPriority="high" />
        {loadScene && !sceneFailed && <SceneFallback onFailure={onFailure}><Suspense fallback={null}>
          <SceneCanvas branch={branch} bookingPulse={bookingPulse} dishIndex={dishIndex} onDish={onDish} ssam={ssam} onIngredient={onIngredient} active={active} reduced={reduced} paused={paused} interaction={interaction} onFlip={onFlip} progress={progress} pointer={pointer} onCook={updateCook} onReady={onReady} onFailure={onFailure} />
        </Suspense></SceneFallback>}
      </div>
      <div className="container hero-content" inert={world && station !== 0}>
        <p className="eyebrow hero-eyebrow"><span className="live-dot" /> Korean BBQ. All together.</p>
        <h1 id="hero-title">GOOD FOOD.<br /><span>GREAT SSAM.</span></h1>
        <div className="hero-copy">
          <p>Hot grills. Full plates. Your favourite people.<br />Pull up a chair. We’ll bring the good stuff.</p>
          <div className="hero-actions"><a className="button" href="#reservation">Bring your crew <span aria-hidden="true">↗</span></a><a className="text-link" href="#menu">See what’s cooking <span aria-hidden="true">↓</span></a></div>
        </div>
      </div>
      <a className="hero-price" inert={world && station !== 0} href="#promos"><span>UNLIMITED FROM</span><strong>{formatPrice(site.tiers[0].price)}</strong><span>PER GUEST ↗</span></a>
      {ready && <div className="grill-lab" inert={world && station !== 0} aria-label="Explore the 3D grill">
        <div className="grill-lab-heading"><span><span className="live-dot" /> YOUR GRILL. YOUR RULES.</span><button type="button" onClick={resetView}>Reset view</button></div>
        <div className="grill-lab-actions"><button type="button" aria-label="Rotate grill left" onClick={() => rotate(-0.25)}>←</button><button type="button" className="flip-button" onClick={() => { interaction.current.request += 1; interaction.current.invalidate?.(); }}>Flip a slice <span aria-hidden="true">↻</span></button><button type="button" aria-label="Rotate grill right" onClick={() => rotate(0.25)}>→</button></div>
        <label className="doneness-control">Doneness <input aria-label="Doneness" type="range" min="0" max="100" value={cook} onChange={(event) => { const next = Number(event.target.value); setCook(next); interaction.current.cook = next / 100; interaction.current.invalidate?.(); }} /><span>{cook < 30 ? 'Fresh' : cook < 70 ? 'Sizzling' : 'Charred'}</span></label>
        <p className="grill-readout" role="status">{flipped ? `${flipped} ${flipped === 1 ? 'flip' : 'flips'} · ` : ''}{viewMessage}</p>
      </div>}
      <div className="container hero-bottom" inert={world && station !== 0}>
        <p><span className="live-dot" /> {site.hours}</p>
        <a className="hero-scroll" href="#menu">A little heat. A lot to love. <span aria-hidden="true">↓</span></a>

      </div>
        <div className="grill-controls world-controls" role="group" aria-label="Grill controls" data-ready={sceneReady && !sceneFailed}>
          {!reduced && <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? 'Resume motion' : 'Pause motion'}</button>}
          {supported && <button type="button" aria-pressed={enabled} onClick={toggle}>Sound {enabled ? 'on' : 'off'}</button>}
        </div>
      <p className="audio-status" role="status">{failed ? 'Sound is unavailable. Try again to reconnect.' : ''}</p>
    </section>
    </>
  );
}
