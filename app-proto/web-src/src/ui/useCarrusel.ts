import { useEffect, useRef, useState } from 'react';

/* Carrusel con scroll-snap: avanza solo cada `ms` y se pausa 8 s si la persona lo desliza. */
export function useCarrusel(n: number, paso: number, ms = 5000) {
  const ref = useRef<HTMLDivElement>(null);
  const pausa = useRef(0);
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => {
      const el = ref.current;
      if (!el || Date.now() - pausa.current < 8000) return;
      const sig = (Math.round(el.scrollLeft / paso) + 1) % n;
      el.scrollTo({ left: sig * paso, behavior: 'smooth' });
    }, ms);
    return () => clearInterval(t);
  }, [n, paso, ms]);
  const props = {
    ref,
    onScroll: () => { const el = ref.current; if (el) setI(Math.min(n - 1, Math.round(el.scrollLeft / paso))); },
    onTouchStart: () => { pausa.current = Date.now(); },
    onPointerDown: () => { pausa.current = Date.now(); },
  };
  return { i, props };
}
