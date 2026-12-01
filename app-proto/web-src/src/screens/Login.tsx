import { useEffect, useRef, useState } from 'react';
import type { Nav } from '../App';
import { formatRut, rutValido, rutCompleto } from '../lib/rut';
import { desbloquearAudio, SONIDO_BIENVENIDA } from '../ui/sonido';

const A = '/a/login/';

export function Atajos({ nav }: { nav: Nav }) {
  return (
    <div className="atajos">
      <button className="atajo" onClick={() => nav.push('sucursales')}>
        <i className="fa-solid fa-location-dot" /><span>Sucursales</span>
      </button>
      <button className="atajo">
        <i className="fa-solid fa-circle-info" /><span>Ayuda</span>
      </button>
    </div>
  );
}

export function Foto({ onBack }: { onBack?: () => void }) {
  // La foto llega hasta detrás del borde superior de la hoja blanca: sin franja de color entre ambas
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const foto = ref.current; const hoja = foto?.parentElement?.querySelector<HTMLElement>('.hoja');
    if (!foto || !hoja) return;
    const ajustar = () => foto.style.setProperty('--foto-alto', `${hoja.offsetTop + 40}px`);
    ajustar();
    const ro = new ResizeObserver(ajustar); ro.observe(hoja); ro.observe(foto.parentElement!);
    return () => ro.disconnect();
  }, []);
  return (
    <>
      <div className="login__foto" ref={ref}><img src={`${A}foto.jpg`} alt="" /></div>
      {onBack && <button className="login__back" aria-label="Volver" onClick={onBack}><i className="fa-solid fa-arrow-left" /></button>}
      <img className="login__logo" src={`${A}logo.svg`} alt="Caja Los Andes" />
    </>
  );
}

function BotonPrimario({ label, disabled, loading, onClick }: { label: string; disabled?: boolean; loading?: boolean; onClick?: () => void }) {
  return (
    <button className={'btn-primario' + (disabled ? ' is-off' : '')} disabled={disabled || loading} onClick={onClick} aria-busy={loading}>
      {loading ? <span className="spinner" aria-label="Cargando" /> : label}
    </button>
  );
}

/* ---------- 1.x · Conecta con tu sistema de bienestar ---------- */
export function LoginRut({ nav, setRut: guardar }: { nav: Nav; setRut: (r: string) => void }) {
  const [rut, setRut] = useState('');
  const [foco, setFoco] = useState(false);
  const [tocado, setTocado] = useState(false);
  const [validando, setValidando] = useState(false);
  const ok = rutValido(rut);
  const error = tocado && !foco && rut.length > 0 && !ok
    ? (rutCompleto(rut) ? 'El RUT no es válido. Revisa el dígito verificador.' : 'Por favor, introduce un RUT válido.')
    : '';
  const ingresar = () => {
    if (!ok) { setTocado(true); return; }
    setValidando(true);
    (document.activeElement as HTMLElement | null)?.blur();
    setTimeout(() => { guardar(rut); setValidando(false); nav.push(rut.replace(/\D/g, '').startsWith('22222222') ? 'noAfiliado' : 'clave'); }, 1600);
  };
  return (
    <div className="screen login">
      <Foto onBack={nav.back} />
      <div className="login__spacer" />
      <section className="hoja">
        <h1 className="hoja__h1">Conecta con tu<br />sistema de bienestar</h1>
        <p className="hoja__sub">Accede al ecosistema de Caja los Andes</p>
        <form className="hoja__form" onSubmit={(e) => { e.preventDefault(); ingresar(); }}>
          <div className="campo">
            <label className="campo__label" htmlFor="rut">Tu RUT</label>
            <div className={'caja' + (foco ? ' is-foco' : '') + (error ? ' is-error' : '') + (validando ? ' is-off' : '')}>
              <input
                id="rut" value={rut} inputMode="text" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={12}
                placeholder="Ej: 12.345.678-9" disabled={validando}
                onChange={(e) => setRut(formatRut(e.target.value))}
                onFocus={() => setFoco(true)} onBlur={() => { setFoco(false); setTocado(true); }}
                aria-invalid={!!error} aria-describedby="rut-msg"
              />
              {rut && !validando && <button type="button" className="caja__x" aria-label="Borrar RUT" onClick={() => setRut('')}><i className="fa-regular fa-circle-xmark" /></button>}
            </div>
            <p id="rut-msg" className={'campo__msg' + (error ? ' is-error' : '')} aria-live="polite">
              {error ? <><i className="fa-solid fa-circle-exclamation" /> {error}</> : validando ? 'Validando tu RUT de forma segura…' : ''}
            </p>
          </div>
          <BotonPrimario label="Ingresar" disabled={!ok} loading={validando} />
        </form>
        <Atajos nav={nav} />
        <p className="demo">Prueba: <b onClick={() => { setRut('12.345.678-5'); setTocado(true); }}>12.345.678-5</b> · no afiliado: <b onClick={() => { setRut('22.222.222-2'); setTocado(true); }}>22.222.222-2</b></p>
      </section>
    </div>
  );
}

/* ---------- 2.x · ¡Hola, María! Ingresa tu clave ---------- */
export function LoginClave({ nav, rut, onIngresar }: { nav: Nav; rut: string; onIngresar: () => void }) {
  const [clave, setClave] = useState('');
  const [ver, setVer] = useState(false);
  const [foco, setFoco] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  const ingresar = () => {
    if (!clave) return;
    desbloquearAudio([SONIDO_BIENVENIDA]); // el sonido de la bienvenida necesita este toque en iOS
    setCargando(true); setError('');
    setTimeout(() => {
      setCargando(false);
      if (clave.length < 4) { setError('La clave no coincide. Te quedan 2 intentos.'); return; }
      onIngresar();
    }, 1200);
  };
  return (
    <div className="screen login">
      <Foto onBack={nav.back} />
      <div className="login__spacer login__spacer--clave" />
      <section className="hoja hoja--clave">
        <h1 className="hoja__h1">¡Hola, María!</h1>
        <p className="hoja__sub">Solo ingresa tu clave para continuar.</p>
        <div className="chip-rut">
          <img src={`${A}user.svg`} alt="" />
          <b>{rut || '12.345.678-5'}</b>
          <button onClick={nav.back}>Cambiar</button>
        </div>
        <form className="hoja__form" onSubmit={(e) => { e.preventDefault(); ingresar(); }}>
          <div className="campo">
            <label className="campo__label is-regular" htmlFor="clave">Clave</label>
            <div className={'caja caja--clave' + (foco ? ' is-foco' : '') + (error ? ' is-error' : '')}>
              <input
                id="clave" ref={ref} type={ver ? 'text' : 'password'} value={clave} placeholder="Ingresa tu clave"
                autoComplete="current-password" disabled={cargando}
                onChange={(e) => { setClave(e.target.value); setError(''); }}
                onFocus={() => setFoco(true)} onBlur={() => setFoco(false)}
                aria-invalid={!!error} aria-describedby="clave-msg"
              />
              <button type="button" className="caja__ojo" aria-label={ver ? 'Ocultar clave' : 'Mostrar clave'} onClick={() => { setVer(!ver); ref.current?.focus(); }}>
                {ver ? <i className="fa-regular fa-eye" /> : <img src={`${A}ojo.svg`} alt="" />}
              </button>
            </div>
            {error && <p id="clave-msg" className="campo__msg is-error" aria-live="polite"><i className="fa-solid fa-circle-exclamation" /> {error}</p>}
          </div>
          <button type="button" className="link-olvide" onClick={() => nav.push('recuperar')}>Olvidé mi clave</button>
          <BotonPrimario label="Ingresar" disabled={!clave} loading={cargando} />
        </form>
        <Atajos nav={nav} />
      </section>
    </div>
  );
}

/* ---------- Login 4 · Ingreso rápido con foto (Face ID) ---------- */
export function LoginRapido({ nav, onOk }: { nav: Nav; onOk: () => void }) {
  const [fase, setFase] = useState<'' | 'scan' | 'ok'>('');
  const ingresar = () => {
    setFase('scan');
    setTimeout(() => setFase('ok'), 1500);
    setTimeout(onOk, 2300);
  };
  return (
    <div className="screen login">
      <Foto onBack={fase ? undefined : nav.back} />
      <div className="login__spacer login__spacer--rapido" />
      <section className="hoja hoja--rapido">
        <h1 className="hoja__h1 rap__h1">Hola, María</h1>
        <p className="hoja__sub">Ingresa de forma rápida y segura</p>
        <BotonPrimario label="Ingresar" onClick={ingresar} />
        <p className="rap__otra">¿No eres María? <button onClick={() => nav.push('rut')}>Cambiar cuenta</button></p>
        <Atajos nav={nav} />
      </section>
      {fase && (
        <div className={'faceid' + (fase === 'ok' ? ' is-ok' : '')} role="status" aria-live="polite">
          <div className="faceid__caja">
            {fase === 'scan' ? (
              <svg className="faceid__ico" viewBox="0 0 64 64" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M4 18V10a6 6 0 0 1 6-6h8M46 4h8a6 6 0 0 1 6 6v8M60 46v8a6 6 0 0 1-6 6h-8M18 60h-8a6 6 0 0 1-6-6v-8" />
                <path d="M22 24v5M42 24v5M32 25v11h-3M23 44c5 4 13 4 18 0" />
              </svg>
            ) : (
              <svg className="faceid__ico faceid__check" viewBox="0 0 64 64" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 34l12 14L54 10" />
              </svg>
            )}
            <span>Face ID</span>
          </div>
        </div>
      )}
    </div>
  );
}
