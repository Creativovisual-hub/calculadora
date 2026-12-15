import { useEffect, useRef, useState } from 'react';
import type { Nav } from '../App';
import { useCarga, SkPrivado } from '../ui/Skeleton';
import { EnApp } from '../ui/Comun';
import { Avatar, type DatosPerfil } from './Perfil';

const A = '/a/priv/';

/* Home privado: por ahora solo el encabezado (saludo, avatar y menú). El contenido se muestra como skeleton con «Próximamente». */
export function HomePrivado({ nav, perfil, onCerrarSesion, alFaceId }: { nav: Nav; perfil: DatosPerfil; onCerrarSesion: () => void; alFaceId?: () => void }) {
  const cargando = useCarga(700);
  // Tras crear la clave desde la vitrina: ofrece Face ID y luego vuelve al beneficio
  const [faceId, setFaceId] = useState<'oferta' | 'permiso' | null>(alFaceId ? 'oferta' : null);
  const [menu, setMenu] = useState(false);
  const btnMenu = useRef<HTMLButtonElement>(null);
  const nombre = perfil.nombre.split(' ')[0];
  return (
    <div className="screen priv">
      <header className="priv__hdr">
        <div className="priv__top">
          <img className="priv__logo" src={`${A}logo.svg`} alt="Caja Los Andes" />
          <div className="priv__acc">
            <button className="priv__noti" aria-label="Notificaciones, 3 nuevas">
              <img src={`${A}campana.svg`} alt="" /><b>3</b>
            </button>
            <button ref={btnMenu} className="btn-menu" aria-label="Abrir menú" aria-haspopup="dialog" aria-expanded={menu} onClick={() => setMenu(true)}>
              <i className="fa-solid fa-bars" />
            </button>
          </div>
        </div>
        <div className="priv__perfil">
          <p className="priv__hola">¡Hola, {nombre}!</p>
          <button className="priv__avatar" aria-label="Mi perfil" onClick={() => nav.push('perfil')}>
            <Avatar datos={perfil} size={52} />
          </button>
        </div>
      </header>

      {cargando ? <SkPrivado /> : (
        <main className="priv__pronto">
          <div className="priv__aviso" role="status">
            <span className="priv__aviso-ico" aria-hidden><i className="fa-regular fa-clock" /></span>
            <div>
              <p className="priv__aviso-t">Próximamente</p>
              <p className="priv__aviso-d">Estamos preparando tu inicio. Mientras, revisa Mi perfil o tus beneficios.</p>
            </div>
          </div>
          <div aria-hidden className="priv__fantasma"><SkPrivado /></div>
        </main>
      )}

      {faceId && !cargando && (<EnApp>
        <div className="hf hf--velo" role="dialog" aria-modal="true" aria-label="Entra más rápido con Face ID">
          <div className="hf__hoja hfid">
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
        onPerfil={() => { setMenu(false); nav.push('perfil'); }} onCerrarSesion={() => { setMenu(false); onCerrarSesion(); }} />}
    </div>
  );
}

/* Menú lateral del sitio privado. Por ahora solo «Mi perfil» y «Cerrar sesión» funcionan; el resto avisa que viene pronto. */
const OPCIONES = [
  { t: 'Solicitudes', i: 'fa-solid fa-file-pen' },
  { t: 'Certificados', i: 'fa-regular fa-file-lines' },
  { t: 'Cargas familiares', i: 'fa-solid fa-user-group' },
];
const AJUSTES = [
  { t: 'Configuración', i: 'fa-solid fa-sliders' },
  { t: 'Centro de ayuda', i: 'fa-regular fa-circle-question' },
];
function Drawer({ perfil, onCerrar, onPerfil, onCerrarSesion }: { perfil: DatosPerfil; onCerrar: () => void; onPerfil: () => void; onCerrarSesion: () => void }) {
  const [saliendo, setSaliendo] = useState(false);
  const [pronto, setPronto] = useState('');
  const x = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const tPronto = useRef(0);
  const cerrar = (luego = onCerrar) => { setSaliendo(true); setTimeout(luego, 220); };
  useEffect(() => {
    x.current?.focus();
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
    return () => { removeEventListener('keydown', f); clearTimeout(tPronto.current); };
  }, []);
  const avisar = (t: string) => { setPronto(t); clearTimeout(tPronto.current); tPronto.current = window.setTimeout(() => setPronto(''), 2200); };
  const fila = (o: { t: string; i: string }) => (
    <li key={o.t}>
      <button className="dw__op" onClick={() => avisar(o.t)}>
        <i className={o.i + ' dw__ico'} aria-hidden /><span>{o.t}</span><i className="fa-solid fa-chevron-right dw__chev" aria-hidden />
      </button>
    </li>
  );
  return (
    <EnApp>
      <div className={'dw' + (saliendo ? ' is-sale' : '')} role="dialog" aria-modal="true" aria-label="Menú">
        <div className="dw__velo" onClick={() => cerrar()} />
        <div className="dw__panel" ref={panel}>
          <div className="dw__top">
            <img className="dw__logo" src="/a/comun/logo-azul.svg" alt="Caja Los Andes" />
            <button ref={x} className="dw__x" aria-label="Cerrar menú" onClick={() => cerrar()}><i className="fa-solid fa-xmark" /></button>
          </div>
          <button className="dw__perfil" onClick={() => cerrar(onPerfil)}>
            <Avatar datos={perfil} size={64} clase="av--anillo" />
            <span className="dw__nombre">{perfil.nombre.split(' ')[0]}<span className="sr-only">, ver mi perfil</span></span>
            <span className="dw__flecha" aria-hidden><i className="fa-solid fa-arrow-right" /></span>
          </button>
          <ul className="dw__lista">{OPCIONES.map(fila)}</ul>
          <p className="dw__sec">Ajustes y ayuda</p>
          <ul className="dw__lista">{AJUSTES.map(fila)}</ul>
          <button className="dw__salir" onClick={() => cerrar(onCerrarSesion)}>Cerrar sesión <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden /></button>
          <p className={'dw__pronto' + (pronto ? ' is-on' : '')} role="status" aria-live="polite">
            {pronto && <><i className="fa-regular fa-clock" aria-hidden /><span><b>{pronto}</b> estará disponible muy pronto.</span></>}
          </p>
        </div>
      </div>
    </EnApp>
  );
}
