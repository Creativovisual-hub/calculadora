import { useEffect, useRef, useState, type ReactNode } from 'react';
import { confeti } from './confeti';

/* Tarjeta para raspar: cubre el contenido con una capa de marca que se borra con el dedo.
   Al despejar ~35 % se revela completa.
   variante «desliza» (hoja del código, Figma «Opción 1»): degradado azul con burbujas y rótulo «DESLIZA AQUÍ». */
export function Raspa({ children, onRevelado, onToque, variante = 'raspa' }: { children: ReactNode; onRevelado: () => void; onToque?: () => void; variante?: 'raspa' | 'desliza' }) {
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [listo, setListo] = useState(false);
  const [tocado, setTocado] = useState(false);
  const ultimo = useRef<{ x: number; y: number } | null>(null);
  const trazos = useRef(0);
  const desliza = variante === 'desliza';

  useEffect(() => {
    const c = lienzo.current, b = caja.current;
    if (!c || !b) return;
    const dpr = window.devicePixelRatio || 1;
    const w = b.offsetWidth, h = b.offsetHeight;
    c.width = w * dpr; c.height = h * dpr;
    const ctx = c.getContext('2d')!;
    ctx.scale(dpr, dpr);
    const g = ctx.createLinearGradient(0, 0, w, h);
    if (desliza) {
      g.addColorStop(0, '#084afe'); g.addColorStop(1, '#3c29b8');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.roundRect(0, 0, w, h, 12); ctx.fill();
      // burbujas del diseño (posiciones relativas a una tarjeta de 327 × 72)
      ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, w, h, 12); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,.12)';
      [[38, 10, 20], [81, 57, 11], [155, 0, 15], [243, 63, 23], [304, 6, 14], [309, 61, 9]].forEach(([x, y, r]) => {
        ctx.beginPath(); ctx.arc((x / 327) * w, y, r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();
      return;
    }
    g.addColorStop(0, '#131252'); g.addColorStop(.55, '#094aff'); g.addColorStop(1, '#06c2fa');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(0, 0, w, h, 12); ctx.fill();
    // textura de rayas suaves
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 6;
    for (let x = -h; x < w; x += 16) { ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '700 15px Averta, sans-serif';
    ctx.fillText('Raspa aquí para ver tu código', w / 2, h / 2);
  }, [desliza]);

  const punto = (e: React.PointerEvent) => {
    const r = lienzo.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const raspar = (e: React.PointerEvent) => {
    if (listo || !ultimo.current) return;
    const ctx = lienzo.current!.getContext('2d')!;
    const p = punto(e);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = '#000'; ctx.lineWidth = 36; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(ultimo.current.x, ultimo.current.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    ultimo.current = p;
    if (++trazos.current % 6 === 0) medir();
  };
  const revelar = () => {
    setListo(true); navigator.vibrate?.(20); onRevelado();
    const r = caja.current!.getBoundingClientRect();
    confeti(r.left + r.width / 2, r.top + r.height / 2);
  };
  const medir = () => {
    const c = lienzo.current!;
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    let vacio = 0, n = 0;
    for (let k = 3; k < d.length; k += 4 * 40) { n++; if (d[k] < 40) vacio++; }
    if (vacio / n > 0.35) { revelar(); }
  };

  return (
    <div className={'raspa' + (desliza ? ' raspa--desliza' : '') + (listo ? ' is-listo' : '')} ref={caja}>
      {children}
      <canvas
        ref={lienzo} className="raspa__capa" aria-label={desliza ? 'Desliza tu dedo para descubrir tu código' : 'Raspa para ver tu código'} role="img"
        onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); ultimo.current = punto(e); if (!tocado) { setTocado(true); onToque?.(); } raspar(e); }}
        onPointerMove={raspar}
        onPointerUp={() => { ultimo.current = null; if (!listo) medir(); }}
      />
      {desliza
        ? !tocado && <span className="raspa__rotulo" aria-hidden><i className="fa-regular fa-hand-pointer" />DESLIZA AQUÍ</span>
        : !tocado && <span className="raspa__mano" aria-hidden><i className="fa-solid fa-hand-pointer" /></span>}
      {!listo && <button className="raspa__sr" onClick={revelar}>Mostrar código</button>}
    </div>
  );
}
