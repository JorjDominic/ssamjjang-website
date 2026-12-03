import { useEffect, useRef } from 'react';

export function useScrollProgress(target) {
  const progress = useRef(0);

  useEffect(() => {
    const update = () => {
      const { top, height } = target.current.getBoundingClientRect();
      progress.current = Math.min(1, Math.max(0, -top / Math.max(1, height - window.innerHeight)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [target]);

  return progress;
}
