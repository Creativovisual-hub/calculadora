import type { ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useArrastrarCerrar } from '../ui/useArrastrarCerrar';
import type { Nav } from '../App';
import { useCarga, SkPrivado } from '../ui/Skeleton';
import { EnApp } from '../ui/Comun';
import { useTirar } from '../ui/useTirar';
import { Avatar, type DatosPerfil } from './Perfil';
import { BENEFICIOS } from '../lib/beneficios';
import type { Poliza } from './Seguros';
import { CardEstado } from '../ui/CardEstado';
import { TarjetaResumen, ResumenAnio } from './Resumen';
import { HeartPulse, CircleDollarSign, ShieldCheck, PiggyBank, Sun, FileText, UserRound, ExternalLink, Users, HandHeart, Gift, CalendarDays, ChevronLeft, type LucideIcon } from 'lucide-react';

const A = '/a/priv/';

/* Home privado (Figma · 1_Bienvenida HOME): card de seguros (si tienes), banner, accesos directos y beneficios para ti. */
export function HomePrivado({ nav, perfil, onCerrarSesion, alFaceId, nSolicitudes = 0, polizas = [], nNotis = 0, onNotis }: { nav: Nav; perfil: DatosPerfil; onCerrarSesion: () => void; alFaceId?: () => void; nSolicitudes?: number; polizas?: Poliza[]; nNotis?: number; onNotis?: () => void }) {
  const cargando = useCarga(700);
  // Tras crear la clave desde la vitrina: ofrece Face ID y luego vuelve al beneficio
  const [faceId, setFaceId] = useState<'oferta' | 'permiso' | null>(alFaceId ? 'oferta' : null);
  const [menu, setMenu] = useState(false);
  const [salir, setSalir] = useState(false);
  const btnMenu = useRef<HTMLButtonElement>(null);
  const nombre = perfil.nombre.split(' ')[0];
  // Encabezado que se compacta al bajar (tipo Mercado Pago): el saludo se va y queda fija una barra con logo,
  // notificaciones y menú. Todo con position: sticky nativo (sin mover nada por JS, así no tiembla):
  // la barra del logo queda fija arriba y el encabezado azul, que pasa por detrás, se detiene con top negativo.
  const hdr = useRef<HTMLElement>(null);
  const filaTop = useRef<HTMLDivElement>(null);
  const filaPerfil = useRef<HTMLDivElement>(null);
  const dist = useRef(72);
  const raf = useRef(0);
  const [compacto, setCompacto] = useState(false);
  // Tirar para actualizar (igual que el home público): el encabezado queda fijo y el contenido baja
  const scr = useRef<HTMLDivElement>(null);
  const { desplaza, indicador, velo } = useTirar(scr);
  const arrastreFid = useArrastrarCerrar(() => { setFaceId(null); alFaceId?.(); }, faceId === 'oferta' && !cargando);
  useLayoutEffect(() => {
    const medir = () => {
      const b = filaTop.current, h = hdr.current; if (!b || !h) return;
      const hb = b.offsetHeight;
      h.style.marginTop = `-${hb}px`; h.style.paddingTop = `${hb + 16}px`;
      dist.current = Math.max(1, h.offsetHeight - hb - 22);
      h.style.top = `-${dist.current}px`; h.style.setProperty('--d', `${dist.current}px`);
    };
    medir(); addEventListener('resize', medir); return () => removeEventListener('resize', medir);
  }, []);
  const alDesplazar = (e: React.UIEvent<HTMLDivElement>) => {
    const y = e.currentTarget.scrollTop;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const t = Math.max(0, Math.min(1, y / dist.current));
      hdr.current?.style.setProperty('--t', t.toFixed(3));
      setCompacto(t > 0.6);
    });
  };
  return (
    <div className="screen priv priv--tirar" ref={scr} onScroll={alDesplazar}>
      <div ref={filaTop} className="priv__top priv__barra">
        <img className="priv__logo" src={`${A}logo.svg`} alt="Caja Los Andes" />
        <div className="priv__acc">
          <button className="priv__noti" aria-label={nNotis ? `Notificaciones, ${nNotis} ${nNotis === 1 ? 'nueva' : 'nuevas'}` : 'Notificaciones'} onClick={onNotis}>
            <img src={`${A}campana.svg`} alt="" />{nNotis > 0 && <b>{nNotis > 9 ? '9+' : nNotis}</b>}
          </button>
          <button ref={btnMenu} className="btn-menu" aria-label="Abrir menú" aria-haspopup="dialog" aria-expanded={menu} onClick={() => setMenu(true)}>
            <i className="fa-solid fa-bars" />
          </button>
        </div>
      </div>
      <header ref={hdr} className={'priv__hdr priv__hdr--pegajoso' + (compacto ? ' is-compacto' : '')}>
        <div ref={filaPerfil} className="priv__perfil">
          <p className="priv__hola">¡Hola, {nombre}!</p>
          <button className="priv__avatar" aria-label="Mi perfil" onClick={() => nav.push('perfil')}>
            <Avatar datos={perfil} size={52} />
          </button>
        </div>
      </header>

      <div className="priv__tirar">{indicador}</div>
      <div className="priv__cuerpo" style={desplaza}>
        {cargando ? <SkPrivado /> : <CuerpoPrivado nav={nav} polizas={polizas} nombre={perfil.nombre.split(' ')[0]} />}
      </div>
      {velo}

      {faceId && !cargando && (<EnApp>
        <div className="hf hf--velo" role="dialog" aria-modal="true" aria-label="Entra más rápido con Face ID" onClick={(e) => { if (e.target === e.currentTarget && faceId !== 'permiso') { setFaceId(null); alFaceId?.(); } }}>
          <div className="hf__hoja hfid" ref={arrastreFid}>
            <span className="hf__asa" />
            <span className="hfid__ico" aria-hidden>
              <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 18V10a6 6 0 0 1 6-6h8M46 4h8a6 6 0 0 1 6 6v8M60 46v8a6 6 0 0 1-6 6h-8M18 60h-8a6 6 0 0 1-6-6v-8" />
                <path d="M22 24v5M42 24v5M32 25v11h-3M23 44c5 4 13 4 18 0" />
              </svg>
            </span>
            <h2 className="hfid__t">Entra más rápido con Face ID</h2>
            <p className="hfid__d">La próxima vez entra sin escribir tu clave. Puedes cambiarlo cuando quieras en Mi perfil.</p>
            <button className="btn-primario" onClick={() => setFaceId('permiso')}>Activar Face ID</button>
            <button className="btn-texto" onClick={() => { setFaceId(null); alFaceId?.(); }}>Ahora no</button>
          </div>
          {faceId === 'permiso' && (
            <div className="ios-alerta" role="alertdialog" aria-modal="true" aria-labelledby="ios-alerta-t">
              <div className="ios-alerta__caja">
                <p id="ios-alerta-t" className="ios-alerta__t">¿Permitir que “Caja Los Andes” use Face ID?</p>
                <p className="ios-alerta__d">Úsalo para entrar a tu cuenta de forma rápida y segura.</p>
                <div className="ios-alerta__acc">
                  <button onClick={() => { setFaceId(null); alFaceId?.(); }}>No permitir</button>
                  <button className="is-ok" onClick={() => { setFaceId(null); alFaceId?.(); }}>OK</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </EnApp>)}

      {menu && <Drawer perfil={perfil} onCerrar={() => { setMenu(false); btnMenu.current?.focus(); }}
        nSolicitudes={nSolicitudes} onSolicitudes={() => { setMenu(false); nav.push('solicitudes'); }}
        onPerfil={() => { setMenu(false); nav.push('perfil'); }} onCerrarSesion={() => { setMenu(false); setSalir(true); }}
        onIr={(r) => { setMenu(false); nav.push(r as Parameters<Nav['push']>[0]); }} />}

      {salir && <ConfirmarSalida onCancelar={() => { setSalir(false); btnMenu.current?.focus(); }} onSalir={() => { setSalir(false); onCerrarSesion(); }} />}
    </div>
  );
}

/* Accesos directos: todos los íconos en outline (Lucide, mismo estilo de trazo que la barra inferior).
 */
const ICO = { size: 24, strokeWidth: 1.75, 'aria-hidden': true } as const;
const ACCESOS: { t: string; I: LucideIcon; web?: string; ir?: 'seguros' | 'certificados' }[] = [
  { t: 'Licencias\nmédicas', I: HeartPulse },
  { t: 'Créditos', I: CircleDollarSign },
  { t: 'Seguros', I: ShieldCheck, ir: 'seguros' },
  { t: 'Ahorro', I: PiggyBank },
  { t: 'Turismo', I: Sun, web: 'https://www.cajalosandes.cl/turismo' },
  { t: 'Certificados', I: FileText, ir: 'certificados' },
  { t: 'Pensionados', I: UserRound },
];
const PARA_TI = ['cruzverde', 'transvip', 'mindsight']; // títulos cortos, como en Figma

function CuerpoPrivado({ nav, polizas, nombre }: { nav: Nav; polizas: Poliza[]; nombre: string }) {
  const [resumen, setResumen] = useState(false);
  useEffect(() => {
    if (sessionStorage.getItem('resumenVisto')) return;
    const t = setTimeout(() => { sessionStorage.setItem('resumenVisto', '1'); setResumen(true); }, 900);
    return () => clearTimeout(t);
  }, []);
  const [pronto, setPronto] = useState('');
  const [pag, setPag] = useState(0);
  const [web, setWeb] = useState<string | null>(null);
  const tPronto = useRef(0);
  const avisar = (t: string) => { setPronto(t); clearTimeout(tPronto.current); tPronto.current = window.setTimeout(() => setPronto(''), 2400); };
  useEffect(() => () => clearTimeout(tPronto.current), []);
  const bens = PARA_TI.map((id) => BENEFICIOS.find((b) => b.id === id)).filter(Boolean) as typeof BENEFICIOS;
  return (
    <main className="hp">
      {polizas.length > 0 && (
        <CardEstado titulo="Seguro" dato={`${polizas.length} vigente${polizas.length > 1 ? 's' : ''}`} badge={polizas.length > 1 ? 'Vigentes' : 'Vigente'}
          aviso="Conoce aquí tus seguros" onVer={() => nav.push('misSeguros')} />
      )}

      <TarjetaResumen onAbrir={() => setResumen(true)} />
      {resumen && <ResumenAnio nombre={nombre} onCerrar={() => setResumen(false)} />}

      <button className="hp-banner" onClick={() => avisar('Créditos estará disponible muy pronto.')}>
        <img src="/a/priv/banner.png" alt="Tienes un crédito pre aprobado. Revísalo aquí" />
      </button>

      <section className="hp-sec">
        <h2 className="hp-sec__t">ACCESOS DIRECTOS</h2>
        <div className="hp-accesos">
          {ACCESOS.map((a) => (
            <button key={a.t} className="hp-acceso" onClick={() => (a.ir ? nav.push(a.ir) : a.web ? setWeb(a.web) : avisar(`${a.t.replace('\n', ' ')} estará disponible muy pronto.`))}>
              <span className="hp-acceso__ico"><a.I {...ICO} /></span>
              <span className="hp-acceso__t">{a.t}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="hp-sec">
        <h2 className="hp-sec__t hp-sec__t--ben">BENEFICIOS PARA TI</h2>
        <div className="hp-car" onScroll={(e) => { const el = e.currentTarget; setPag(Math.round(el.scrollLeft / 269)); }}>
          {bens.map((b) => (
            <article key={b.id} className="hp-ben">
              <button className="hp-ben__img" onClick={() => nav.push('beneficio', b.id)} aria-label={`${b.titulo} ${b.nombre}`}>
                <img src={`/a/ben/${b.img}`} alt="" />
                <span className="hp-ben__titulo">{b.titulo}</span>
                <span className="hp-ben__marca">{b.nombre}</span>
              </button>
              <div className="hp-ben__cuerpo">
                <p>{b.desc}</p>
                <button className="hp-ben__acc" onClick={() => nav.push('beneficio', b.id)}><i className="fa-solid fa-qrcode" aria-hidden />Obtener código</button>
              </div>
            </article>
          ))}
        </div>
        <div className="hp-pag" aria-hidden>{bens.map((b, k) => <span key={b.id} className={k === pag ? 'is-on' : ''} />)}</div>
      </section>

      {web && <HojaWeb url={web} onCerrar={() => setWeb(null)} />}
      <p className={'hp-pronto' + (pronto ? ' is-on' : '')} role="status" aria-live="polite"><i className="fa-regular fa-clock" />{pronto}</p>
    </main>
  );
}

/* Aviso antes de salir al portal web (p. ej. Turismo → cajalosandes.cl/turismo) */
function HojaWeb({ url, onCerrar }: { url: string; onCerrar: () => void }) {
  const ok = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ok.current?.focus();
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar(); };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, []);
  const arrastre = useArrastrarCerrar(onCerrar);
  const sitio = url.replace(/^https?:\/\/(www\.)?/, '');
  return (
    <EnApp>
      <div className="hf hf--velo" onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }}>
        <div className="hf__hoja salir" ref={arrastre} role="dialog" aria-modal="true" aria-labelledby="web-t" aria-describedby="web-d">
          <span className="hf__asa" />
          <span className="salir__ico" aria-hidden><ExternalLink size={24} strokeWidth={1.75} /></span>
          <h2 id="web-t" className="salir__t">Abriremos nuestro portal web</h2>
          <p id="web-d" className="salir__d">Para ver este contenido te redirigiremos a <b className="web__sitio">{sitio}</b>.</p>
          <button ref={ok} className="btn-primario" onClick={() => { window.open(url, '_blank', 'noopener'); onCerrar(); }}>Continuar</button>
          <button className="btn-borde" onClick={onCerrar}>Quedarme en la app</button>
        </div>
      </div>
    </EnApp>
  );
}

/* Confirmación antes de cerrar sesión: «Cerrar sesión» lleva al espacio público; «Cancelar» deja todo igual */
function ConfirmarSalida({ onCancelar, onSalir }: { onCancelar: () => void; onSalir: () => void }) {
  const arrastre = useArrastrarCerrar(onCancelar);
  const ok = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ok.current?.focus();
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancelar(); };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, []);
  return (
    <EnApp>
      <div className="hf hf--velo" onClick={(e) => { if (e.target === e.currentTarget) onCancelar(); }}>
        <div className="hf__hoja salir" ref={arrastre} role="alertdialog" aria-modal="true" aria-labelledby="salir-t" aria-describedby="salir-d">
          <span className="hf__asa" />
          <span className="salir__ico" aria-hidden><i className="fa-solid fa-arrow-right-from-bracket" /></span>
          <h2 id="salir-t" className="salir__t">¿Deseas cerrar sesión?</h2>
          <p id="salir-d" className="salir__d">Para ver tu perfil y tus datos, tendrás que ingresar de nuevo.</p>
          <button ref={ok} className="btn-primario" onClick={onSalir}>Cerrar sesión</button>
          <button className="btn-texto" onClick={onCancelar}>Cancelar</button>
        </div>
      </div>
    </EnApp>
  );
}

/* Menú lateral del sitio privado. Por ahora solo «Mi perfil» y «Cerrar sesión» funcionan; el resto avisa que viene pronto. */
/* Íconos del menú: todos de línea, mismo grosor y tamaño */
const ICO_DW: Record<string, ReactNode> = {
  Solicitudes: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4" /><path d="M14 3v4a1 1 0 0 0 1 1h4v2" /><path d="M9 9h2M9 13h4M9 17h1.5" /><path d="M18.4 13.6a1.9 1.9 0 0 1 2.7 2.7L16.5 21 14 21.5l.5-2.5z" /></>,
  Certificados: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M9 13h6M9 17h6M9 9h1" /></>,
  'Cargas familiares': <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.7a3.5 3.5 0 0 1 0 6.6" /><path d="M18 14.2a6.5 6.5 0 0 1 3.5 5.8" /></>,
  'Configuración': <><path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" /><circle cx="15" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="17" cy="18" r="2" /></>,
  'Cotizar un seguro': <><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z" /><path d="M9 12l2 2 4-4" /></>,
  'Simular un crédito': <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8.5 7h7M8.5 11h1M12 11h1M15.5 11h.01M8.5 14.5h1M12 14.5h1M8.5 18h1M12 18h1M15.5 14.5v3.5" /></>,
  'Turismo': <><circle cx="12" cy="12" r="4" /><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1" /></>,
  '¿Cómo afiliarme?': <><circle cx="10" cy="8" r="3.5" /><path d="M3.5 20a6.5 6.5 0 0 1 11.2-4.5" /><path d="M18 14v6M15 17h6" /></>,
  'Pensionados': <><circle cx="12" cy="7.5" r="3.5" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /></>,
  'Centro de ayuda': <><circle cx="12" cy="12" r="9" /><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6" /><path d="M12 17.2h.01" strokeWidth="2.4" /></>,
};
const IcoDw = ({ t }: { t: string }) => (
  <svg className="dw__ico dw__ico--svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{ICO_DW[t]}</svg>
);
const OPCIONES = [
  { t: 'Solicitudes', i: '' },
  { t: 'Certificados', i: '' },
  { t: 'Cargas familiares', i: '' },
];
const AJUSTES = [
  { t: 'Configuración', i: '' },
  { t: 'Centro de ayuda', i: '' },
];
const SIN_SESION = [
  { t: 'Cotizar un seguro', i: '' },
  { t: 'Simular un crédito', i: '' },
  { t: 'Turismo', i: '' },
];
const CONOCE = [
  { t: 'Pensionados', i: '' },
  { t: '¿Cómo afiliarme?', i: '' },
];
/* Privado: categorías con segundo nivel (cada servicio vive en un solo lugar; lo transversal va abajo) */
type Sub = { t: string; ir?: string; web?: string };
type CatDw = { t: string; d: string; I: LucideIcon; subs: Sub[] };
const CATEGORIAS: CatDw[] = [
  { t: 'Licencias médicas', d: 'Estado, ingreso y pagos', I: HeartPulse, subs: [{ t: 'Mis licencias' }, { t: 'Ingresar una licencia' }, { t: 'Pagos de mi licencia' }] },
  { t: 'Créditos', d: 'Tus créditos, cuotas y simulación', I: CircleDollarSign, subs: [{ t: 'Mis créditos' }, { t: 'Simula tu crédito' }, { t: 'Crédito de salud' }, { t: 'Paga tu cuota' }, { t: 'Reembolso de saldo a favor' }, { t: 'Portabilidad financiera' }] },
  { t: 'Seguros', d: 'Tus pólizas y contratación', I: ShieldCheck, subs: [{ t: 'Mis seguros', ir: 'misSeguros' }, { t: 'Contrata un seguro', ir: 'seguros' }, { t: 'Paga tu seguro' }] },
  { t: 'Ahorro', d: 'Vivienda, fondos mutuos y APV', I: PiggyBank, subs: [{ t: 'Cuenta de Ahorro Vivienda' }, { t: 'Fondos mutuos' }, { t: 'APV' }] },
  { t: 'Familia', d: 'Cargas, asignación y bonos', I: Users, subs: [{ t: 'Mis cargas familiares' }, { t: 'Consulta de tramos' }, { t: 'Aporte familiar permanente' }, { t: 'Bonos familiares' }, { t: 'Programa cuidadores' }] },
  { t: 'Salud y bienestar', d: 'Planes y programas de salud', I: HandHeart, subs: [{ t: 'Plan Listas de Espera' }, { t: 'Plan Salud 50+' }, { t: 'Bienestar integral' }, { t: 'Plan general' }, { t: 'Bienestar salud' }] },
  { t: '50+ y pensionados', d: 'Reembolsos, actividades y aportes', I: UserRound, subs: [{ t: 'Reembolsos' }, { t: 'Actividades' }, { t: 'Aporte pensionados' }] },
  { t: 'Beneficios', d: 'Descuentos y fondos concursables', I: Gift, subs: [{ t: 'Beneficios para ti', ir: 'beneficios' }, { t: 'Fondos concursables' }] },
  { t: 'Turismo', d: 'Reservas y viajes', I: Sun, subs: [{ t: 'Realiza tu reserva', web: 'https://www.cajalosandes.cl/turismo' }, { t: 'Paga tu reserva' }, { t: 'Vuelos y paquetes (Despegar)', web: 'https://www.despegar.cl' }] },
];
export type DrawerPublico = { onIngresar: () => void; onActivar: () => void; onSeguros: () => void };
export function Drawer({ perfil, onCerrar, onPerfil, onCerrarSesion, onSolicitudes, nSolicitudes = 0, publico, onIr }: { perfil?: DatosPerfil; onCerrar: () => void; onPerfil?: () => void; onCerrarSesion?: () => void; onSolicitudes?: () => void; nSolicitudes?: number; publico?: DrawerPublico; onIr?: (r: string) => void }) {
  const [cat, setCat] = useState<CatDw | null>(null);
  // Prototipo: switch para comparar las 2 propuestas de menú (A: lista actual · B: categorías)
  const [prop, setProp] = useState<'A' | 'B'>(() => (localStorage.getItem('dwPropuesta') === 'A' ? 'A' : 'B'));
  const cambiarProp = (v: 'A' | 'B') => { setProp(v); setCat(null); setVolvio(false); localStorage.setItem('dwPropuesta', v); };
  const [volvio, setVolvio] = useState(false);
  const btnCats = useRef<HTMLButtonElement>(null);
  // Al cambiar de nivel: el panel vuelve arriba y el foco va al botón «Categorías» (lector de pantalla y teclado)
  useEffect(() => { panel.current?.scrollTo({ top: 0 }); if (cat) btnCats.current?.focus({ preventScroll: true }); }, [cat]);
  // Entra y sale con transición (misma curva en ambos sentidos) y se puede cerrar deslizando hacia la derecha
  const [abierto, setAbierto] = useState(false);
  const [arrastre, setArrastre] = useState(0);
  const [arrastrando, setArrastrando] = useState(false);
  const [pronto, setPronto] = useState('');
  const x = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const tPronto = useRef(0);
  const toque = useRef<{ x: number; y: number; t: number; eje: '' | 'x' | 'y' } | null>(null);
  const cerrando = useRef(false);
  const cerrar = (luego = onCerrar) => {
    if (cerrando.current) return; cerrando.current = true;
    setArrastrando(false); setAbierto(false); setTimeout(luego, 320);
  };
  useEffect(() => {
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setAbierto(true)));
    x.current?.focus({ preventScroll: true });
    const f = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cerrar();
      // Foco atrapado dentro del menú
      if (e.key === 'Tab' && panel.current) {
        const els = panel.current.querySelectorAll<HTMLElement>('button');
        const a = els[0], z = els[els.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    addEventListener('keydown', f);
    return () => { cancelAnimationFrame(r); removeEventListener('keydown', f); clearTimeout(tPronto.current); };
  }, []);
  const gestos = {
    onTouchStart: (e: React.TouchEvent) => { const t = e.touches[0]; toque.current = { x: t.clientX, y: t.clientY, t: Date.now(), eje: '' }; },
    onTouchMove: (e: React.TouchEvent) => {
      const s0 = toque.current; if (!s0) return;
      const t = e.touches[0], dx = t.clientX - s0.x, dy = t.clientY - s0.y;
      if (!s0.eje && Math.hypot(dx, dy) > 8) s0.eje = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (s0.eje === 'x') { setArrastrando(true); setArrastre(Math.max(0, dx)); }
    },
    onTouchEnd: () => {
      const s0 = toque.current; toque.current = null;
      if (!s0 || s0.eje !== 'x') return;
      const w = panel.current?.offsetWidth ?? 320, v = arrastre / Math.max(1, Date.now() - s0.t);
      setArrastrando(false);
      if (arrastre > w * 0.35 || v > 0.5) cerrar(); else setArrastre(0);
    },
  };
  const ancho = panel.current?.offsetWidth ?? 340;
  const estiloPanel: React.CSSProperties = { transform: abierto ? `translateX(${arrastre}px)` : 'translateX(105%)', transition: arrastrando ? 'none' : undefined };
  const estiloVelo: React.CSSProperties = { opacity: abierto ? 1 - arrastre / ancho : 0, transition: arrastrando ? 'none' : undefined };
  const avisar = (t: string) => { setPronto(t); clearTimeout(tPronto.current); tPronto.current = window.setTimeout(() => setPronto(''), 2200); };
  const fila = (o: { t: string; i: string }) => (
    <li key={o.t}>
      <button className="dw__op" onClick={() => (o.t === 'Solicitudes' && onSolicitudes ? cerrar(onSolicitudes)
        : o.t === 'Cotizar un seguro' && publico ? cerrar(publico.onSeguros)
        : o.t === 'Certificados' && onIr ? cerrar(() => onIr('certificados'))
        : o.t === 'Turismo' ? window.open('https://www.cajalosandes.cl/turismo', '_blank', 'noopener')
        : avisar(o.t))}>
        <IcoDw t={o.t} /><span>{o.t}</span>
        {o.t === 'Solicitudes' && nSolicitudes > 0 && <b className="dw__num" aria-label={`${nSolicitudes} en curso`}>{nSolicitudes}</b>}
        <i className={o.t === 'Turismo' ? 'fa-solid fa-arrow-up-right-from-square dw__chev' : 'fa-solid fa-chevron-right dw__chev'} aria-hidden />
        {o.t === 'Turismo' && <span className="sr-only">, abre el sitio web</span>}
      </button>
    </li>
  );
  return (
    <EnApp>
      <div className={'dw' + (abierto ? ' is-abierto' : '')} role="dialog" aria-modal="true" aria-label="Menú">
        <div className="dw__velo" style={estiloVelo} onClick={() => cerrar()} />
        <div className="dw__panel" ref={panel} style={estiloPanel} {...gestos}>
          <div className="dw__top">
            <img className="dw__logo" src="/a/comun/logo-azul.svg" alt="Caja Los Andes" />
            <button ref={x} className="dw__x" aria-label="Cerrar menú" onClick={() => cerrar()}><i className="fa-solid fa-xmark" /></button>
          </div>
{publico ? (<>
          <div className="dw__acceso">
            <button className="dw__perfil" onClick={() => cerrar(publico.onIngresar)}>
              <span className="dw__acceso-ico" aria-hidden><i className="fa-regular fa-user" /></span>
              <span className="dw__nombre dw__nombre--acceso">Ingresar<small>Revisa tu cuenta</small></span>
              <span className="dw__flecha" aria-hidden><i className="fa-solid fa-arrow-right" /></span>
            </button>
            <button className="dw__acceso-link" onClick={() => cerrar(publico.onActivar)}>¿No tienes clave? <b>Créala aquí</b></button>
          </div>
          <p className="dw__sec">Explora</p>
          <ul className="dw__lista">{SIN_SESION.map(fila)}</ul>
          <p className="dw__sec">Conoce Caja Los Andes</p>
          <ul className="dw__lista">{CONOCE.map(fila)}</ul>
          <p className="dw__legal"><button onClick={() => avisar('Términos y privacidad')}>Términos y privacidad</button><span>Versión 1.0.0</span></p>
          </>) : perfil && (<>
          <button className="dw__perfil" onClick={() => cerrar(onPerfil ?? onCerrar)}>
            <Avatar datos={perfil} size={44} clase="av--anillo" />
            <span className="dw__nombre">{perfil.nombre.split(' ')[0]}<span className="sr-only">, ver mi perfil</span></span>
            <span className="dw__flecha" aria-hidden><i className="fa-solid fa-arrow-right" /></span>
          </button>
          {prop === 'A' ? (<div className="dw__n1" key="A">
            <ul className="dw__lista">{OPCIONES.map(fila)}</ul>
            <p className="dw__sec">Ajustes y ayuda</p>
            <ul className="dw__lista">{AJUSTES.map(fila)}</ul>
            <button className="dw__salir" onClick={() => cerrar(onCerrarSesion ?? onCerrar)}>Cerrar sesión <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden /></button>
          </div>) : cat ? (
            <div className="dw__n2" key={cat.t}>
              <button ref={btnCats} className="dw__atras" onClick={() => { setCat(null); setVolvio(true); }}><ChevronLeft size={18} strokeWidth={2} aria-hidden />Categorías</button>
              <div className="dw__cat-hdr"><span className="dw__cat-ico"><cat.I size={22} strokeWidth={1.7} aria-hidden /></span><span><b>{cat.t}</b><small>{cat.d}</small></span></div>
              <ul className="dw__lista dw__lista--n2">
                {cat.subs.map((x) => (
                  <li key={x.t}>
                    <button className="dw__op dw__op--n2" onClick={() => (x.ir && onIr ? cerrar(() => onIr(x.ir!)) : x.web ? window.open(x.web, '_blank', 'noopener') : avisar(x.t))}>
                      <span>{x.t}{x.web && <span className="sr-only">, abre un sitio externo</span>}</span>
                      <i className={x.web ? 'fa-solid fa-arrow-up-right-from-square dw__chev' : 'fa-solid fa-chevron-right dw__chev'} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (<div className={'dw__n1' + (volvio ? ' is-vuelve' : '')}>
            <p className="dw__sec dw__sec--top">Categorías</p>
            <ul className="dw__lista dw__lista--cats">
              {CATEGORIAS.map((c) => (
                <li key={c.t}>
                  <button className="dw__op dw__op--cat" onClick={() => setCat(c)} aria-haspopup="true">
                    <span className="dw__cat-ico"><c.I size={22} strokeWidth={1.7} aria-hidden /></span>
                    <span className="dw__op-tx"><b>{c.t}</b><small>{c.d}</small></span>
                    <i className="fa-solid fa-chevron-right dw__chev" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
            <p className="dw__sec">Trámites y ayuda</p>
            <ul className="dw__lista">
              {fila({ t: 'Solicitudes', i: '' })}
              {fila({ t: 'Certificados', i: '' })}
              <li><button className="dw__op" onClick={() => avisar('Agenda una atención')}><CalendarDays className="dw__ico dw__ico--svg" size={24} strokeWidth={1.7} aria-hidden /><span>Agenda una atención</span><i className="fa-solid fa-chevron-right dw__chev" aria-hidden /></button></li>
              <li><button className="dw__op" onClick={() => (onIr ? cerrar(() => onIr('ayuda')) : avisar('Centro de ayuda'))}><IcoDw t="Centro de ayuda" /><span>Centro de ayuda</span><i className="fa-solid fa-chevron-right dw__chev" aria-hidden /></button></li>
            </ul>
          <button className="dw__salir" onClick={() => cerrar(onCerrarSesion ?? onCerrar)}>Cerrar sesión <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden /></button>
          </div>)}
          <div className="dw__switch" role="radiogroup" aria-label="Propuesta de menú (prototipo)">
            <span>Propuesta de menú</span>
            <div className="dw__switch-seg">
              {(['A', 'B'] as const).map((v) => (
                <button key={v} role="radio" aria-checked={prop === v} className={prop === v ? 'is-on' : ''} onClick={() => cambiarProp(v)}>{v === 'A' ? 'A · Lista' : 'B · Categorías'}</button>
              ))}
            </div>
          </div>
          </>)}
          <p className={'dw__pronto' + (pronto ? ' is-on' : '')} role="status" aria-live="polite">
            {pronto && <><i className="fa-regular fa-clock" aria-hidden /><span><b>{pronto}</b> estará disponible muy pronto.</span></>}
          </p>
        </div>
      </div>
    </EnApp>
  );
}
