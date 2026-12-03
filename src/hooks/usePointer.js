import { useEffect, useRef } from 'react';

export function usePointer(enabled) {
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) return;
    const update = (event) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      pointer.current.x = event.clientX / window.innerWidth * 2 - 1;
      pointer.current.y = event.clientY / window.innerHeight * 2 - 1;
    };
    window.addEventListener('pointermove', update, { passive: true });
    return () => window.removeEventListener('pointermove', update);
  }, [enabled]);

  return pointer;
}
