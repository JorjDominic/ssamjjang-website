import { useEffect } from 'react';
import { useReducedMotion } from './useReducedMotion.js';

export function usePageMotion() {
  const reduced = useReducedMotion();
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const range = document.documentElement.scrollHeight - innerHeight;
      document.documentElement.style.setProperty('--page-progress', range > 0 ? String(scrollY / range) : '0');
    };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', scroll);
    const observer = reduced ? null : new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) { target.classList.add('is-revealed'); observer.unobserve(target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.section-heading, .menu-card, .sets-intro, .set-row, .ssam-image, .ssam-content, .branch-row, .reservation-heading, .reservation-form').forEach((element, index) => {
      element.style.setProperty('--reveal-delay', (index % 3) * 65 + 'ms');
      if (observer && element.getBoundingClientRect().top > innerHeight) {
        element.classList.add('will-reveal');
        observer.observe(element);
      } else element.classList.remove('will-reveal');
    });
    update();
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', scroll);
      document.querySelectorAll('.will-reveal').forEach(el => el.classList.remove('will-reveal'));
    };
  }, [reduced]);
}
