import { useEffect, useRef, useState } from 'react';
import { stations, stationIndex } from '../three/stations.js';
import { useReducedMotion } from './useReducedMotion.js';

export function useStationTimeline(enabled) {
  const progress = useRef(0);
  const [station, setStation] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!enabled) return;
    const update = () => {
      progress.current = Math.max(0, Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
      const next = Math.round(progress.current * (stations.length - 1));
      setStation(next);
      const hash = '#' + stations[next].id;
      if (location.hash !== hash) history.replaceState(null, '', hash);
    };
    const fromHash = () => {
      const index = stationIndex(location.hash.slice(1));
      if (index >= 0) window.scrollTo({ top: index / (stations.length - 1) * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' });
      update();
    };
    fromHash();
    window.addEventListener('scroll', update, { passive: true });
    const resize = () => { window.scrollTo({ top: progress.current * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' }); update(); };
    window.addEventListener('resize', resize);
    window.addEventListener('hashchange', fromHash);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', resize); window.removeEventListener('hashchange', fromHash); };
  }, [enabled]);
  useEffect(() => {
    if (!enabled) return;
    const focused = document.activeElement;
    if (focused?.closest('[inert]')) document.querySelector(station === 0 ? '.hero-content a' : '.station-panel[data-active="true"]')?.focus({ preventScroll: true });
  }, [station, enabled]);
  const navigate = (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!enabled || !link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const index = stationIndex(link.hash.slice(1));
    if (index < 0) return;
    event.preventDefault();
    window.scrollTo({ top: index / (stations.length - 1) * (document.documentElement.scrollHeight - innerHeight), behavior: reduced ? 'instant' : 'smooth' });
    if (link.hash === '#promos') {
      const target = document.getElementById('promos');
      const panel = target?.closest('.station-panel');
      if (panel) panel.scrollTo({ top: panel.scrollTop + target.getBoundingClientRect().top - panel.getBoundingClientRect().top, behavior: reduced ? 'instant' : 'smooth' });
    }
  };
  return { progress, station, navigate };
}
