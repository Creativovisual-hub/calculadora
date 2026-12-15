import { useEffect, useState } from 'react';
import type { Nav } from '../App';
import { HeaderApp, PantallaBlanca, PictoBiometria } from '../ui/Comun';
import { Input } from '../ui/Input';

const C = '/a/comun/';

/* 3.3 · Identidad verificada */
export function IdentidadOk({ nav }: { nav: Nav }) {
  return (
    <PantallaBlanca onBack={nav.back} acciones={<button className="btn-primario" onClick={() => nav.replace('crearClave')}>Crear mi clave</button>}>
      <div style={{ height: 94 }} />
      <PictoBiometria />
      <h1 className="t-h1">¡Estás a un paso de tus beneficios, María!</h1>
      <p className="t-body">Ahora crea tu clave para que puedas entrar de forma segura.</p>
    </PantallaBlanca>
  );
}

function CampoClave({ id, label, value, onChange, ver, setVer, error, ok, onBlur, autoFocus }: {
  id: string; label: string; value: string; onChange: (v: string) => void; ver: boolean; setVer: (v: boolean) => void;
  error?: string; ok?: string; onBlur?: () => void; autoFocus?: boolean;
}) {
  return (
    <Input id={id} label={label} icono="fa-solid fa-lock" tipo={ver ? 'text' : 'password'} value={value} placeholder="Ingresa tu clave"
      autoComplete="new-password" autoFocus={autoFocus} onChange={onChange} onBlur={onBlur}
      estado={error ? 'Error' : ok ? 'Success' : 'Default'} ayuda={error || ok || undefined} ayudaViva
      derecha={<button type="button" className="inp__ojo" aria-label={ver ? 'Ocultar clave' : 'Mostrar clave'} onMouseDown={(e) => e.preventDefault()} onClick={() => setVer(!ver)}>
        <i className={`fa-regular ${ver ? 'fa-eye-slash' : 'fa-eye'}`} /></button>} />
  );
}

/* 4.x · Crea tu clave */
export function CrearClave({ nav }: { nav: Nav }) {
  const [c1, setC1] = useState('');
  const [c2, setC2] = useState('');
  const [ver1, setVer1] = useState(false);
  const [ver2, setVer2] = useState(false);
  const [salio1, setSalio1] = useState(false);
  const [cargando, setCargando] = useState(false);
  const reglas = [
    { t: 'Al menos 1 letra mayúscula (A-Z)', ok: /[A-ZÑ]/.test(c1) },
    { t: 'Al menos 1 letra minúscula (a-z)', ok: /[a-zñ]/.test(c1) },
    { t: 'Al menos 1 número (0-9)', ok: /\d/.test(c1) },
    { t: 'Al menos 1 carácter especial (ej. #, $, %)', ok: /[^A-Za-zÑñ0-9\s]/.test(c1) },
  ];
  const segura = reglas.every((r) => r.ok);
  const coinciden = !!c2 && c1 === c2;
  const errC2 = c2.length > 0 && c2.length >= c1.length && !coinciden ? 'Las claves no coinciden' : '';
  const errC1 = salio1 && c1 && !segura ? 'Falta al menos una regla' : '';
  const listo = segura && coinciden;
  return (
    <div className="screen blanca">
      <HeaderApp onBack={nav.back} />
      <form className="blanca__contenido crear" onSubmit={(e) => { e.preventDefault(); }}>
        <h1 className="t-h1 t-left">Crea tu clave</h1>
        <p className="t-body t-left">Será la clave con la que ingresarás a tu cuenta.</p>
        <CampoClave id="c1" label="Clave" value={c1} onChange={setC1} ver={ver1} setVer={setVer1} onBlur={() => setSalio1(true)} error={errC1} ok={segura ? 'Clave segura.' : ''} />
        <div className="reglas">
          <p>Tu clave debe tener:</p>
          {reglas.map((r) => (
            <div key={r.t} className={'regla' + (r.ok ? ' is-ok' : salio1 && c1 ? ' is-mal' : '')}>
              <span className="regla__ind">
                {r.ok ? <img src={`${C}regla-ok.svg`} alt="" /> : salio1 && c1 ? <i className="fa-solid fa-xmark" /> : <i className="regla__punto" />}
              </span>
              <span>{r.t}</span>
            </div>
          ))}
        </div>
        <CampoClave id="c2" label="Confirmar clave" value={c2} onChange={setC2} ver={ver2} setVer={setVer2} error={errC2} ok={coinciden ? 'Las claves coinciden.' : ''} />
      </form>
      <div className="blanca__acciones">
        <button className={'btn-primario' + (listo ? '' : ' is-off')} disabled={!listo || cargando} onClick={() => {
          setCargando(true);
          setTimeout(() => nav.replace('claveCreada'), 1300);
        }}>{cargando ? <span className="spinner" aria-label="Guardando" /> : 'Continuar'}</button>
      </div>
    </div>
  );
}

/* 4.x · Clave creada con éxito: se muestra 3 s y sigue sola a «Ingresa tu clave» (sin botón) */
export function ClaveCreada({ nav }: { nav: Nav }) {
  useEffect(() => { const t = setTimeout(() => nav.replace('clave'), 3000); return () => clearTimeout(t); }, []);
  return (
    <div className="screen blanca">
      <HeaderApp />
      <div className="blanca__contenido">
        <div className="exito-clave" role="status">
          <span className="pf-exito__ico" aria-hidden>
            <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" pathLength={1} /><path d="M15 27l7 7 15-16" pathLength={1} /></svg>
          </span>
          <h1 className="t-h1">¡Creaste tu clave con éxito!</h1>
          <p className="t-body">Ya puedes ingresar a tu cuenta con tu nueva clave.</p>
        </div>
      </div>
    </div>
  );
}
