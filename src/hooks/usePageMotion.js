import { useEffect } from 'react';
import { useReducedMotion } from './useReducedMotion.js';

export function usePageMotion(page) {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || !('IntersectionObserver' in window)) return;
    const targets = Array.from(page.current.querySelectorAll('[data-reveal]'))
      .filter(element => element.getBoundingClientRect().top > innerHeight);
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('is-revealed');
        observer.unobserve(target);
      }
    }, { threshold: .08 });
    for (const target of targets) {
      target.classList.add('will-reveal');
      observer.observe(target);
    }
    return () => {
      observer.disconnect();
      for (const target of targets) target.classList.remove('will-reveal', 'is-revealed');
    };
  }, [page, reduced]);
}
