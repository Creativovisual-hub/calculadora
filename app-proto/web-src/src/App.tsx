import { useCallback, useEffect, useMemo, useState } from 'react';
import { Home } from './screens/Home';
import { LoginRut, LoginClave } from './screens/Login';
import { Recuperar, NoAfiliado } from './screens/Recuperar';
import { Biometria } from './screens/Biometria';
import { IdentidadOk, CrearClave } from './screens/CrearClave';
import { Bienvenida } from './screens/Bienvenida';
import { HomePrivado } from './screens/HomePrivado';
import { Sucursales } from './screens/Sucursales';

export type Route = 'home' | 'rut' | 'clave' | 'noAfiliado' | 'recuperar' | 'biometria' | 'identidadOk' | 'crearClave' | 'bienvenida' | 'privado' | 'sucursales';
export type Nav = { push: (r: Route) => void; back: () => void; home: () => void; replace: (r: Route) => void; reset: (r: Route) => void };

export default function App() {
  const [stack, setStack] = useState<Route[]>(['home']);
  const [dir, setDir] = useState<1 | -1>(1);
  const [rut, setRut] = useState('');
  const back = useCallback(() => { setDir(-1); setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)); }, []);
  const nav = useMemo<Nav>(() => ({
    push: (r) => { setDir(1); setStack((s) => [...s, r]); history.pushState(null, ''); },
    replace: (r) => { setDir(1); setStack((s) => [...s.slice(0, -1), r]); },
    back,
    home: () => { setDir(-1); setStack(['home']); },
    reset: (r) => { setDir(1); setStack([r]); },
  }), [back]);
  // Botón/gesto "atrás" del teléfono
  useEffect(() => { const f = () => back(); addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, [back]);

  const r = stack[stack.length - 1];
  return (
    <div className="app">
      <div key={stack.length + r} className={'page ' + (dir === 1 ? 'in-r' : 'in-l')}>
        {r === 'home' && <Home nav={nav} />}
        {r === 'rut' && <LoginRut nav={nav} setRut={setRut} />}
        {r === 'clave' && <LoginClave nav={nav} rut={rut} onIngresar={() => nav.replace('bienvenida')} />}
        {r === 'recuperar' && <Recuperar nav={nav} />}
        {r === 'noAfiliado' && <NoAfiliado nav={nav} rut={rut} />}
        {r === 'biometria' && <Biometria nav={nav} />}
        {r === 'identidadOk' && <IdentidadOk nav={nav} />}
        {r === 'crearClave' && <CrearClave nav={nav} />}
        {r === 'bienvenida' && <Bienvenida nav={nav} />}
        {r === 'privado' && <HomePrivado nav={nav} tourInicial />}
        {r === 'sucursales' && <Sucursales nav={nav} />}
        {!['home', 'rut', 'clave', 'recuperar', 'noAfiliado', 'biometria', 'identidadOk', 'crearClave', 'bienvenida', 'privado', 'sucursales'].includes(r) && <Pendiente nombre={r} nav={nav} />}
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
