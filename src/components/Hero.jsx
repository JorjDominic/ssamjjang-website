import React, { Component, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { businesses, site } from '../data/site.js';
import { storyBusiness } from '../three/heroStory.js';
import { usePointer } from '../hooks/usePointer.js';
import { useHeroHeat } from '../hooks/useHeroHeat.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';
import { useSizzleAudio } from '../hooks/useSizzleAudio.js';
import { canLoadScene, supportsWebGL } from '../utils/device.js';
import BusinessPanels from './BusinessPanels.jsx';

const SceneCanvas = lazy(() => import('../three/SceneCanvas.jsx'));
const freshSlices = (revision = 0) => Array.from({ length: 4 }, () => ({ started: false, turns: 0, revision }));
const titleGroups = [
  { front: 'SSAM', back: '\uC308' },
  { front: 'JANG', back: '\uC7A5' },
];

class SceneFallback extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function Hero({ story, businessId, world, onWorldReady, jumpToBusiness, interaction }) {
  const drag = useRef(null);
  const visual = useRef(null);
  const title = useRef(null);
  const hero = useRef(null);
  const overview = useRef(null);
  const carouselStep = useRef(0);
  const modelFocus = useRef(-1);
  const modelHover = useRef(-1);
  const action = useRef({ slices: freshSlices(), opened: false, ingredient: null, product: null, rotation: 0 });
  const [experience, setExperience] = useState(action.current);
  const [idleFace, setIdleFace] = useState(null);
  const [importedGrill, setImportedGrill] = useState(false);
  const grillActive = world && businessId === 'restaurant';
  const [paused, setPaused] = useState(false);
  const [settled, setSettled] = useState(false);
  const [loadScene, setLoadScene] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [sceneVisible, setSceneVisible] = useState(false);
  const reduced = useReducedMotion();
  const redraw = useCallback(() => interaction.current.invalidate?.(), [interaction]);
  const pointer = usePointer(true, visual, reduced || paused ? redraw : undefined);
  const { enabled, failed, supported, stop, toggle, updateCook } = useSizzleAudio(grillActive);
  useHeroHeat(title, interaction, settled, reduced, setIdleFace);

  const onReady = useCallback(() => { setSettled(true); onWorldReady(true); }, [onWorldReady]);
  const onFailure = useCallback(() => {
    stop();
    setSettled(true);
    setSceneFailed(true);
    onWorldReady(false);
  }, [stop, onWorldReady]);

  useEffect(() => {
    if (settled) return;
    const timeout = window.setTimeout(onFailure, 12000);
    return () => window.clearTimeout(timeout);
  }, [settled, onFailure]);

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

  useEffect(() => {
    if (!settled || world) return;
    const restoreFallbackLink = () => {
      const id = storyBusiness(location.hash);
      if (!id) return;
      if (location.hash !== '#' + id) history.replaceState(history.state, '', '#' + id);
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    };
    restoreFallbackLink();
    window.addEventListener('hashchange', restoreFallbackLink);
    return () => window.removeEventListener('hashchange', restoreFallbackLink);
  }, [settled, world]);

  const updateCarousel = useCallback(element => {
    const step = carouselStep.current;
    story.current.carousel = step ? element.scrollLeft / step - 1 : 0;
    redraw();
  }, [story, redraw]);

  useLayoutEffect(() => {
    if (!loadScene || sceneFailed) return;
    const slot = overview.current;
    const layer = visual.current;

    function placeScene() {
      const bounds = slot.getBoundingClientRect();
      const stageHeight = bounds.height;
      const heroBounds = hero.current.getBoundingClientRect();
      const canvasHeight = heroBounds.height;
      if (canvasHeight) {
        story.current.stacked = matchMedia('(max-width: 900px)').matches;
        story.current.overviewRatio = bounds.height / canvasHeight;
        story.current.overviewStageRatio = stageHeight / canvasHeight;
        carouselStep.current = world && slot.scrollWidth > slot.clientWidth + 1
          ? slot.children[1].offsetLeft - slot.children[0].offsetLeft
          : 0;
        story.current.carouselSpacing = bounds.width ? carouselStep.current * 2 / bounds.width : 0;
        const stageCenter = stageHeight * (carouselStep.current ? .58 : .5);
        story.current.overviewY = (heroBounds.top + canvasHeight / 2 - bounds.top - stageCenter) * 2 / canvasHeight;
        updateCarousel(slot);
      }
      layer.style.left = `${bounds.left - heroBounds.left}px`;
      layer.style.top = '0px';
      layer.style.width = `${bounds.width}px`;
      layer.style.height = `${canvasHeight}px`;
    }

    placeScene();
    const observer = new ResizeObserver(placeScene);
    const viewObserver = new IntersectionObserver(([entry]) => setSceneVisible(entry.isIntersecting));
    observer.observe(hero.current);
    observer.observe(slot);
    viewObserver.observe(hero.current);
    return () => { observer.disconnect(); viewObserver.disconnect(); };
  }, [loadScene, sceneFailed, story, updateCarousel, world]);

  function interact(kind, value) {
    const current = action.current;
    let next;
    switch (kind) {
      case 'slice': {
        const slices = current.slices.map((slice, index) => index === value
          ? { ...slice, started: true, turns: slice.turns + Number(slice.started) } : slice);
        next = { ...current, slices };
        break;
      }
      case 'reset':
        Object.assign(interaction.current, { yaw: 0, pitch: 0, cook: 0, request: 0 });
        next = { ...current, slices: freshSlices(current.slices[0].revision + 1) };
        updateCook(0);
        break;
      case 'meal':
        next = { ...current, opened: !current.opened, ingredient: null };
        break;
      case 'ingredient':
        if (current.ingredient === value || !current.opened) return;
        next = { ...current, ingredient: value };
        break;
      case 'product':
        next = { ...current, product: current.product === value ? null : value, rotation: 0 };
        break;
      case 'rotate':
        next = { ...current, rotation: current.rotation + value };
        break;
      default:
        return;
    }
    action.current = next;
    setExperience(next);
    redraw();
  }

  function startDrag(event) {
    interaction.current.dragged = false;
    if (!grillActive || reduced || event.button !== 0) return;
    drag.current = { x: event.clientX, y: event.clientY, yaw: interaction.current.yaw, pitch: interaction.current.pitch };
  }

  function moveDrag(event) {
    if (!drag.current || !grillActive) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    if (Math.hypot(dx, dy) < 6 || (event.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx))) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    interaction.current.dragged = true;
    interaction.current.yaw = Math.max(-1.2, Math.min(1.2, drag.current.yaw + dx * .006));
    interaction.current.pitch = Math.max(-.2, Math.min(.25, drag.current.pitch + dy * .002));
    interaction.current.invalidate?.();
  }

  function focusModel(index) {
    modelFocus.current = index;
    redraw();
  }

  return (
    <>
      <div className="world-preloader" data-done={settled} role="status"
        aria-label={settled ? undefined : 'Loading SSAMJANG'} aria-hidden={settled}>
        <div className="loading-coals" aria-hidden="true"><i /><i /><i /><i /></div>
        <strong>{site.brand}</strong>
      </div>
      <div className="hero-story" id="top" data-pinned={world}>
      <section ref={hero} className="hero business-hero" aria-labelledby="hero-title">
        <div ref={visual} className="section-canvas" data-scene-station="top"
          data-business-interactive={Boolean(world && businessId)} aria-hidden="true"
          onPointerDown={startDrag} onPointerMove={moveDrag}
          onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
          onPointerLeave={() => { drag.current = null; }}>
          {loadScene && !sceneFailed && (
            <SceneFallback onFailure={onFailure}>
              <Suspense fallback={null}>
                <SceneCanvas active={!world || sceneVisible} reduced={reduced} paused={paused} interaction={interaction}
                  story={story} pointer={pointer} modelFocus={modelFocus} modelHover={modelHover}
                  restaurantActive={grillActive} businessId={businessId} onCook={updateCook}
                  action={action} onAction={interact}
                  onGrillReady={setImportedGrill} onReady={onReady} onFailure={onFailure} />
              </Suspense>
            </SceneFallback>
          )}
        </div>
        <div className="container hero-content">
          <div className="hero-title-interaction" data-flipped={!reduced && idleFace !== null}>
            <h1 ref={title} id="hero-title" aria-label="Ssamjang">
              {titleGroups.map(({ front, back }, groupIndex) => (
                <span key={front} className="hero-title-group" aria-hidden="true" data-flipped={!reduced && idleFace === groupIndex}>
                  <span className="hero-title-face hero-title-front">
                    {Array.from(front, (letter, index) => (
                      <span key={index} className="hero-title-float" style={{ '--letter-index': groupIndex * front.length + index }}>
                        <span className="hero-title-letter">{letter}</span>
                      </span>
                    ))}
                  </span>
                  <span className="hero-title-face hero-title-back" lang="ko">{back}</span>
                </span>
              ))}
            </h1>
          </div>
          {site.tagline && <p className="hero-tagline">{site.tagline}</p>}
          <section id={world ? undefined : "about"} className="hero-intro" aria-label="About Us">
            <p>Ssamjang is a Korean brand that's more than just food—it's a destination for authentic dishes, quick meals, and cultural finds. Unlike mass-market chains, Ssamjang focuses on real, bold flavors, signature sauces, and a cozy vibe to deliver a thoughtful and personal Korean dining experience.</p>
          </section>
          <span className="hero-scroll-cue" aria-hidden="true" />
          <div ref={overview} className="hero-models" data-ready={world}
            onScroll={event => updateCarousel(event.currentTarget)}
            onClick={event => {
              if (event.target !== event.currentTarget) return;
              const index = interaction.current.pickHero?.(event.clientX, event.clientY);
              if (index >= 0) jumpToBusiness(businesses[index].id, event);
            }}>
            {businesses.map((business, index) => (
              <a key={business.id} href={(world ? '#story-' : '#') + business.id} aria-label={business.name}
                style={{ '--business-accent': business.accent }}
                onClick={event => jumpToBusiness(business.id, event)}
                onFocus={() => focusModel(index)} onBlur={() => focusModel(-1)} />
            ))}
          </div>
        </div>
        {world && <div className="chapter-type" aria-hidden="true">
          {businesses.map(business => <span key={business.id} style={{ '--chapter-color': business.accent }}>{business.label}</span>)}
        </div>}
        <BusinessPanels world={world} businessId={businessId} experience={experience}
          onAction={interact} interaction={interaction} importedGrill={importedGrill} />
      </section>
      {world && <span id="about" className="hero-about-anchor" aria-hidden="true" />}
      </div>
      {world && businessId && (
        <div className="world-controls" role="group" aria-label="Scene controls">
          {!reduced && <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? 'Resume motion' : 'Pause motion'}</button>}
          {supported && grillActive && <button type="button" aria-pressed={enabled} onClick={toggle}>{enabled ? 'Mute grill' : 'Enable grill sound'}</button>}
        </div>
      )}
      <p className="audio-status" role="status">{failed ? 'Sound is unavailable. Try again to reconnect.' : ''}</p>
    </>
  );
}
