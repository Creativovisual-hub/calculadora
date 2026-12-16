import { useEffect, useRef } from 'react';

/* Hojas inferiores: arrastrar hacia abajo las cierra, como en iOS.
   La hoja sigue al dedo; al soltar se cierra si bajó más de un cuarto de su alto o con un gesto rápido, si no vuelve a su lugar.
   Si el contenido de la hoja tiene scroll y no está arriba del todo, el gesto desplaza el contenido en vez de mover la hoja.
   No se activa sobre elementos que usan el dedo para otra cosa (raspa, mapas, campos de rango) ni sobre [data-sin-arrastre]. */
const EXCLUIR = '.raspa, .leaflet-container, input[type=range], [data-sin-arrastre]';

export function useArrastrarCerrar<T extends HTMLElement = HTMLDivElement>(onCerrar: () => void, activo = true) {
  const ref = useRef<T>(null);
  const cerrar = useRef(onCerrar); cerrar.current = onCerrar;
  useEffect(() => {
    const el = ref.current; if (!el || !activo) return;
    let y0 = 0, dy = 0, ult = 0, tUlt = 0, vel = 0, modo: '' | 'hoja' | 'nada' = 'nada';
    const contenidoArriba = (t: HTMLElement) => {
      for (let n: HTMLElement | null = t; n && n !== el.parentElement; n = n.parentElement) {
        if (n.scrollTop > 0 && n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return false;
      }
      return true;
    };
    const ini = (e: TouchEvent) => {
      if (e.touches.length !== 1 || (e.target as HTMLElement).closest(EXCLUIR)) { modo = 'nada'; return; }
      y0 = ult = e.touches[0].clientY; tUlt = e.timeStamp; vel = 0; dy = 0; modo = '';
    };
    const mover = (e: TouchEvent) => {
      if (modo === 'nada') return;
      const y = e.touches[0].clientY;
      if (modo === '') {
        const d = y - y0; if (Math.abs(d) < 8) return;
        if (d > 0 && contenidoArriba(e.target as HTMLElement)) { modo = 'hoja'; y0 = y; el.style.transition = 'none'; el.style.animation = 'none'; }
        else { modo = 'nada'; return; }
      }
      e.preventDefault();
      dy = Math.max(0, y - y0);
      el.style.transform = `translateY(${dy}px)`;
      const dt = e.timeStamp - tUlt; if (dt > 0) vel = (y - ult) / dt; ult = y; tUlt = e.timeStamp;
    };
    const fin = () => {
      if (modo !== 'hoja') { modo = 'nada'; return; }
      modo = 'nada';
      if (dy > el.offsetHeight * 0.25 || (vel > 0.5 && dy > 24)) {
        el.style.transition = 'transform .2s ease-in';
        el.style.transform = 'translateY(100%)';
        window.setTimeout(() => {
          cerrar.current();
          // Si la hoja no se cerró (p. ej. una acción en curso), vuelve a su lugar
          requestAnimationFrame(() => { if (el.isConnected) { el.style.transition = 'transform .25s cubic-bezier(.2,.8,.2,1)'; el.style.transform = ''; } });
        }, 190);
      } else {
        el.style.transition = 'transform .25s cubic-bezier(.2,.8,.2,1)';
        el.style.transform = '';
      }
    };
    el.addEventListener('touchstart', ini, { passive: true });
    el.addEventListener('touchmove', mover, { passive: false });
    el.addEventListener('touchend', fin);
    el.addEventListener('touchcancel', fin);
    return () => {
      el.removeEventListener('touchstart', ini); el.removeEventListener('touchmove', mover);
      el.removeEventListener('touchend', fin); el.removeEventListener('touchcancel', fin);
    };
  }, [activo]);
  return ref;
}
