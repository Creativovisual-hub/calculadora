import { useEffect, useRef, useState } from 'react';
import type { Nav } from '../App';
import { formatRut, rutValido, rutCompleto } from '../lib/rut';
import { desbloquearAudio, SONIDO_BIENVENIDA } from '../ui/sonido';
import { Input } from '../ui/Input';
import { HeaderApp } from '../ui/Comun';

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
export function LoginRut({ nav, setRut: guardar, conectar }: { nav: Nav; setRut: (r: string) => void; conectar?: boolean }) {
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
    setTimeout(() => { guardar(rut); setValidando(false); nav.push(conectar ? 'conectando' : rut.replace(/\D/g, '').startsWith('22222222') ? 'noAfiliado' : 'clave'); }, conectar ? 400 : 1600);
  };
  return (
    <div className="screen login">
      <Foto onBack={nav.back} />
      <div className="login__spacer" />
      <section className="hoja">
        <h1 className="hoja__h1">Conecta con tu<br />sistema de bienestar</h1>
        <p className="hoja__sub">Accede al ecosistema de Caja los Andes</p>
        <form className="hoja__form" onSubmit={(e) => { e.preventDefault(); ingresar(); }}>
          <Input id="rut" label="Tu RUT" icono="user" value={rut} modo="text" autoCapitalize="characters" max={12} placeholder="Ej: 12.345.678-9"
            onChange={(v) => setRut(formatRut(v))} onFocus={() => setFoco(true)} onBlur={() => { setFoco(false); setTocado(true); }}
            estado={validando ? 'Disable' : error ? 'Error' : 'Default'} ayudaViva
            ayuda={error || (validando ? 'Validando tu RUT de forma segura…' : undefined)} />
          <BotonPrimario label="Ingresar" disabled={!ok} loading={validando} />
        </form>
        <Atajos nav={nav} />
        <p className="demo">Prueba: <b onClick={() => { setRut('12.345.678-5'); setTocado(true); }}>12.345.678-5</b> · no afiliado: <b onClick={() => { setRut('22.222.222-2'); setTocado(true); }}>22.222.222-2</b>{conectar && <> · sin clave: <b onClick={() => { setRut('33.333.333-3'); setTocado(true); }}>33.333.333-3</b></>}</p>
      </section>
    </div>
  );
}

/* ---------- 2.x · ¡Hola, María! Ingresa tu clave ---------- */
export function LoginClave({ nav, rut, onIngresar }: { nav: Nav; rut: string; onIngresar: () => void }) {
  const [clave, setClave] = useState('');
  const [ver, setVer] = useState(false);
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
          <Input id="clave" inputRef={ref} label="Clave" icono="fa-solid fa-lock" tipo={ver ? 'text' : 'password'} value={clave} placeholder="Ingresa tu clave"
            autoComplete="current-password" onChange={(v) => { setClave(v); setError(''); }}
            estado={cargando ? 'Disable' : error ? 'Error' : 'Default'} ayuda={error || undefined} ayudaViva
            derecha={<button type="button" className="inp__ojo" aria-label={ver ? 'Ocultar clave' : 'Mostrar clave'} onMouseDown={(e) => e.preventDefault()} onClick={() => { setVer(!ver); ref.current?.focus(); }}>
              <i className={`fa-regular ${ver ? 'fa-eye-slash' : 'fa-eye'}`} /></button>} />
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

/* ---------- V4 · Buscándote en tu Caja («Conectando con tu bienestar…») ----------
   Flujo de la vitrina: según el RUT sigue a «Ingresa tu clave», «activa tu clave» (afiliado sin clave) o «No afiliado». */
export function Conectando({ nav, rut }: { nav: Nav; rut: string }) {
  useEffect(() => {
    const n = rut.replace(/\D/g, '');
    const t = setTimeout(() => nav.replace(n.startsWith('22222222') ? 'noAfiliado' : n.startsWith('33333333') ? 'activar' : 'clave'), 1800);
    return () => clearTimeout(t);
  }, [nav, rut]);
  return (
    <div className="screen blanca conectando" role="status" aria-live="polite">
      <HeaderApp />
      <div className="conectando__c">
        <span className="conectando__iso"><svg viewBox="0 0 250 170" aria-hidden><path d="M250 168.947L165.193 12.4064C156.228 -4.13546 132.491 -4.13546 123.526 12.4064L84.4778 84.4777C131.13 84.4777 168.947 122.304 168.947 168.955H249.991L250 168.947Z" fill="#094AFF" /><path d="M84.4777 84.4688C37.826 84.4688 0 122.286 0 168.947H38.7103L84.4777 84.4688Z" fill="#08C2FA" /></svg></span>
        <h1 className="conectando__t">Conectando con tu<br />bienestar...</h1>
        <p className="conectando__d">Solo será un segundo.</p>
      </div>
    </div>
  );
}
