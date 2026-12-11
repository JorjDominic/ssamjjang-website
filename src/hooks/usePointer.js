import { useEffect, useRef } from 'react';

export function usePointer(enabled, visual, onChange) {
  const pointer = useRef({ x: 0, y: 0, inside: false });

  useEffect(() => {
    if (!enabled) return;
    let cursor;
    function update() {
      const frame = visual.current?.getBoundingClientRect();
      if (!frame || !cursor || !frame.width || !frame.height) return;
      const x = (cursor.x - frame.left) / frame.width * 2 - 1;
      const y = (cursor.y - frame.top) / frame.height * 2 - 1;
      const inside = Math.abs(x) <= 1 && Math.abs(y) <= 1;
      pointer.current.x = inside ? x : 0;
      pointer.current.y = inside ? y : 0;
      pointer.current.inside = inside;
      onChange?.();
    }
    function move(event) {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      cursor = { x: event.clientX, y: event.clientY };
      update();
    }
    function reset() {
      cursor = null;
      pointer.current.x = pointer.current.y = 0;
      pointer.current.inside = false;
    }
    function leave(event) {
      if (!event.relatedTarget) {
        reset();
        onChange?.();
      }
    }
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('pointerout', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', update);
      window.removeEventListener('pointerout', leave);
      reset();
    };
  }, [enabled, visual, onChange]);

  return pointer;
}
