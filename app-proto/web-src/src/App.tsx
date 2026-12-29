import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Home } from './screens/Home';
import { LoginRut, LoginClave, Conectando } from './screens/Login';
import { Recuperar, NoAfiliado } from './screens/Recuperar';
import { Biometria } from './screens/Biometria';
import { IdentidadOk, CrearClave, ClaveCreada } from './screens/CrearClave';
import { Bienvenida } from './screens/Bienvenida';
import { MiPerfil, MedioPago, PERFIL_INICIAL, type DatosPerfil, type Aviso, type PerfilCtx } from './screens/Perfil';
import { HomePrivado } from './screens/HomePrivado';
import { MisSolicitudes, NuevaSolicitud, TemaSolicitud, FormSolicitud, SolicitudEnviada, DetalleSolicitud, enCurso, type Sol, type SolCtx } from './screens/Solicitudes';
import { Sucursales } from './screens/Sucursales';
import { Beneficios, DetalleBeneficio, type BenCtx } from './screens/Beneficios';
import { LoginRapido } from './screens/Login';
import { Seguros, DetalleSeguro, FlujoSeguro, SeguroContratado, MisSeguros, type SegCtx, type SegId, type Poliza } from './screens/Seguros';
import { NavBar, type Tab } from './ui/NavBar';
import { CentroAyuda } from './screens/Ayuda';
import { Certificados } from './screens/Certificados';
import { Notificaciones, DetalleNotificacion, NOTIS_INICIALES, type Noti, type NotiCtx } from './screens/Notificaciones';

export type Route = 'home' | 'rut' | 'clave' | 'noAfiliado' | 'recuperar' | 'biometria' | 'identidadOk' | 'crearClave' | 'claveCreada' | 'bienvenida' | 'privado' | 'sucursales' | 'beneficios' | 'beneficio' | 'loginRapido' | 'conectando' | 'activar' | 'perfil' | 'medioPago' | 'perfilBio' | 'solicitudes' | 'solNueva' | 'solTema' | 'solForm' | 'solEnviada' | 'solDetalle' | 'seguros' | 'seguro' | 'segFlujo' | 'segListo' | 'misSeguros' | 'notificaciones' | 'notifDetalle' | 'ayuda' | 'certificados';
export type Nav = { push: (r: Route, p?: string) => void; back: () => void; home: () => void; replace: (r: Route) => void; reset: (r: Route) => void; tab: (r: Route) => void; barra: (visible: boolean) => void };
type Entrada = { id: number; r: Route; p?: string };
type Anim = 'push' | 'pop' | 'fade' | 'none';
let sec = 0;
const nueva = (r: Route, p?: string): Entrada => ({ id: ++sec, r, p });

export default function App() {
  // Pila de navegación: las pantallas anteriores quedan montadas (conservan su estado y scroll), como en una app nativa
  const [stack, setStack] = useState<Entrada[]>(() => [nueva('home')]);
  const [anim, setAnim] = useState<Anim>('none');
  const [saliendo, setSaliendo] = useState<Entrada | null>(null);
  const [rut, setRut] = useState('');
  const [sesion, setSesion] = useState(false);
  const [historial, setHistorial] = useState<string[]>([]);
  const [volverBen, setVolverBen] = useState(false);
  // Seguro que se estaba cotizando cuando se pidió ingresar: tras el login el flujo sigue donde quedó
  const [volverSeg, setVolverSeg] = useState<SegId | null>(null);
  // La card «Seguro» del home privado aparece recién cuando contratas tu primer seguro
  const [polizas, setPolizas] = useState<Poliza[]>([]);
  // Entrada del detalle que debe abrir la hoja del código al mostrarse (tras ingresar desde «Obtener beneficio»)
  const [codigoEn, setCodigoEn] = useState(0);
  const [barra, setBarra] = useState(true);
  const [perfil, setPerfil] = useState<DatosPerfil>(PERFIL_INICIAL);
  const [avisoPerfil, setAvisoPerfil] = useState<Aviso>(null);
  // Mis solicitudes: parte vacía («primera vez»); en el prototipo se alterna con un ejemplo manteniendo presionado el título
  const [sols, setSols] = useState<Sol[]>([]);
  const [avisoSol, setAvisoSol] = useState<Aviso>(null);
  // Notificaciones: la campanita cuenta las no leídas y vuelve a cero al entrar a la sección (las no leídas siguen ahí hasta abrirlas)
  const [notis, setNotis] = useState<Noti[]>(NOTIS_INICIALES);
  const [campanaVista, setCampanaVista] = useState(false);
  const [permisoNoti, setPermisoNoti] = useState(false);
  const alBio = useRef<(() => void) | null>(null);
  const timer = useRef<number>(0);
  const animar = useCallback((a: Anim) => {
    setAnim(a); clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { setAnim('none'); setSaliendo(null); }, 420);
  }, []);
  const back = useCallback(() => {
    setStack((s) => {
      if (s.length < 2) return s;
      setSaliendo(s[s.length - 1]); animar('pop');
      return s.slice(0, -1);
    });
  }, [animar]);
  const nav = useMemo<Nav>(() => ({
    push: (r, p) => { setStack((s) => [...s, nueva(r, p)]); animar('push'); history.pushState(null, ''); },
    replace: (r) => { setStack((s) => [...s.slice(0, -1), nueva(r)]); animar('fade'); },
    back,
    home: () => { setStack([nueva('home')]); animar('fade'); },
    reset: (r) => { setStack([nueva(r)]); animar('fade'); },
    tab: (r) => { setStack([nueva(r)]); animar('fade'); },
    barra: setBarra,
  }), [back, animar]);
  // Splash (está en index.html para verse antes de que cargue la app): sale cuando termina su animación
  useEffect(() => {
    const el = document.getElementById('splash');
    if (!el) return;
    let hecho = false;
    const salir = () => {
      if (hecho) return; hecho = true;
      setTimeout(() => { el.classList.add('is-fuera'); dispatchEvent(new Event('splashfin')); }, 800);
      setTimeout(() => el.remove(), 1200);
    };
    const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ultima = el.querySelector('.splash__letra:last-child');
    ultima?.addEventListener('animationend', salir);
    const resguardo = setTimeout(salir, reducido ? 300 : 6000);
    return () => { ultima?.removeEventListener('animationend', salir); clearTimeout(resguardo); };
  }, []);
  // Color de la zona de la hora según la pantalla: azul si su parte superior es azul, blanco si es blanca
  const AZUL: Route[] = ['home', 'beneficios', 'beneficio', 'sucursales', 'privado', 'rut', 'clave', 'loginRapido', 'seguros', 'seguro', 'segFlujo', 'misSeguros', 'notificaciones', 'notifDetalle', 'ayuda', 'certificados'];
  const arribaAzul = AZUL.includes(stack[stack.length - 1].r);
  const arribaGris = ['perfil', 'medioPago', 'solicitudes', 'solNueva', 'solTema', 'solForm', 'solEnviada', 'solDetalle'].includes(stack[stack.length - 1].r);
  // Con el teclado abierto (un campo de texto con foco) el fondo que asoma al moverse la pantalla es blanco, como en las apps nativas
  const [teclado, setTeclado] = useState(false);
  useEffect(() => {
    const esCampo = (el: EventTarget | null) => el instanceof HTMLTextAreaElement
      || (el instanceof HTMLInputElement && !['checkbox', 'radio', 'range', 'file', 'button', 'submit'].includes(el.type));
    const entra = (e: FocusEvent) => { if (esCampo(e.target)) setTeclado(true); };
    const sale = (e: FocusEvent) => { if (!esCampo(e.relatedTarget)) setTeclado(false); };
    addEventListener('focusin', entra); addEventListener('focusout', sale);
    return () => { removeEventListener('focusin', entra); removeEventListener('focusout', sale); };
  }, []);
  useEffect(() => {
    const color = teclado ? (arribaGris ? '#f4f4f8' : '#ffffff') : arribaAzul ? '#191467' : arribaGris ? '#f4f4f8' : '#ffffff';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
    // La zona de la hora muestra el fondo de la página: mismo color que la parte de arriba de la pantalla
    document.documentElement.style.backgroundColor = color;
    document.body.style.backgroundColor = color;
  }, [arribaAzul, arribaGris, teclado]);
  // Botón/gesto "atrás" del teléfono
  useEffect(() => { const f = () => back(); addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, [back]);

  // Con la sesión iniciada toda la app es la privada: Inicio lleva al home privado y los beneficios no vuelven a pedir la clave
  useEffect(() => { if (!sesion && stack.some((e) => e.r === 'privado')) setSesion(true); }, [stack, sesion]);
  const enPrivado = sesion || stack[0].r === 'privado';
  const conSesion = enPrivado;
  const cerrarSesion = () => { setSesion(false); setVolverBen(false); setVolverSeg(null); setStack([nueva('home')]); animar('fade'); };
  // Sin barra inferior en Beneficios y Seguros: «volver» vuelve atrás o, si se llegó directo, al inicio que corresponda
  const alInicio = () => nav.tab(enPrivado ? 'privado' : 'home');
  const ctx: BenCtx = { abrir: (id) => nav.push('beneficio', id), historial, setHistorial, privado: enPrivado,
    volver: () => (stack.length > 1 ? back() : alInicio()) };
  // Tras ingresar desde un beneficio, vuelve al detalle con el beneficio desbloqueado y abre la hoja del código
  const alBeneficio = () => {
    setSesion(true); setVolverBen(false);
    setStack((s) => {
      const i = s.map((x) => x.r).lastIndexOf('beneficio');
      if (i < 0) return s;
      setCodigoEn(s[i].id);
      return s.slice(0, i + 1);
    });
    animar('pop');
  };
  // Afiliado sin clave: tras crear la clave e ingresar pasa por el home privado (oferta de Face ID) y vuelve al beneficio
  const alActivar = () => {
    const ben = [...stack].reverse().find((x) => x.r === 'beneficio')?.p ?? 'samsung';
    setSesion(true); setVolverBen(false);
    setStack([nueva('privado', 'faceid:' + ben)]); animar('fade');
  };
  const trasFaceId = (ben: string) => {
    const e = nueva('beneficio', ben);
    setCodigoEn(e.id);
    setStack((s) => [{ ...s[0], p: undefined }, e]);
    animar('push');
  };
  // Seguros: al ingresar vuelve al flujo (auto sigue en «Datos»; mascota y dental parten con sesión)
  const alSeguro = (id: SegId) => {
    setSesion(true); setVolverSeg(null);
    setStack((s) => {
      const f = s.map((x) => x.r).lastIndexOf('segFlujo');
      const d = s.map((x) => x.r).lastIndexOf('seguro');
      const base = f >= 0 ? s.slice(0, f) : d >= 0 ? s.slice(0, d + 1) : [nueva('privado')];
      return [...base, nueva('segFlujo', id === 'auto' ? 'auto:datos' : id)];
    });
    animar('pop');
  };
  const segctx: SegCtx = { privado: enPrivado, perfil, polizas,
    // Mis seguros queda sobre el home privado: «volver» lleva al inicio, no al flujo ya terminado
    irMisSeguros: () => { setStack((s) => (s[s.length - 1].r === 'misSeguros' ? s : [nueva('privado'), nueva('misSeguros')])); animar('fade'); },
    volver: () => (stack.length > 1 ? back() : alInicio()),
    pedirLogin: (id) => { setVolverSeg(id); setVolverBen(false); nav.push('rut'); },
    alContratar: (pol) => { setPolizas((l) => [...l.filter((x) => x.id !== pol.id), pol]); setStack((s) => [...s.slice(0, -1), nueva('segListo', pol.id)]); animar('fade'); },
  };
  // Mi perfil: la biometría (solo rostro) confirma el cambio; al terminar vuelve a la pantalla que la pidió y aplica el cambio
  const pctx: PerfilCtx = { datos: perfil, setDatos: setPerfil, aviso: avisoPerfil, setAviso: setAvisoPerfil,
    pedirBio: (onOk) => { alBio.current = onOk; nav.push('perfilBio'); } };
  const sctx: SolCtx = { sols, setSols, aviso: avisoSol, setAviso: setAvisoSol,
    // Al enviar: vuelve a «Mis solicitudes» (se quitan los pasos del formulario) y muestra la confirmación encima
    alEnviar: (id) => { setStack((s) => { const i = s.map((x) => x.r).lastIndexOf('solicitudes'); return [...(i >= 0 ? s.slice(0, i + 1) : s), nueva('solEnviada', id)]; }); animar('push'); },
    verSolicitud: (id) => { setStack((s) => [...s.slice(0, -1), nueva('solDetalle', id)]); animar('fade'); },
  };
  const nctx: NotiCtx = { notis, setNotis, permiso: permisoNoti, setPermiso: setPermisoNoti,
    abrir: (x) => nav.push(x.cat === 'Beneficios' ? 'beneficio' : 'notifDetalle', x.cat === 'Beneficios' ? 'salcobrand' : x.id) };
  const finBioPerfil = () => {
    const cb = alBio.current; alBio.current = null;
    back();
    cb?.();
  };
  const pantalla = (e: Entrada, activo = true) => {
    switch (e.r) {
      case 'home': return <Home nav={nav} />;
      case 'rut': return <LoginRut nav={nav} setRut={setRut} conectar={volverBen} />;
      case 'conectando': return <Conectando nav={nav} rut={rut} />;
      case 'activar': return <Recuperar nav={nav} activar />;
      case 'clave': return <LoginClave nav={nav} rut={rut} onIngresar={() => (volverSeg ? alSeguro(volverSeg) : !volverBen ? nav.replace('bienvenida') : stack.some((x) => x.r === 'activar') ? alActivar() : alBeneficio())} />;
      case 'recuperar': return <Recuperar nav={nav} />;
      case 'noAfiliado': return <NoAfiliado nav={nav} rut={rut} />;
      case 'biometria': return <Biometria nav={nav} />;
      case 'identidadOk': return <IdentidadOk nav={nav} />;
      case 'crearClave': return <CrearClave nav={nav} />;
      case 'claveCreada': return <ClaveCreada nav={nav} />;
      case 'bienvenida': return <Bienvenida nav={nav} />;
      case 'privado': return <HomePrivado nav={nav} perfil={perfil} polizas={polizas} nSolicitudes={enCurso(sols).length} nNotis={campanaVista ? 0 : notis.filter((x) => !x.leida).length} onNotis={() => { setCampanaVista(true); nav.push('notificaciones'); }} onCerrarSesion={cerrarSesion} alFaceId={e.p?.startsWith('faceid:') ? () => trasFaceId(e.p!.slice(7)) : undefined} />;
      case 'sucursales': return <Sucursales nav={nav} />;
      case 'beneficios': return <Beneficios nav={nav} ctx={ctx} />;
      case 'beneficio': return <DetalleBeneficio key={e.id} nav={nav} id={e.p ?? 'salcobrand'} sesion={conSesion} ctx={ctx} codigoAlEntrar={e.id === codigoEn} onObtener={() => { setVolverBen(true); nav.push('rut'); }} />;
      case 'loginRapido': return <LoginRapido nav={nav} onOk={alBeneficio} />;
      case 'perfil': return <MiPerfil nav={nav} ctx={pctx} activo={activo} />;
      case 'perfilBio': return <Biometria nav={nav} soloRostro onFin={finBioPerfil} />;
      case 'medioPago': return <MedioPago nav={nav} ctx={pctx} activo={activo} abrirAgregar={e.p === 'agregar'} />;
      case 'solicitudes': return <MisSolicitudes nav={nav} ctx={sctx} activo={activo} />;
      case 'solNueva': return <NuevaSolicitud nav={nav} />;
      case 'solTema': return <TemaSolicitud nav={nav} id={e.p ?? 'creditos'} />;
      case 'solForm': return <FormSolicitud key={e.id} nav={nav} ctx={sctx} p={e.p ?? 'creditos|Pagué y no se refleja'} activo={activo} />;
      case 'solEnviada': return <SolicitudEnviada nav={nav} ctx={sctx} id={e.p ?? ''} activo={activo} />;
      case 'solDetalle': return <DetalleSolicitud key={e.id} nav={nav} ctx={sctx} id={e.p ?? ''} activo={activo} />;
      case 'seguros': return <Seguros nav={nav} ctx={segctx} />;
      case 'seguro': return <DetalleSeguro key={e.id} nav={nav} ctx={segctx} id={(e.p ?? 'auto') as SegId} />;
      case 'segFlujo': return <FlujoSeguro key={e.id} nav={nav} ctx={segctx} p={e.p ?? 'auto'} activo={activo} />;
      case 'misSeguros': return <MisSeguros nav={nav} ctx={segctx} />;
      case 'segListo': return <SeguroContratado ctx={segctx} id={(e.p ?? 'auto') as SegId} />;
      case 'ayuda': return <CentroAyuda onVolver={alInicio} />;
      case 'certificados': return <Certificados onVolver={nav.back} />;
      case 'notificaciones': return <Notificaciones nav={nav} ctx={nctx} />;
      case 'notifDetalle': return <DetalleNotificacion nav={nav} />;
      default: return <Pendiente nombre={e.r} nav={nav} />;
    }
  };
  const n = stack.length;
  const clase = (i: number) => {
    if (i === n - 1) return anim === 'push' ? 'pg pg--entra' : anim === 'pop' ? 'pg pg--vuelve' : anim === 'fade' ? 'pg pg--fade' : 'pg';
    if (i === n - 2 && anim === 'push') return 'pg pg--atras';
    return 'pg pg--oculta';
  };
  // Barra inferior global: pestaña según la pantalla de arriba (el detalle de un beneficio va sin barra)
  const top = stack[n - 1].r;
  // Beneficios y Seguros van sin barra (tienen su propio «volver»)
  const TAB: Partial<Record<Route, Tab>> = { home: 'inicio', privado: 'inicio', sucursales: 'sucursales', ayuda: 'ayuda' };
  const tabActiva = TAB[top];
  const irTab = (t: Tab) => {
    if (t === tabActiva && n === 1) return;
    if (t === 'inicio') nav.tab(enPrivado ? 'privado' : 'home');
    if (t === 'beneficios') nav.tab('beneficios');
    if (t === 'sucursales') nav.tab('sucursales');
    if (t === 'ayuda') nav.tab('ayuda');
  };
  return (
    // .app no se desplaza nunca (cada pantalla y cada hoja tienen su propio scroll); el foco de un campo o el teclado podían moverla
    <div className="app" onScroll={(e) => { if (e.currentTarget.scrollTop) e.currentTarget.scrollTop = 0; }}>
      {stack.map((e, i) => (
        <div key={e.id} className={clase(i)} aria-hidden={i !== n - 1}>{pantalla(e, i === n - 1)}</div>
      ))}
      {saliendo && anim === 'pop' && <div key={saliendo.id} className="pg pg--sale" aria-hidden>{pantalla(saliendo, false)}</div>}
      <NavBar active={tabActiva ?? 'inicio'} visible={!!tabActiva && barra} onTab={irTab} />
    </div>
  );
}

function Pendiente({ nombre, nav }: { nombre: string; nav: Nav }) {
  return (
    <div className="screen" style={{ display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
      <div>
        <p className="t-seccion">Pantalla «{nombre}» en construcción</p>
        <button className="btn-ingresar" style={{ marginTop: 16, width: 160 }} onClick={nav.back}>Volver</button>
      </div>
    </div>
  );
}
