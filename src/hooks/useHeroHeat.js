import { useEffect, useRef } from 'react';
import { createTitlePop } from '../utils/titlePop.js';
import { createTitleIdle } from '../utils/titleIdle.js';
import { createTitleFlip } from '../utils/titleFlip.js';
import { isLowEndDevice } from '../utils/device.js';

const ignitionDuration = 1500;
const nextIdleDelay = () => 10000 + Math.random() * 4000;
const flipDuration = 2500;

export function useHeroHeat(title, interaction, ready, reduced, setIdleFace) {
  const pointer = useRef(null);

  useEffect(() => {
    if (!ready) return;
    const heading = title.current;
    const hero = heading.closest('section');
    const titleControl = heading.parentElement;
    const finePointer = matchMedia('(any-hover: hover) and (any-pointer: fine)');
    const grill = interaction.current;
    let previousFrame;
    let elapsed = 0;
    let ignition = 0;
    let nextFlip = nextIdleDelay();
    let autoFlipUntil = 0;
    let titleHovered = finePointer.matches && titleControl.matches(':hover');
    let frame = 0;
    let visible = true;
    let painted = -1;
    let fireBreath = -1;
    let pageX = window.scrollX;
    let pageY = window.scrollY;
    const lowEnd = isLowEndDevice();
    const fullMotion = !reduced && !lowEnd;
    hero.dataset.idleQuality = lowEnd ? 'low' : 'full';
    const pop = reduced ? null : createTitlePop(heading, pointer, schedule);
    const idle = fullMotion ? createTitleIdle(heading) : null;
    const flip = !reduced && !lowEnd && CSS.supports('transform-style', 'preserve-3d') &&
      CSS.supports('backface-visibility', 'hidden') ? createTitleFlip(heading) : null;
    setIdleFace(null);

    function update(now) {
      frame = 0;
      const delta = visible ? Math.min(50, now - (previousFrame ?? now)) : 0;
      elapsed += delta;
      previousFrame = visible ? now : undefined;
      ignition = Math.max(ignition, reduced || !visible ? 1 : Math.min(1, elapsed / ignitionDuration));
      if (!grill.manualCook) {
        const heat = .25 * ignition;
        if (heat !== grill.cook && (Math.abs(heat - grill.cook) >= .002 || ignition === 1)) {
          grill.cook = heat;
          grill.syncCook?.();
          grill.invalidate?.();
        }
      }
      const heat = reduced ? .5 : grill.cook;
      if (visible && Math.abs(heat - painted) >= .002) {
        heading.style.setProperty('--heat', heat.toFixed(3));
        painted = heat;
      }
      if (visible && !reduced) {
        const breath = .15 * Math.min(1, heat / .25) * (.5 - .5 * Math.cos(elapsed * Math.PI / 3000));
        if (Math.abs(breath - fireBreath) >= .002) {
          heading.style.setProperty('--fire-breath', breath.toFixed(3));
          fireBreath = breath;
        }
      }
      if (autoFlipUntil && (titleHovered || elapsed >= autoFlipUntil)) {
        autoFlipUntil = 0;
        setIdleFace(null);
      }
      if (!reduced && visible && elapsed >= nextFlip) {
        nextFlip = elapsed + nextIdleDelay();
        if (!titleHovered) {
          autoFlipUntil = elapsed + flipDuration;
          setIdleFace(Math.floor(Math.random() * 2));
        }
      }
      if (visible) idle?.update(elapsed, heat);
      if (visible) pop?.update(delta, pageX, pageY);
      if (visible) flip?.update(delta);
      if (visible && !reduced) schedule();
    }

    function schedule() {
      if (!frame && !document.hidden) frame = requestAnimationFrame(update);
    }

    function onScroll() {
      pageX = window.scrollX;
      pageY = window.scrollY;
      if (visible && pop) schedule();
    }

    function enterTitle(event) {
      if (finePointer.matches && event.pointerType !== 'touch') titleHovered = true;
    }

    function leaveTitle() {
      titleHovered = false;
    }

    function syncMotion() {
      const running = visible && !document.hidden;
      hero.dataset.motion = running ? 'running' : 'paused';
      if (running) idle?.resume();
      else {
        previousFrame = undefined;
        cancelAnimationFrame(frame);
        frame = 0;
        pop?.reset();
        idle?.pause();
      }
    }

    function onVisibility() {
      syncMotion();
      if (!document.hidden) {
        pageX = window.scrollX;
        pageY = window.scrollY;
        schedule();
      }
    }

    const resize = new ResizeObserver(() => {
      pop?.measure();
      schedule();
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncMotion();
      schedule();
    });
    resize.observe(hero);
    resize.observe(heading);
    intersection.observe(hero);
    pop?.measure();
    grill.onCookChange = schedule;
    titleControl.addEventListener('pointerenter', enterTitle);
    titleControl.addEventListener('pointerleave', leaveTitle);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      pop?.dispose();
      idle?.dispose();
      flip?.dispose();
      heading.style.removeProperty('--fire-breath');
      titleControl.removeEventListener('pointerenter', enterTitle);
      titleControl.removeEventListener('pointerleave', leaveTitle);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      delete hero.dataset.motion;
      delete hero.dataset.idleQuality;
      delete grill.onCookChange;
    };
  }, [title, interaction, ready, reduced, setIdleFace]);
}
