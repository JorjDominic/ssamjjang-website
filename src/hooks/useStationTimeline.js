import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { storyBusiness, storyPanel, storyStop } from '../three/heroStory.js';

function storyBounds(wrapper) {
  return {
    top: scrollY + wrapper.getBoundingClientRect().top,
    travel: Math.max(0, wrapper.offsetHeight - wrapper.querySelector('.business-hero').offsetHeight),
  };
}

export function useStationTimeline(pageRef, enabled, interaction) {
  const [businessId, setBusinessId] = useState(null);
  const story = useRef({
    target: 0, value: 0, overviewRatio: 1, overviewY: 0, carousel: 0, carouselSpacing: 0, stacked: false,
    sample: { focus: 0, close: 0, opacity: [1, 1, 1] },
  });
  const jumpToBusiness = useCallback((id, event) => {
    if (!enabled || (event && (event.defaultPrevented || event.button !== 0
      || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey))) return;
    const at = storyStop(id);
    if (at === undefined) return;
    event?.preventDefault();
    const wrapper = pageRef.current.querySelector('.hero-story');
    const { top, travel } = storyBounds(wrapper);
    const hash = '#story-' + id;
    if (location.hash !== hash) history.pushState(null, '', hash);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: top + travel * at, behavior: reduced ? 'instant' : 'smooth' });
  }, [enabled, pageRef]);

  useLayoutEffect(() => {
    if (!enabled) return;
    const page = pageRef.current;
    const wrapper = page.querySelector('.hero-story');
    let frame = 0;
    let storyTop = 0;
    let travel = 0;
    const copy = wrapper.querySelector('.hero-content');
    let current = null;
    let paintedValue;
    let paintedReduced;
    const view = story.current;

    function publish(value, panelSample, reduced) {
      if (paintedValue === value && paintedReduced === reduced) return;
      paintedValue = value;
      paintedReduced = reduced;
      copy.style.setProperty('--story-exit', reduced ? Number(panelSample.close > 0) : Math.min(1, value / .23));
      const gatewayOpacity = reduced ? Number(value <= .08) : Math.max(0, 1 - value / .08);
      copy.style.setProperty('--gateway-opacity', gatewayOpacity);
      wrapper.toggleAttribute('data-models-out-of-row', gatewayOpacity === 0);
      const selected = storyPanel(panelSample);
      const panelOpacity = Math.min(
        Math.max(0, (panelSample.close - .86) / .14),
        Math.max(0, 1 - panelSample.tracking * 1.35),
      );
      wrapper.style.setProperty('--story-panel-opacity', panelOpacity);
      if (selected !== current) {
        current = selected;
        setBusinessId(current);
      }
    }

    view.publish = publish;

    function update() {
      frame = 0;
      view.target = Math.max(0, Math.min(1, (scrollY - storyTop) / Math.max(1, travel)));
      interaction.current.invalidate?.();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function measure() {
      ({ top: storyTop, travel } = storyBounds(wrapper));
      schedule();
    }

    function restoreStoryLink() {
      const id = storyBusiness(location.hash);
      if (!id) return false;
      const bounds = storyBounds(wrapper);
      window.scrollTo({ top: bounds.top + bounds.travel * storyStop(id), behavior: 'instant' });
      return true;
    }

    const observer = new ResizeObserver(measure);
    observer.observe(wrapper);
    observer.observe(wrapper.querySelector('.business-hero'));
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('popstate', restoreStoryLink);
    window.addEventListener('hashchange', restoreStoryLink);
    const linkedSection = document.getElementById(location.hash.slice(1));
    const restored = restoreStoryLink();
    if (restored) view.value = view.target = storyStop(storyBusiness(location.hash));
    if (!restored && linkedSection && page.contains(linkedSection) && !wrapper.contains(linkedSection) && linkedSection !== page) {
      linkedSection.scrollIntoView({ behavior: 'instant' });
    }
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      window.removeEventListener('popstate', restoreStoryLink);
      window.removeEventListener('hashchange', restoreStoryLink);
      delete view.publish;
      cancelAnimationFrame(frame);
      copy.style.removeProperty('--story-exit');
      copy.style.removeProperty('--gateway-opacity');
      wrapper.style.removeProperty('--story-panel-opacity');
      wrapper.removeAttribute('data-models-out-of-row');
    };
  }, [pageRef, enabled, interaction]);

  return { businessId: enabled ? businessId : null, story, jumpToBusiness };
}
