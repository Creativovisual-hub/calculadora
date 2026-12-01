import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Home } from './screens/Home';
import { LoginRut, LoginClave } from './screens/Login';
import { Recuperar, NoAfiliado } from './screens/Recuperar';
import { Biometria } from './screens/Biometria';
import { IdentidadOk, CrearClave } from './screens/CrearClave';
import { Bienvenida } from './screens/Bienvenida';
import { MiPerfil, EditarPerfil, PERFIL_INICIAL, type DatosPerfil, type Aviso } from './screens/Perfil';
import { HomePrivado } from './screens/HomePrivado';
import { Sucursales } from './screens/Sucursales';
import { Beneficios, DetalleBeneficio, type BenCtx } from './screens/Beneficios';
import { LoginRapido } from './screens/Login';
import { NavBar, type Tab } from './ui/NavBar';

export type Route = 'home' | 'rut' | 'clave' | 'noAfiliado' | 'recuperar' | 'biometria' | 'identidadOk' | 'crearClave' | 'bienvenida' | 'privado' | 'sucursales' | 'beneficios' | 'beneficio' | 'loginRapido' | 'perfil' | 'editarPerfil' | 'perfilBio';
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
  const [barra, setBarra] = useState(true);
  const [perfil, setPerfil] = useState<DatosPerfil>(PERFIL_INICIAL);
  const [avisoPerfil, setAvisoPerfil] = useState<Aviso>(null);
  const [avisoEditar, setAvisoEditar] = useState<Aviso>(null);
  const [pendiente, setPendiente] = useState<DatosPerfil | null>(null);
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
  const AZUL: Route[] = ['home', 'beneficios', 'beneficio', 'sucursales', 'privado', 'rut', 'clave', 'loginRapido'];
  const arribaAzul = AZUL.includes(stack[stack.length - 1].r);
  const arribaGris = ['perfil', 'editarPerfil'].includes(stack[stack.length - 1].r);
  useEffect(() => {
    const color = arribaAzul ? '#191467' : arribaGris ? '#f4f4f8' : '#ffffff';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
    // La zona de la hora muestra el fondo de la página: mismo color que la parte de arriba de la pantalla
    document.documentElement.style.backgroundColor = color;
    document.body.style.backgroundColor = color;
  }, [arribaAzul, arribaGris]);
  // Botón/gesto "atrás" del teléfono
  useEffect(() => { const f = () => back(); addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, [back]);

  const ctx: BenCtx = { abrir: (id) => nav.push('beneficio', id), historial, setHistorial };
  // Tras ingresar desde un beneficio, vuelve al detalle con el beneficio desbloqueado
  const alBeneficio = () => {
    setSesion(true); setVolverBen(false);
    setStack((s) => { const i = s.map((x) => x.r).lastIndexOf('beneficio'); return i >= 0 ? s.slice(0, i + 1) : s; });
    animar('pop');
  };
  const pctx = { datos: perfil, setDatos: setPerfil, aviso: avisoPerfil, setAviso: setAvisoPerfil, avisoEditar, setAvisoEditar,
    confirmar: (d: DatosPerfil) => { setPendiente(d); setAvisoEditar(null); nav.push('perfilBio'); } };
  // Tras la biometría: guarda y vuelve a Mi Perfil con el aviso (o a Editar con el error, si falla)
  const finBioPerfil = () => {
    const volverA = (r: Route) => setStack((s) => { const i = s.map((x) => x.r).lastIndexOf(r); return i >= 0 ? s.slice(0, i + 1) : s; });
    if (pendiente && /error/i.test(pendiente.dir)) {
      setAvisoEditar({ tipo: 'error', t: 'Ups, no pudimos guardar tus cambios', d: 'Siguen aquí. Inténtalo de nuevo.' });
      volverA('editarPerfil');
    } else {
      if (pendiente) setPerfil(pendiente);
      setAvisoPerfil({ tipo: 'ok', t: '¡Listo! Guardamos tus cambios', d: 'Tus datos y tus cuentas quedaron al día.' });
      volverA('perfil');
    }
    setPendiente(null); animar('fade');
  };
  const pantalla = (e: Entrada) => {
    switch (e.r) {
      case 'home': return <Home nav={nav} />;
      case 'rut': return <LoginRut nav={nav} setRut={setRut} />;
      case 'clave': return <LoginClave nav={nav} rut={rut} onIngresar={() => (volverBen ? alBeneficio() : nav.replace('bienvenida'))} />;
      case 'recuperar': return <Recuperar nav={nav} />;
      case 'noAfiliado': return <NoAfiliado nav={nav} rut={rut} />;
      case 'biometria': return <Biometria nav={nav} />;
      case 'identidadOk': return <IdentidadOk nav={nav} />;
      case 'crearClave': return <CrearClave nav={nav} />;
      case 'bienvenida': return <Bienvenida nav={nav} />;
      case 'privado': return <HomePrivado nav={nav} tourInicial />;
      case 'sucursales': return <Sucursales nav={nav} />;
      case 'beneficios': return <Beneficios nav={nav} ctx={ctx} />;
      case 'beneficio': return <DetalleBeneficio nav={nav} id={e.p ?? 'salcobrand'} sesion={sesion} ctx={ctx} onObtener={() => { setVolverBen(true); nav.push('loginRapido'); }} />;
      case 'loginRapido': return <LoginRapido nav={nav} onOk={alBeneficio} />;
      case 'perfil': return <MiPerfil nav={nav} ctx={pctx} />;
      case 'perfilBio': return <Biometria nav={nav} soloRostro onFin={finBioPerfil} />;
      case 'editarPerfil': return <EditarPerfil nav={nav} ctx={pctx} abrirAgregar={e.p === 'agregar'} />;
      default: return <Pendiente nombre={e.r} nav={nav} />;
    }
  };
  const n = stack.length;
  const clase = (i: number) => {
    if (i === n - 1) return anim === 'push' ? 'pg pg--entra' : anim === 'pop' ? 'pg pg--vuelve' : anim === 'fade' ? 'pg pg--fade' : 'pg';
    if (i === n - 2 && anim === 'push') return 'pg pg--atras';
    return 'pg pg--oculta';
  };
  // Barra inferior global: pestaña según la pantalla de arriba
  const top = stack[n - 1].r;
  const TAB: Partial<Record<Route, Tab>> = { home: 'inicio', privado: 'inicio', beneficios: 'beneficios', beneficio: 'beneficios', sucursales: 'sucursales' };
  const tabActiva = TAB[top];
  const enPrivado = stack[0].r === 'privado';
  const irTab = (t: Tab) => {
    if (t === tabActiva && n === 1) return;
    if (t === 'inicio') nav.tab(enPrivado ? 'privado' : 'home');
    if (t === 'beneficios') nav.tab('beneficios');
    if (t === 'sucursales') nav.tab('sucursales');
  };
  return (
    <div className="app">
      {stack.map((e, i) => (
        <div key={e.id} className={clase(i)} aria-hidden={i !== n - 1}>{pantalla(e)}</div>
      ))}
      {saliendo && anim === 'pop' && <div key={saliendo.id} className="pg pg--sale" aria-hidden>{pantalla(saliendo)}</div>}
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
