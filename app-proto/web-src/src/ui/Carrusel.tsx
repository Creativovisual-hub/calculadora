import { Children, useRef, useState, type ReactNode } from 'react';

/* Carrusel de banners: avanza solo cada `ms` (5 s) y el punto activo se llena para mostrar
   cuánto falta. Se desliza con el dedo; mientras se toca, el tiempo se pausa. */
export function Carrusel({ children, ancho, gap, ms = 5000, className = '' }: { children: ReactNode; ancho: number; gap: number; ms?: number; className?: string }) {
  const slides = Children.toArray(children);
  const n = slides.length;
  const [i, setI] = useState(0);
  const [dx, setDx] = useState(0);
  const [tocando, setTocando] = useState(false);
  const ini = useRef<{ x: number; y: number; eje?: 'x' | 'y' } | null>(null);
  const ir = (k: number) => setI(((k % n) + n) % n);

  const fin = () => {
    if (!ini.current) return;
    if (dx < -50) ir(i + 1); else if (dx > 50) ir(i - 1);
    ini.current = null; setDx(0); setTocando(false);
  };
  return (
    <div className={'carr ' + className}>
      <div
        className="carr__vista"
        onTouchStart={(e) => { ini.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; setTocando(true); }}
        onTouchMove={(e) => {
          const s = ini.current; if (!s) return;
          const mx = e.touches[0].clientX - s.x, my = e.touches[0].clientY - s.y;
          if (!s.eje && (Math.abs(mx) > 6 || Math.abs(my) > 6)) s.eje = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
          if (s.eje === 'x') setDx(mx);
        }}
        onTouchEnd={fin} onTouchCancel={fin}
        onMouseDown={(e) => { ini.current = { x: e.clientX, y: e.clientY, eje: 'x' }; setTocando(true); }}
        onMouseMove={(e) => { if (ini.current) setDx(e.clientX - ini.current.x); }}
        onMouseUp={fin} onMouseLeave={fin}
        onClickCapture={(e) => { if (Math.abs(dx) > 6) { e.stopPropagation(); e.preventDefault(); } }}
      >
        <div className="carr__pista" style={{
          gap, paddingLeft: `calc(50% - ${ancho / 2}px)`,
          transform: `translateX(${-i * (ancho + gap) + dx}px)`,
          transition: tocando ? 'none' : 'transform .6s cubic-bezier(.22,.8,.24,1)',
        }}>
          {slides.map((s, k) => <div key={k} className="carr__slide" style={{ width: ancho }} aria-hidden={k !== i}>{s}</div>)}
        </div>
      </div>
      <div className="carr__dots" role="tablist" aria-label="Banners">
        {slides.map((_, k) => (
          <button key={k} role="tab" aria-selected={k === i} aria-label={`Banner ${k + 1} de ${n}`} className={k === i ? 'on' : ''} onClick={() => ir(k)}>
            {k === i && <i key={i} style={{ animationDuration: `${ms}ms`, animationPlayState: tocando ? 'paused' : 'running' }} onAnimationEnd={() => ir(i + 1)} />}
          </button>
        ))}
      </div>
    </div>
  );
}
