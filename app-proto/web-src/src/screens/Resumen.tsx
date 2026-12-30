import { useCallback, useEffect, useRef, useState, type PointerEvent as PE } from 'react';
import { X, Pause, Play, ArrowRight, Share2 } from 'lucide-react';
import { EnApp } from '../ui/Comun';

/* Resumen del año (privado): historias a pantalla completa, cada una con su propia composición y una
   visualización animada del dato (barras por mes, días, anillo de cuotas, noches). Formas del isotipo como arte.
   Toque derecho avanza, izquierdo retrocede, mantener pausa. Avanza solo cada 6,5 s (no con movimiento reducido).
   Lo que se comparte es solo lo no sensible: ahorro en beneficios y noches de descanso. */
const ANIO = 2026;
const DUR = 6500;
const clp = (n: number) => '$' + Math.round(n).toLocaleString('es-CL');
const MESES = [6, 9, 5, 12, 8, 10, 7, 14, 9, 11, 13, 22]; // miles ahorrados por mes (diciembre, el mayor)
const M = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const ISO_A = 'M250 168.947L165.193 12.4064C156.228 -4.13546 132.491 -4.13546 123.526 12.4064L84.4778 84.4777C131.13 84.4777 168.947 122.304 168.947 168.955H249.991L250 168.947Z';
const ISO_B = 'M84.4777 84.4688C37.826 84.4688 0 122.286 0 168.947H38.7103L84.4777 84.4688Z';
const PIC = '/a/picto/';
const FONDOS = ['rs--a', 'rs--b', 'rs--c', 'rs--d', 'rs--e', 'rs--f'];
const TOTAL = FONDOS.length;

function useCuenta(meta: number, reducido: boolean, retardo = 250) {
  const [v, setV] = useState(reducido ? meta : 0);
  useEffect(() => {
    if (reducido) { setV(meta); return; }
    let raf = 0; let t0 = 0; const d = 1100;
    const paso = (t: number) => { if (!t0) t0 = t + retardo; const p = Math.max(0, Math.min(1, (t - t0) / d)); setV(meta * (1 - Math.pow(1 - p, 4))); if (p < 1) raf = requestAnimationFrame(paso); };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [meta, reducido, retardo]);
  return v;
}

export function TarjetaResumen({ onAbrir }: { onAbrir: () => void }) {
  return (
    <button className="rs-card" onClick={onAbrir} aria-haspopup="dialog">
      <span className="rs-card__arte" aria-hidden>
        <svg viewBox="0 0 250 169" fill="none"><path d={ISO_A} fill="#fff" fillOpacity=".16" /><path d={ISO_B} fill="#08C2FA" /></svg>
      </span>
      <span className="rs-card__tx"><small>Resumen {ANIO}</small><b>Tu año con nosotros</b></span>
      <span className="rs-card__ir" aria-hidden><ArrowRight size={18} strokeWidth={2.2} /></span>
    </button>
  );
}

export function ResumenAnio({ nombre, onCerrar }: { nombre: string; onCerrar: () => void }) {
  const reducido = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(reducido);
  const [prog, setProg] = useState(0);
  const [aviso, setAviso] = useState('');
  const hold = useRef(0); const mantenido = useRef(false);
  const cerrarBtn = useRef<HTMLButtonElement>(null);
  const ir = useCallback((d: number) => setI((x) => { const n = Math.max(0, Math.min(TOTAL - 1, x + d)); if (n !== x) { setProg(0); navigator.vibrate?.(8); } return n; }), []);
  const sig = useCallback(() => ir(1), [ir]);
  const ant = useCallback(() => ir(-1), [ir]);

  useEffect(() => { cerrarBtn.current?.focus(); }, []);
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar(); if (e.key === 'ArrowRight') sig(); if (e.key === 'ArrowLeft') ant(); };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, [onCerrar, sig, ant]);
  useEffect(() => {
    if (pausa || i === TOTAL - 1) return;
    let raf = 0; let last = performance.now();
    const paso = (t: number) => {
      const dt = t - last; last = t;
      setProg((p) => { const n = p + dt / DUR; if (n >= 1) { sig(); return 0; } return n; });
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [pausa, i, sig]);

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
    const texto = `Mi ${ANIO} con Caja Los Andes: ahorré ${clp(148600)} en 23 compras con beneficios y me di 3 noches de descanso.`;
    try {
      if (navigator.share) { await navigator.share({ title: `Mi ${ANIO} con Caja Los Andes`, text: texto }); return; }
      await navigator.clipboard?.writeText(texto); setAviso('Copiamos tu resumen para que lo compartas');
    } catch { /* la persona canceló */ }
  };
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(''), 2600); return () => clearTimeout(t); }, [aviso]);

  const fin = i === TOTAL - 1;
  const claro = i === 1 || i === 3; // historias de fondo claro: controles en azul oscuro
  return (
    <EnApp>
      <div className={'rs ' + FONDOS[i] + (claro ? ' rs--claro' : '') + (pausa ? ' is-pausa' : '')} role="dialog" aria-modal="true" aria-label={`Resumen ${ANIO}, historia ${i + 1} de ${TOTAL}`}
        onPointerDown={abajo} onPointerUp={arriba} onPointerCancel={() => clearTimeout(hold.current)}>
        <div className="rs__barras" aria-hidden>
          {FONDOS.map((_, k) => <span key={k}><i style={{ transform: `scaleX(${k < i ? 1 : k === i ? (fin ? 1 : prog) : 0})` }} /></span>)}
        </div>
        <div className="rs__top">
          <span className="rs__marca">Resumen {ANIO}</span>
          {!fin && <button className="rs__btn" aria-label={pausa ? 'Reanudar' : 'Pausar'} onClick={() => setPausa((p) => !p)}>{pausa ? <Play size={18} strokeWidth={2.2} /> : <Pause size={18} strokeWidth={2.2} />}</button>}
          <button ref={cerrarBtn} className="rs__btn" aria-label="Cerrar resumen" onClick={onCerrar}><X size={20} strokeWidth={2.2} /></button>
        </div>

        <div className="rs__cont" key={i} aria-live="polite">
          {i === 0 && <Intro nombre={nombre} reducido={reducido} />}
          {i === 1 && <Beneficios reducido={reducido} />}
          {i === 2 && <Licencias reducido={reducido} />}
          {i === 3 && <Credito reducido={reducido} />}
          {i === 4 && <Turismo reducido={reducido} />}
          {fin && <Cierre nombre={nombre} onCompartir={compartir} onCerrar={onCerrar} />}
        </div>

        <button className="sr-only" onClick={ant} disabled={i === 0}>Historia anterior</button>
        <button className="sr-only" onClick={sig} disabled={fin}>Historia siguiente</button>
        <p className={'rs__aviso' + (aviso ? ' is-on' : '')} role="status">{aviso}</p>
      </div>
    </EnApp>
  );
}

/* 1 · Portada: el switch de Bienestar se enciende y aparece el año */
function Intro({ nombre, reducido }: { nombre: string; reducido: boolean }) {
  const [on, setOn] = useState(reducido);
  useEffect(() => { if (reducido) return; const t = setTimeout(() => { setOn(true); navigator.vibrate?.(20); }, 650); return () => clearTimeout(t); }, [reducido]);
  return (
    <div className="rs-s rs-s--intro">
      <div className="rs-sw-wrap rs-in">
        <span className={'rs-sw' + (on ? ' is-on' : '')} aria-hidden><i className="rs-sw__luz" /><i className="rs-sw__perilla" /></span>
        <span className="rs-sw__t" aria-live="polite">{on ? 'Bienestar activo' : 'Activando Bienestar…'}</span>
      </div>
      <p className="rs-s__eye rs-in">Hola, {nombre}</p>
      <p className="rs-anio" aria-label={String(ANIO)}><span className="rs-in">{String(ANIO).slice(0, 2)}</span><span className="rs-in rs-anio__o">{String(ANIO).slice(2)}</span></p>
      <h2 className="rs-s__t rs-in">Este fue tu año con Caja Los Andes.</h2>
      <p className="rs-s__d rs-in">Toca para ver lo que lograste.</p>
    </div>
  );
}

/* 2 · Beneficios: monto gigante + barras por mes */
function Beneficios({ reducido }: { reducido: boolean }) {
  const v = useCuenta(148600, reducido);
  const max = Math.max(...MESES);
  return (
    <div className="rs-s rs-s--ben">
      <span className="rs-pic rs-in" aria-hidden><img src={`${PIC}alcancia.svg`} alt="" /></span>
      <p className="rs-s__eye rs-in">Con tus beneficios ahorraste</p>
      <p className="rs-big rs-big--monto rs-in">{clp(v)}</p>
      <p className="rs-s__t rs-in">en 23 compras.</p>
      <div className="rs-barras rs-in" aria-label="Ahorro por mes: diciembre fue tu mejor mes">
        {MESES.map((m, k) => (
          <span key={k} className={'rs-barra' + (m === max ? ' is-top' : '')}>
            <i style={{ height: `${(m / max) * 100}%`, animationDelay: `${0.45 + k * 0.05}s` }} />
            <small>{M[k]}</small>
          </span>
        ))}
      </div>
      <p className="rs-chip rs-in"><img src={`${PIC}trofeo.svg`} alt="" />Estás en el 10% que más ahorró</p>
    </div>
  );
}

/* 3 · Licencias: el número enorme y los días que se llenan */
function Licencias({ reducido }: { reducido: boolean }) {
  const v = useCuenta(6, reducido);
  return (
    <div className="rs-s rs-s--lic">
      <span className="rs-pic rs-in" aria-hidden><img src={`${PIC}feliz.svg`} alt="" /></span>
      <p className="rs-s__eye rs-in">Tus licencias se pagaron en</p>
      <p className="rs-big rs-big--xxl rs-in">{Math.round(v)}</p>
      <p className="rs-s__t rs-in">días hábiles en promedio.</p>
      <div className="rs-dias rs-in" aria-hidden>
        {Array.from({ length: 6 }, (_, k) => <span key={k} style={{ animationDelay: `${0.5 + k * 0.12}s` }}>{['L', 'M', 'M', 'J', 'V', 'L'][k]}</span>)}
      </div>
      <p className="rs-s__d rs-in">2 licencias pagadas, sin ir a una sucursal.</p>
    </div>
  );
}

/* 4 · Crédito: anillo de 12 cuotas */
function Credito({ reducido }: { reducido: boolean }) {
  const v = useCuenta(12, reducido, 350);
  const R = 92; const C = 2 * Math.PI * R; const seg = C / 12;
  return (
    <div className="rs-s rs-s--cred">
      <span className="rs-pic rs-in" aria-hidden><img src={`${PIC}cumbre.svg`} alt="" /></span>
      <p className="rs-s__eye rs-in">Pagaste a tiempo</p>
      <div className="rs-anillo rs-in">
        <svg viewBox="0 0 220 220" aria-hidden>
          {Array.from({ length: 12 }, (_, k) => (
            <circle key={k} cx="110" cy="110" r={R} fill="none" strokeWidth="18" strokeLinecap="butt"
              className={k < Math.round(v) ? 'is-on' : ''} strokeDasharray={`${seg - 5} ${C - seg + 5}`} strokeDashoffset={-k * seg} transform="rotate(-90 110 110)" />
          ))}
        </svg>
        <p className="rs-anillo__n"><b>{Math.round(v)}</b><span>de 12</span></p>
      </div>
      <p className="rs-s__t rs-in">cuotas de tu crédito.</p>
      <p className="rs-s__d rs-in">Ya vas en la mitad. ¡Así se hace!</p>
    </div>
  );
}

/* 5 · Turismo: noche con lunas y montañas del isotipo */
function Turismo({ reducido }: { reducido: boolean }) {
  const v = useCuenta(3, reducido);
  return (
    <div className="rs-s rs-s--tur">
      <div className="rs-tur-top"><span className="rs-pic rs-in" aria-hidden><img src={`${PIC}playa.svg`} alt="" /></span><div className="rs-lunas" aria-hidden>{[0, 1, 2].map((k) => <span key={k} style={{ animationDelay: `${0.5 + k * 0.18}s` }} />)}</div></div>
      <p className="rs-s__eye rs-in">Te regalaste</p>
      <p className="rs-big rs-big--xxl rs-in">{Math.round(v)}</p>
      <p className="rs-s__t rs-in">noches de descanso.</p>
      <p className="rs-s__d rs-in">En un centro vacacional de la Caja.</p>
      <svg className="rs-montes" viewBox="0 0 390 150" aria-hidden>
        <g transform="translate(24 40) scale(.65)"><path d={ISO_A} fill="#fff" fillOpacity=".12" /><path d={ISO_B} fill="#fff" fillOpacity=".18" /></g>
        <g transform="translate(150 4) scale(.85)"><path d={ISO_A} fill="#08C2FA" fillOpacity=".6" /><path d={ISO_B} fill="#08C2FA" fillOpacity=".85" /></g>
      </svg>
    </div>
  );
}

/* 6 · Cierre: póster para compartir */
function Cierre({ nombre, onCompartir, onCerrar }: { nombre: string; onCompartir: () => void; onCerrar: () => void }) {
  return (
    <div className="rs-s rs-s--fin">
      <article className="rs-poster rs-in" aria-label={`Resumen ${ANIO} de ${nombre}`}>
        <p className="rs-poster__eye">Mi {ANIO}</p>
        <p className="rs-poster__big">{clp(148600)}</p>
        <p className="rs-poster__sub">ahorrados con beneficios</p>
        <ul className="rs-poster__l">
          <li><span className="rs-poster__pic"><img src={`${PIC}alcancia.svg`} alt="" /></span><span className="rs-poster__dato"><b>23</b><span>compras</span></span></li>
          <li><span className="rs-poster__pic"><img src={`${PIC}trofeo.svg`} alt="" /></span><span className="rs-poster__dato"><b>Top 10</b><span>en ahorro</span></span></li>
          <li><span className="rs-poster__pic"><img src={`${PIC}playa.svg`} alt="" /></span><span className="rs-poster__dato"><b>3</b><span>noches</span></span></li>
        </ul>
      </article>
      <button className="rs__cta rs-in" onClick={onCompartir}><Share2 size={18} strokeWidth={2.2} aria-hidden />Compartir mi año</button>
      <p className="rs__nota rs-in">Tus licencias y tu crédito no se comparten.</p>
      <button className="rs__sec rs-in" onClick={onCerrar}>Volver al inicio</button>
    </div>
  );
}
