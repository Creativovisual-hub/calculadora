import { useCallback, useEffect, useRef, useState, type PointerEvent as PE } from 'react';
import { X, Pause, Play, ArrowRight, Share2 } from 'lucide-react';
import { EnApp } from '../ui/Comun';

/* Resumen del año (privado): historias a pantalla completa con lo que la persona hizo en el año.
   Toque derecho avanza, izquierdo retrocede, mantener pausa. Avanza solo cada 6 s (no con movimiento reducido).
   Lo que se comparte es solo lo no sensible: ahorro en beneficios, viajes y años de afiliación. */
const ANIO = 2026;
const DUR = 6000;
const clp = (n: number) => '$' + n.toLocaleString('es-CL');

type Slide = { k: string; fondo: string; sobre?: string; num: number; fmt?: (n: number) => string; t: string; d: string };
const SLIDES: Slide[] = [
  { k: 'intro', fondo: 'rs--a', num: ANIO, fmt: (n) => String(Math.round(n)), t: 'Tu año con Caja Los Andes', d: 'Mira todo lo que lograste este año. Toca para avanzar.' },
  { k: 'ben', fondo: 'rs--b', sobre: 'Con tus beneficios ahorraste', num: 148600, fmt: (n) => clp(Math.round(n)), t: 'en 23 compras', d: 'Tu favorito fue Cruz Verde: lo usaste 9 veces.' },
  { k: 'lic', fondo: 'rs--c', sobre: 'Tramitamos tus licencias en', num: 6, fmt: (n) => String(Math.round(n)), t: 'días hábiles en promedio', d: '2 licencias pagadas, sin que tuvieras que ir a una sucursal.' },
  { k: 'cred', fondo: 'rs--d', sobre: 'Pagaste a tiempo', num: 12, fmt: (n) => `${Math.round(n)} de 12`, t: 'cuotas de tu crédito', d: 'Ya llevas la mitad. ¡Vas muy bien!' },
  { k: 'tur', fondo: 'rs--e', sobre: 'Te diste un respiro de', num: 3, fmt: (n) => String(Math.round(n)), t: 'noches de descanso', d: 'En un centro vacacional de Caja Los Andes.' },
];

function useCuenta(meta: number, activo: boolean, reducido: boolean) {
  const [v, setV] = useState(reducido ? meta : 0);
  useEffect(() => {
    if (!activo) return;
    if (reducido) { setV(meta); return; }
    let raf = 0; const t0 = performance.now(); const d = 900;
    const paso = (t: number) => { const p = Math.min(1, (t - t0) / d); setV(meta * (1 - Math.pow(1 - p, 3))); if (p < 1) raf = requestAnimationFrame(paso); };
    setV(0); raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [meta, activo, reducido]);
  return v;
}

export function TarjetaResumen({ onAbrir }: { onAbrir: () => void }) {
  return (
    <button className="rs-card" onClick={onAbrir} aria-haspopup="dialog">
      <span className="rs-card__arte" aria-hidden>
        <svg viewBox="0 0 250 169" fill="none"><path d="M250 168.947L165.193 12.4064C156.228 -4.13546 132.491 -4.13546 123.526 12.4064L84.4778 84.4777C131.13 84.4777 168.947 122.304 168.947 168.955H249.991L250 168.947Z" fill="#fff" fillOpacity=".16" /><path d="M84.4777 84.4688C37.826 84.4688 0 122.286 0 168.947H38.7103L84.4777 84.4688Z" fill="#08C2FA" /></svg>
      </span>
      <span className="rs-card__tx"><small>Resumen {ANIO}</small><b>Tu año con nosotros</b></span>
      <span className="rs-card__ir" aria-hidden><ArrowRight size={18} strokeWidth={2.2} /></span>
    </button>
  );
}

export function ResumenAnio({ nombre, onCerrar }: { nombre: string; onCerrar: () => void }) {
  const reducido = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const total = SLIDES.length + 1;
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(reducido);
  const [prog, setProg] = useState(0);
  const [aviso, setAviso] = useState('');
  const hold = useRef(0); const mantenido = useRef(false);
  const cerrarBtn = useRef<HTMLButtonElement>(null);
  const sig = useCallback(() => setI((x) => { if (x >= total - 1) return x; setProg(0); return x + 1; }), [total]);
  const ant = useCallback(() => setI((x) => { setProg(0); return Math.max(0, x - 1); }), []);

  useEffect(() => { cerrarBtn.current?.focus(); }, []);
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar(); if (e.key === 'ArrowRight') sig(); if (e.key === 'ArrowLeft') ant(); };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, [onCerrar, sig, ant]);
  // Progreso de la historia actual; la última (cierre) no avanza sola
  useEffect(() => {
    if (pausa || i === total - 1) return;
    let raf = 0; let last = performance.now();
    const paso = (t: number) => {
      const dt = t - last; last = t;
      setProg((p) => { const n = p + dt / DUR; if (n >= 1) { sig(); return 0; } return n; });
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [pausa, i, total, sig]);

  const abajo = (e: PE<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    mantenido.current = false;
    hold.current = window.setTimeout(() => { mantenido.current = true; setPausa(true); }, 250);
  };
  const arriba = (e: PE<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    clearTimeout(hold.current);
    if (mantenido.current) { if (!reducido) setPausa(false); return; }
    const r = e.currentTarget.getBoundingClientRect();
    if (e.clientX - r.left < r.width * 0.33) ant(); else sig();
  };

  const compartir = async () => {
    const texto = `Mi ${ANIO} con Caja Los Andes: ahorré ${clp(148600)} con beneficios y me di 3 noches de descanso.`;
    try {
      if (navigator.share) { await navigator.share({ title: `Mi ${ANIO} con Caja Los Andes`, text: texto }); return; }
      await navigator.clipboard?.writeText(texto); setAviso('Copiamos tu resumen para que lo compartas');
    } catch { /* la persona canceló */ }
  };
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(''), 2600); return () => clearTimeout(t); }, [aviso]);

  const s = SLIDES[i];
  const fin = i === total - 1;
  return (
    <EnApp>
      <div className={'rs ' + (fin ? 'rs--f' : s.fondo)} role="dialog" aria-modal="true" aria-label={`Resumen ${ANIO}, historia ${i + 1} de ${total}`}
        onPointerDown={abajo} onPointerUp={arriba} onPointerCancel={() => clearTimeout(hold.current)}>
        <div className="rs__barras" aria-hidden>
          {Array.from({ length: total }, (_, k) => <span key={k}><i style={{ transform: `scaleX(${k < i ? 1 : k === i ? (fin ? 1 : prog) : 0})` }} /></span>)}
        </div>
        <div className="rs__top">
          <span className="rs__marca">Resumen {ANIO}</span>
          {!fin && <button className="rs__btn" aria-label={pausa ? 'Reanudar' : 'Pausar'} onClick={() => setPausa((p) => !p)}>{pausa ? <Play size={18} strokeWidth={2.2} /> : <Pause size={18} strokeWidth={2.2} />}</button>}
          <button ref={cerrarBtn} className="rs__btn" aria-label="Cerrar resumen" onClick={onCerrar}><X size={20} strokeWidth={2.2} /></button>
        </div>

        <svg className="rs__arte" viewBox="0 0 250 169" fill="none" aria-hidden><path d="M250 168.947L165.193 12.4064C156.228 -4.13546 132.491 -4.13546 123.526 12.4064L84.4778 84.4777C131.13 84.4777 168.947 122.304 168.947 168.955H249.991L250 168.947Z" fill="#fff" fillOpacity=".08" /><path d="M84.4777 84.4688C37.826 84.4688 0 122.286 0 168.947H38.7103L84.4777 84.4688Z" fill="#fff" fillOpacity=".12" /></svg>

        <div className="rs__cont" key={i} aria-live="polite">
          {fin ? <Cierre nombre={nombre} onCompartir={compartir} onCerrar={onCerrar} /> : <Historia s={s} nombre={nombre} reducido={reducido} />}
        </div>

        <button className="sr-only" onClick={ant} disabled={i === 0}>Historia anterior</button>
        <button className="sr-only" onClick={sig} disabled={fin}>Historia siguiente</button>
        <p className={'rs__aviso' + (aviso ? ' is-on' : '')} role="status">{aviso}</p>
      </div>
    </EnApp>
  );
}

function Historia({ s, nombre, reducido }: { s: Slide; nombre: string; reducido: boolean }) {
  const v = useCuenta(s.num, true, reducido);
  const val = s.fmt ? s.fmt(v) : String(Math.round(v));
  if (s.k === 'intro') return (
    <div className="rs__h rs__h--intro">
      <p className="rs__sobre">Hola, {nombre}</p>
      <p className="rs__num rs__num--xl">{val}</p>
      <h2 className="rs__t">{s.t}</h2>
      <p className="rs__d">{s.d}</p>
    </div>
  );
  return (
    <div className="rs__h">
      <p className="rs__sobre">{s.sobre}</p>
      <p className="rs__num">{val}</p>
      <h2 className="rs__t">{s.t}</h2>
      <p className="rs__d">{s.d}</p>
    </div>
  );
}

function Cierre({ nombre, onCompartir, onCerrar }: { nombre: string; onCompartir: () => void; onCerrar: () => void }) {
  return (
    <div className="rs__h rs__h--fin">
      <p className="rs__sobre">Gracias por este año, {nombre}</p>
      <h2 className="rs__t rs__t--fin">Tu {ANIO} en Caja Los Andes</h2>
      <ul className="rs__lista">
        <li><b>{clp(148600)}</b><span>ahorrados en beneficios</span></li>
        <li><b>6 días</b><span>promedio por licencia</span></li>
        <li><b>12 de 12</b><span>cuotas pagadas a tiempo</span></li>
        <li><b>3 noches</b><span>de descanso</span></li>
      </ul>
      <button className="rs__cta" onClick={onCompartir}><Share2 size={18} strokeWidth={2.2} aria-hidden />Compartir mi año</button>
      <p className="rs__nota">Solo compartes tu ahorro y tu descanso.</p>
      <button className="rs__sec" onClick={onCerrar}>Volver al inicio</button>
    </div>
  );
}
