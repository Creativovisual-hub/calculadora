import { useState } from 'react';
import type { Nav } from '../App';
import { HeaderApp, PantallaBlanca, PictoBiometria } from '../ui/Comun';

const C = '/a/comun/';
const L = '/a/login/';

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
  const [foco, setFoco] = useState(false);
  return (
    <div className="campo">
      <label className="campo__label is-regular" htmlFor={id}>{label} <b className="req">*</b></label>
      <div className={'caja caja--clave' + (foco ? ' is-foco' : '') + (error ? ' is-error2' : '')}>
        <input id={id} type={ver ? 'text' : 'password'} value={value} placeholder="Ingresa tu clave" autoComplete="new-password" autoFocus={autoFocus}
          onChange={(e) => onChange(e.target.value)} onFocus={() => setFoco(true)} onBlur={() => { setFoco(false); onBlur?.(); }} aria-invalid={!!error} />
        <button type="button" className="caja__ojo" aria-label={ver ? 'Ocultar clave' : 'Mostrar clave'} onMouseDown={(e) => e.preventDefault()} onClick={() => setVer(!ver)}>
          {ver ? <i className="fa-regular fa-eye" /> : <img src={`${L}ojo.svg`} alt="" />}
        </button>
      </div>
      {error && <p className="msg msg--err"><img src={`${C}error.svg`} alt="" />{error}</p>}
      {!error && ok && <p className="msg msg--ok"><i className="fa-solid fa-circle-check" />{ok}</p>}
    </div>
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
    { t: 'Mínimo 8 caracteres', ok: c1.length >= 8 },
    { t: 'Mayúsculas y minúsculas', ok: /[a-z]/.test(c1) && /[A-Z]/.test(c1) },
    { t: 'Al menos 1 número', ok: /\d/.test(c1) },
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
          setTimeout(() => nav.replace('clave'), 1300);
        }}>{cargando ? <span className="spinner" aria-label="Guardando" /> : 'Continuar'}</button>
      </div>
    </div>
  );
}
