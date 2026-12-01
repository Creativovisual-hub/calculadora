import { useEffect, useState, type CSSProperties, type RefObject } from 'react';
import { createPortal } from 'react-dom';

/* Tirar para actualizar (estilo app): con el scroll arriba, al tirar hacia abajo el contenido baja
   y aparece el ícono de recarga; al soltar pasado el umbral, un velo blanco con spinner cubre
   toda la app (también la barra inferior) y luego se "actualiza" el contenido. */
const UMBRAL = 70;
export function useTirar(ref: RefObject<HTMLElement | null>, ms = 1400) {
  const [tiro, setTiro] = useState(0);
  const [soltando, setSoltando] = useState(false);
  const [actualizando, setActualizando] = useState(false);
  const [vuelta, setVuelta] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let y0: number | null = null; let d = 0;
    const ini = (y: number) => { if (el.scrollTop <= 0 && !actualizando) { y0 = y; d = 0; setSoltando(false); } };
    const mov = (y: number, e?: Event) => {
      if (y0 === null) return;
      const dy = y - y0;
      if (dy <= 0) { if (d) { d = 0; setTiro(0); } return; }
      if (el.scrollTop > 0) return;
      e?.preventDefault();
      d = Math.min(120, dy * 0.45); setTiro(d);
    };
    const fin = () => {
      if (y0 === null) return; y0 = null; setSoltando(true); setTiro(0);
      if (d >= UMBRAL) {
        setActualizando(true); navigator.vibrate?.(10);
        setTimeout(() => { setVuelta((v) => v + 1); setActualizando(false); }, ms);
      }
      d = 0;
    };
    const ts = (e: TouchEvent) => ini(e.touches[0].clientY);
    const tm = (e: TouchEvent) => mov(e.touches[0].clientY, e);
    const md = (e: MouseEvent) => ini(e.clientY);
    const mm = (e: MouseEvent) => { if (e.buttons === 1) mov(e.clientY); };
    el.addEventListener('touchstart', ts, { passive: true });
    el.addEventListener('touchmove', tm, { passive: false });
    el.addEventListener('touchend', fin); el.addEventListener('touchcancel', fin);
    el.addEventListener('mousedown', md); el.addEventListener('mousemove', mm); addEventListener('mouseup', fin);
    return () => {
      el.removeEventListener('touchstart', ts); el.removeEventListener('touchmove', tm);
      el.removeEventListener('touchend', fin); el.removeEventListener('touchcancel', fin);
      el.removeEventListener('mousedown', md); el.removeEventListener('mousemove', mm); removeEventListener('mouseup', fin);
    };
  }, [actualizando]);
  const desplaza: CSSProperties = { transform: tiro ? `translateY(${tiro}px)` : undefined, transition: soltando ? 'transform .35s cubic-bezier(.2,.9,.25,1)' : 'none' };
  const indicador = (
    <div className={'tirar__ico' + (tiro >= UMBRAL ? ' is-listo' : '')} style={{ opacity: Math.min(1, tiro / 40), transform: `translateX(-50%) translateY(${tiro * 0.35}px) rotate(${tiro * 3}deg)` }} aria-hidden>
      <i className="fa-solid fa-rotate-right" />
    </div>
  );
  const app = typeof document !== 'undefined' ? document.querySelector('.app') : null;
  const velo = actualizando && app ? createPortal(<div className="tirar__velo" role="status" aria-label="Actualizando"><span className="spinner-anillo" /></div>, app) : null;
  return { desplaza, indicador, velo, vuelta };
}
