import { useEffect, useRef, useState, type PointerEvent as PE } from 'react';
import { Bell, MailOpen, Clock } from 'lucide-react';
import type { Nav } from '../App';
import { EnApp } from '../ui/Comun';
import { useCarga } from '../ui/Skeleton';
import { useArrastrarCerrar } from '../ui/useArrastrarCerrar';

const A = '/a/notif/';

/* Centro de notificaciones (Figma · Ilustraciones animadas › Flujo 2).
   Reglas: entra siempre en «No leídas»; la tarjeta no leída va con borde azul y sombra, al abrirla pasa a «Leídas».
   «Marcar como leídas» marca todas (sin importar el filtro) y se oculta si no hay ninguna.
   Se eliminan de a una deslizando a la izquierda (también hay un botón «Eliminar» para lector de pantalla y teclado).
   «Deshacer» dura 6 s; el borrado definitivo ocurre al terminar ese tiempo. Los errores no se cierran solos. */

export type Cat = 'Licencias' | 'Créditos' | 'Beneficios' | 'Novedades' | 'Sucursales';
type Grupo = 'Hoy' | 'Esta semana' | 'Anteriores';
export type Noti = { id: string; cat: Cat; grupo: Grupo; hora: string; titulo: string; texto: string; accion?: string; leida: boolean };

export const NOTIS_INICIALES: Noti[] = [
  { id: 'lic', cat: 'Licencias', grupo: 'Hoy', hora: 'Hace 25 min', titulo: 'Tu licencia médica fue autorizada', texto: 'COMPIN autorizó tu licencia N° 849201-K por 15 días. Revisa la fecha de pago.', accion: 'Ver liquidación', leida: false },
  { id: 'cred', cat: 'Créditos', grupo: 'Hoy', hora: 'Hace 2 h', titulo: 'Cuota de Crédito Social al día', texto: 'El descuento de tu cuota 04/24 fue procesado exitosamente por tu empleador.', leida: false },
  { id: 'ben', cat: 'Beneficios', grupo: 'Esta semana', hora: 'Ayer', titulo: '¡Hasta 45% dcto. en farmacias!', texto: 'Nuevo convenio activado en Salcobrand y Cruz Verde ingresando tu RUT.', accion: 'Ver beneficio', leida: false },
  { id: 'nov', cat: 'Novedades', grupo: 'Esta semana', hora: '18 ene', titulo: 'Conoce los nuevos cursos de verano', texto: 'Inscripciones abiertas con 100% de beca para afiliados y cargas.', leida: true },
  { id: 'suc', cat: 'Sucursales', grupo: 'Anteriores', hora: '15 ene', titulo: 'Nueva sucursal Ñuñoa Plaza', texto: 'Te esperamos con atención rápida y tótems de autoservicio 24/7.', leida: true },
];

const CATS: Cat[] = ['Licencias', 'Créditos', 'Beneficios', 'Novedades', 'Sucursales'];
const GRUPOS: Grupo[] = ['Hoy', 'Esta semana', 'Anteriores'];
const ICONO: Record<Cat, string> = { Licencias: 'licencia', Créditos: 'credito', Beneficios: 'regalo', Novedades: 'novedad', Sucursales: 'sucursal' };

export type NotiCtx = {
  notis: Noti[]; setNotis: (f: (l: Noti[]) => Noti[]) => void;
  permiso: boolean; setPermiso: (v: boolean) => void;
  abrir: (n: Noti) => void;
};

type Toast = { tipo: 'eliminada' | 'leidas' | 'activada'; deshacer?: () => void; k: number } | null;
const ABIERTA = 96; // la tarjeta se corre 88 px del botón Eliminar + 8 px de aire

export function Notificaciones({ nav, ctx }: { nav: Nav; ctx: NotiCtx }) {
  const { notis, setNotis } = ctx;
  const [tab, setTab] = useState<'no' | 'si'>('no');
  const [cat, setCat] = useState<Cat | 'Todas'>('Todas');
  const [intento, setIntento] = useState(0);
  const cargando = useCarga(intento ? 1100 : 700, intento);
  const [error, setError] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [permisoIos, setPermisoIos] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const [abierta, setAbierta] = useState<string | null>(null);
  const [saliendo, setSaliendo] = useState<string | null>(null);
  const tToast = useRef(0);
  useEffect(() => () => clearTimeout(tToast.current), []);

  const mostrar = (t: Exclude<Toast, null>['tipo'], deshacer?: () => void) => {
    clearTimeout(tToast.current);
    setToast({ tipo: t, deshacer, k: Date.now() });
    tToast.current = window.setTimeout(() => setToast(null), deshacer ? 6000 : 4000);
  };

  const sinLeer = notis.filter((n) => !n.leida);
  const vista = notis.filter((n) => (tab === 'no' ? !n.leida : n.leida) && (cat === 'Todas' || n.cat === cat));
  const nCat = (c: Cat) => sinLeer.filter((n) => n.cat === c).length;

  const eliminar = (n: Noti) => {
    setAbierta(null); setSaliendo(n.id);
    window.setTimeout(() => {
      let idx = 0;
      setNotis((l) => { idx = l.findIndex((x) => x.id === n.id); return l.filter((x) => x.id !== n.id); });
      setSaliendo(null);
      mostrar('eliminada', () => setNotis((l) => (l.some((x) => x.id === n.id) ? l : [...l.slice(0, idx), n, ...l.slice(idx)])));
    }, 240);
  };
  const marcarTodas = () => {
    const ids = sinLeer.map((n) => n.id);
    setConfirmar(false);
    setNotis((l) => l.map((n) => ({ ...n, leida: true })));
    mostrar('leidas', () => setNotis((l) => l.map((n) => (ids.includes(n.id) ? { ...n, leida: false } : n))));
  };
  const abrir = (n: Noti) => {
    if (abierta) { setAbierta(null); return; }
    clearTimeout(tToast.current); setToast(null);
    setNotis((l) => l.map((x) => (x.id === n.id ? { ...x, leida: true } : x)));
    ctx.abrir(n);
  };
  // Prototipo: mantener presionado el título simula que no hay conexión
  const tPres = useRef(0);
  const presionar = () => { tPres.current = window.setTimeout(() => setError(true), 700); };
  const soltar = () => clearTimeout(tPres.current);
  const reintentar = () => { setError(false); setIntento((i) => i + 1); };
  const enCarga = cargando || error;

  return (
    <div className="screen nt" onPointerDown={(e) => { if (abierta && !(e.target as HTMLElement).closest('.nt-desliza')) setAbierta(null); }}>
      <header className="suc__hdr nt-hdr">
        <button className="suc__back" aria-label="Volver" onClick={nav.back}><i className="fa-solid fa-arrow-left" /></button>
        <h1 onPointerDown={presionar} onPointerUp={soltar} onPointerLeave={soltar} onContextMenu={(e) => e.preventDefault()}>Notificaciones</h1>
        <span className="suc__back" />
      </header>

      <main className="nt__cont">
        {!ctx.permiso && !enCarga && tab === 'no' && (
          <div className="nt-toast nt-toast--fijo">
            <span className="nt-toast__ico"><img src={`${A}campana.svg`} alt="" /></span>
            <div className="nt-toast__tx"><b>Activa las notificaciones</b><span>Entérate a tiempo de tus trámites y de la seguridad de tu cuenta.</span></div>
            <button className="nt-toast__acc" onClick={() => setPermisoIos(true)}>Activar</button>
          </div>
        )}

        <div className="nt-seg" role="tablist" aria-label="Estado de las notificaciones">
          <button role="tab" aria-selected={tab === 'no'} className={tab === 'no' ? 'is-on' : ''} onClick={() => { setTab('no'); setAbierta(null); }}>
            No leídas{!enCarga && sinLeer.length > 0 && <b aria-label={`, ${sinLeer.length} sin leer`}>{sinLeer.length}</b>}
          </button>
          <button role="tab" aria-selected={tab === 'si'} className={tab === 'si' ? 'is-on' : ''} onClick={() => { setTab('si'); setAbierta(null); }}>Leídas</button>
        </div>

        {(enCarga || notis.length > 0) && !(tab === 'no' && !enCarga && sinLeer.length === 0) && !(tab === 'si' && !enCarga && notis.every((n) => !n.leida)) && (
          <div className="nt-filtros">
            <div className="nt-chips" role="group" aria-label="Filtrar por tema">
              {(['Todas', ...CATS] as const).map((c) => {
                const k = c === 'Todas' || tab === 'si' || enCarga ? 0 : nCat(c);
                return (
                  <button key={c} className={'nt-chip' + (cat === c ? ' is-on' : '')} aria-pressed={cat === c} onClick={() => setCat(c)}>
                    {c}{k > 0 && <b aria-label={`, ${k} sin leer`}>{k}</b>}
                  </button>
                );
              })}
            </div>
            {tab === 'no' && !enCarga && sinLeer.length > 0 && (
              <button className="nt-marcar" onClick={() => setConfirmar(true)}>Marcar como leídas</button>
            )}
          </div>
        )}

        {enCarga ? <SkNotis /> : vista.length === 0 ? (
          <Vacio tab={tab} total={notis.length} hayLeidas={notis.some((n) => n.leida)} filtrado={cat !== 'Todas'}
            onVerLeidas={() => setTab('si')} onTodas={() => setCat('Todas')} />
        ) : (
          GRUPOS.map((g) => {
            const del = vista.filter((n) => n.grupo === g);
            if (!del.length) return null;
            const nuevas = del.filter((n) => !n.leida).length;
            return (
              <section key={g} className="nt-grupo" aria-labelledby={`nt-g-${g}`}>
                <div className="nt-grupo__hdr">
                  <h2 id={`nt-g-${g}`}>{g}</h2>
                  {tab === 'no' && nuevas > 0 && <span>{nuevas} {nuevas === 1 ? 'nueva' : 'nuevas'}</span>}
                </div>
                {del.map((n) => (
                  <Tarjeta key={n.id} n={n} abierta={abierta === n.id} saliendo={saliendo === n.id}
                    onAbrir={() => abrir(n)} onEliminar={() => eliminar(n)}
                    onDeslizar={(v) => setAbierta(v ? n.id : null)} />
                ))}
              </section>
            );
          })
        )}
      </main>

      {toast && (<EnApp>
        <div key={toast.k} className="nt-toast nt-toast--flota" role="status">
          {toast.tipo === 'activada'
            ? <span className="nt-toast__ico nt-toast__ico--ok" aria-hidden><svg viewBox="0 0 20 20" fill="none"><path d="M5.5 10.5l3 3 6-6.5" stroke="#12a150" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
            : <span className="nt-toast__ico"><img src={toast.tipo === 'leidas' ? `${A}sheet-check.svg` : `${A}campana.svg`} alt="" /></span>}
          <div className="nt-toast__tx"><b>{toast.tipo === 'eliminada' ? 'Notificación eliminada' : toast.tipo === 'leidas' ? 'Marcadas como leídas' : '¡Listo! Ya recibirás avisos en tu celular'}</b></div>
          {toast.deshacer && <button className="nt-toast__acc" onClick={() => { toast.deshacer?.(); clearTimeout(tToast.current); setToast(null); }}>Deshacer</button>}
        </div>
      </EnApp>)}

      {confirmar && <HojaConfirmar n={sinLeer.length} onOk={marcarTodas} onCancelar={() => setConfirmar(false)} />}
      {error && <HojaError onReintentar={reintentar} onCancelar={() => { setError(false); nav.back(); }} />}

      {permisoIos && (<EnApp>
        <div className="ios-alerta nt-ios" role="alertdialog" aria-modal="true" aria-labelledby="nt-ios-t" aria-describedby="nt-ios-d">
          <div className="ios-alerta__caja">
            <p id="nt-ios-t" className="ios-alerta__t">“Caja Los Andes” quiere enviarte notificaciones</p>
            <p id="nt-ios-d" className="ios-alerta__d">Las notificaciones pueden incluir alertas, sonidos y globos en los íconos. Puedes configurarlas en Ajustes.</p>
            <div className="ios-alerta__acc">
              <button onClick={() => setPermisoIos(false)}>No permitir</button>
              <button className="is-ok" onClick={() => { setPermisoIos(false); ctx.setPermiso(true); mostrar('activada'); }}>Permitir</button>
            </div>
          </div>
        </div>
      </EnApp>)}
    </div>
  );
}

/* Tarjeta: toda la tarjeta abre la notificación; deslizar a la izquierda muestra «Eliminar».
   Si se suelta pasado el 60 % del ancho, se elimina directo (como en iOS). */
function Tarjeta({ n, abierta, saliendo, onAbrir, onEliminar, onDeslizar }:
  { n: Noti; abierta: boolean; saliendo: boolean; onAbrir: () => void; onEliminar: () => void; onDeslizar: (abierta: boolean) => void }) {
  const card = useRef<HTMLButtonElement>(null);
  const g = useRef({ x0: 0, y0: 0, base: 0, dx: 0, modo: '' as '' | 'h' | 'v', movio: false, id: -1 });
  const [dx, setDx] = useState<number | null>(null);
  const pos = dx ?? (abierta ? -ABIERTA : 0);
  const ini = (e: PE) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    g.current = { x0: e.clientX, y0: e.clientY, base: abierta ? -ABIERTA : 0, dx: 0, modo: '', movio: false, id: e.pointerId };
  };
  const mover = (e: PE) => {
    const s = g.current; if (s.id !== e.pointerId) return;
    const mx = e.clientX - s.x0, my = e.clientY - s.y0;
    if (s.modo === '') {
      if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
      s.modo = Math.abs(mx) > Math.abs(my) ? 'h' : 'v';
      if (s.modo === 'h') card.current?.setPointerCapture(e.pointerId);
    }
    if (s.modo !== 'h') return;
    s.movio = true;
    const ancho = card.current?.offsetWidth ?? 343;
    let v = s.base + mx;
    if (v > 0) v = v / 4; // resistencia hacia la derecha
    s.dx = Math.max(-ancho, v);
    setDx(s.dx);
  };
  const fin = () => {
    const s = g.current; if (s.id < 0) return; s.id = -1;
    if (s.modo !== 'h') return;
    const ancho = card.current?.offsetWidth ?? 343;
    setDx(null);
    if (s.dx < -ancho * 0.6) { onEliminar(); return; }
    onDeslizar(s.dx < -ABIERTA / 2);
  };
  return (
    <div className={'nt-desliza' + (saliendo ? ' is-sale' : '')}>
      <div className="nt-desliza__in">
        <button className="nt-eliminar" tabIndex={abierta ? 0 : -1} aria-hidden={!abierta} onClick={onEliminar}
          style={{ opacity: Math.min(1, -pos / 48) }}>
          <img src={`${A}basurero.svg`} alt="" />Eliminar
        </button>
        <button ref={card} className={'nt-card' + (n.leida ? ' is-leida' : '') + (dx !== null ? ' is-arrastra' : '')}
          style={{ transform: pos ? `translateX(${pos}px)` : undefined }}
          onPointerDown={ini} onPointerMove={mover} onPointerUp={fin} onPointerCancel={fin}
          onClick={() => { if (g.current.movio) { g.current.movio = false; return; } onAbrir(); }}
          aria-label={`${n.leida ? '' : 'No leída. '}${n.cat}, ${n.hora}. ${n.titulo}. ${n.texto}`}>
          <span className="nt-card__ico"><img src={`${A}ico-${ICONO[n.cat]}.svg`} alt="" /></span>
          <span className="nt-card__tx">
            <span className="nt-card__meta"><b>{n.cat}</b><span>{n.hora}</span></span>
            <span className="nt-card__t">{n.titulo}</span>
            <span className="nt-card__d">{n.texto}</span>
            {n.accion && <span className="nt-card__acc">{n.accion}<img src={`${A}flecha.svg`} alt="" /></span>}
          </span>
        </button>
      </div>
      {/* Acción «Eliminar» para lector de pantalla y teclado (sin tener que deslizar) */}
      <button className="sr-only" onClick={onEliminar}>Eliminar: {n.titulo}</button>
    </div>
  );
}

function Vacio({ tab, total, hayLeidas, filtrado, onVerLeidas, onTodas }:
  { tab: 'no' | 'si'; total: number; hayLeidas: boolean; filtrado: boolean; onVerLeidas: () => void; onTodas: () => void }) {
  if (total === 0) return (
    <div className="nt-vacio"><span className="nt-vacio__ico"><Bell size={36} strokeWidth={1.8} /></span>
      <h2>Aún no tienes notificaciones</h2><p>Aquí verás novedades de tus trámites, pagos y beneficios.</p></div>
  );
  if (filtrado) return (
    <div className="nt-vacio nt-vacio--corto"><h2>Nada en este tema</h2><p>{tab === 'no' ? 'No tienes notificaciones sin leer de este tema.' : 'No tienes notificaciones leídas de este tema.'}</p>
      <button className="nt-vacio__btn" onClick={onTodas}>Ver todas</button></div>
  );
  if (tab === 'no') return (
    <div className="nt-vacio"><span className="nt-vacio__ico"><img src={`${A}check.svg`} alt="" /></span>
      <h2>Estás al día</h2><p>No tienes notificaciones sin leer.</p>
      {hayLeidas && <button className="nt-vacio__btn" onClick={onVerLeidas}>Ver leídas</button>}</div>
  );
  return (
    <div className="nt-vacio"><span className="nt-vacio__ico"><MailOpen size={34} strokeWidth={1.8} /></span>
      <h2>No tienes notificaciones leídas</h2><p>Las que abras o marques como leídas aparecerán aquí.</p></div>
  );
}

function SkNotis() {
  return (
    <div className="nt-sk" aria-busy="true" aria-label="Cargando notificaciones">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="nt-sk__card">
          <span className="sk" style={{ width: 40, height: 40, borderRadius: 12 }} />
          <span className="nt-sk__l">
            <span className="sk" style={{ width: 90, height: 12, borderRadius: 6 }} />
            <span className="sk" style={{ width: '82%', height: 16, borderRadius: 6 }} />
            <span className="sk" style={{ width: '94%', height: 12, borderRadius: 6 }} />
            <span className="sk" style={{ width: '62%', height: 12, borderRadius: 6 }} />
          </span>
        </div>
      ))}
    </div>
  );
}

function HojaConfirmar({ n, onOk, onCancelar }: { n: number; onOk: () => void; onCancelar: () => void }) {
  const ref = useArrastrarCerrar(onCancelar);
  return (<EnApp>
    <div className="hf hf--velo" onClick={(e) => { if (e.target === e.currentTarget) onCancelar(); }}>
      <div className="hf__hoja nt-hoja" ref={ref} role="dialog" aria-modal="true" aria-labelledby="nt-c-t" aria-describedby="nt-c-d">
        <span className="hf__asa" />
        <span className="nt-hoja__ico nt-hoja__ico--64"><img src={`${A}sheet-check.svg`} alt="" /></span>
        <h2 id="nt-c-t" className="nt-hoja__t">¿Marcar todas como leídas?</h2>
        <p id="nt-c-d" className="nt-hoja__d">{n === 1 ? 'Tienes 1 notificación sin leer. La encontrarás en Leídas.' : `Tienes ${n} notificaciones sin leer. Las encontrarás en Leídas.`}</p>
        <button className="btn-primario" autoFocus onClick={onOk}>Marcar como leídas</button>
        <button className="nt-hoja__sec" onClick={onCancelar}>Cancelar</button>
      </div>
    </div>
  </EnApp>);
}

/* Error de conexión: no se cierra solo, espera «Reintentar» o «Cancelar» */
function HojaError({ onReintentar, onCancelar }: { onReintentar: () => void; onCancelar: () => void }) {
  return (<EnApp>
    <div className="hf hf--velo nt-velo-error">
      <div className="hf__hoja nt-hoja nt-hoja--error" role="alertdialog" aria-modal="true" aria-labelledby="nt-e-t" aria-describedby="nt-e-d">
        <span className="hf__asa" />
        <span className="nt-hoja__ico"><img className="nt-gira" src={`${A}cargando.svg`} alt="" /></span>
        <h2 id="nt-e-t" className="nt-hoja__t nt-hoja__t--sm">No pudimos conectarnos</h2>
        <p id="nt-e-d" className="nt-hoja__d nt-hoja__d--16">Revisa tu conexión a internet e inténtalo de nuevo. Tus datos se mantienen.</p>
        <button className="btn-primario nt-hoja__btn" autoFocus onClick={onReintentar}><i className="fa-solid fa-rotate-right" />Reintentar</button>
        <button className="btn-texto" onClick={onCancelar}>Cancelar</button>
      </div>
    </div>
  </EnApp>);
}

/* Detalle (Figma: «Pantalla en proceso»): al abrir la notificación ya quedó como leída */
export function DetalleNotificacion({ nav }: { nav: Nav }) {
  return (
    <div className="screen nt nt--det">
      <header className="suc__hdr nt-hdr">
        <button className="suc__back" aria-label="Volver" onClick={nav.back}><i className="fa-solid fa-arrow-left" /></button>
        <h1>Notificaciones</h1>
        <span className="suc__back" />
      </header>
      <div className="nt-proceso">
        <Clock size={60} strokeWidth={1.6} aria-hidden />
        <h2>Pantalla en proceso</h2>
        <p>Esta pantalla aún no está diseñada.</p>
      </div>
    </div>
  );
}
