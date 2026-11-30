import { useCallback, useEffect, useMemo, useState } from 'react';
import { Home } from './screens/Home';
import { LoginRut, LoginClave } from './screens/Login';
import { Recuperar, NoAfiliado } from './screens/Recuperar';
import { Biometria } from './screens/Biometria';
import { IdentidadOk, CrearClave } from './screens/CrearClave';
import { Bienvenida } from './screens/Bienvenida';
import { HomePrivado } from './screens/HomePrivado';
import { Sucursales } from './screens/Sucursales';
import { Beneficios, DetalleBeneficio, type BenCtx } from './screens/Beneficios';
import { LoginRapido } from './screens/Login';

export type Route = 'home' | 'rut' | 'clave' | 'noAfiliado' | 'recuperar' | 'biometria' | 'identidadOk' | 'crearClave' | 'bienvenida' | 'privado' | 'sucursales' | 'beneficios' | 'beneficio' | 'loginRapido';
export type Nav = { push: (r: Route) => void; back: () => void; home: () => void; replace: (r: Route) => void; reset: (r: Route) => void };

export default function App() {
  const [stack, setStack] = useState<Route[]>(['home']);
  const [dir, setDir] = useState<1 | -1>(1);
  const [rut, setRut] = useState('');
  const [benId, setBenId] = useState('salcobrand');
  const [sesion, setSesion] = useState(false);
  const [historial, setHistorial] = useState<string[]>([]);
  const [volverBen, setVolverBen] = useState(false);
  const back = useCallback(() => { setDir(-1); setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)); }, []);
  const nav = useMemo<Nav>(() => ({
    push: (r) => { setDir(1); setStack((s) => [...s, r]); history.pushState(null, ''); },
    replace: (r) => { setDir(1); setStack((s) => [...s.slice(0, -1), r]); },
    back,
    home: () => { setDir(-1); setStack(['home']); },
    reset: (r) => { setDir(1); setStack([r]); },
  }), [back]);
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
  useEffect(() => {
    const azul: Route[] = ['home', 'beneficios', 'beneficio', 'sucursales', 'privado', 'rut', 'clave', 'loginRapido'];
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', azul.includes(stack[stack.length - 1]) ? '#191467' : '#ffffff');
  }, [stack]);
  // Botón/gesto "atrás" del teléfono
  useEffect(() => { const f = () => back(); addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, [back]);

  const r = stack[stack.length - 1];
  const ctx: BenCtx = { abrir: (id) => { setBenId(id); nav.push('beneficio'); }, historial, setHistorial };
  // Tras ingresar desde un beneficio, vuelve al detalle con el beneficio desbloqueado
  const alBeneficio = () => { setSesion(true); setVolverBen(false); setDir(-1); setStack((s) => s.slice(0, s.lastIndexOf('beneficio') + 1)); };
  return (
    <div className="app">
      <div key={stack.length + r} className={'page ' + (dir === 1 ? 'in-r' : 'in-l')}>
        {r === 'home' && <Home nav={nav} />}
        {r === 'rut' && <LoginRut nav={nav} setRut={setRut} />}
        {r === 'clave' && <LoginClave nav={nav} rut={rut} onIngresar={() => (volverBen ? alBeneficio() : nav.replace('bienvenida'))} />}
        {r === 'recuperar' && <Recuperar nav={nav} />}
        {r === 'noAfiliado' && <NoAfiliado nav={nav} rut={rut} />}
        {r === 'biometria' && <Biometria nav={nav} />}
        {r === 'identidadOk' && <IdentidadOk nav={nav} />}
        {r === 'crearClave' && <CrearClave nav={nav} />}
        {r === 'bienvenida' && <Bienvenida nav={nav} />}
        {r === 'privado' && <HomePrivado nav={nav} tourInicial />}
        {r === 'sucursales' && <Sucursales nav={nav} />}
        {r === 'beneficios' && <Beneficios nav={nav} ctx={ctx} />}
        {r === 'beneficio' && <DetalleBeneficio key={benId} nav={nav} id={benId} sesion={sesion} ctx={ctx} onObtener={() => { setVolverBen(true); nav.push('loginRapido'); }} />}
        {r === 'loginRapido' && <LoginRapido nav={nav} onOk={alBeneficio} />}
        {!['home', 'rut', 'clave', 'recuperar', 'noAfiliado', 'biometria', 'identidadOk', 'crearClave', 'bienvenida', 'privado', 'sucursales', 'beneficios', 'beneficio', 'loginRapido'].includes(r) && <Pendiente nombre={r} nav={nav} />}
      </div>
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
