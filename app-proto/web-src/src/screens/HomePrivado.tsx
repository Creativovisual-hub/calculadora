import { useState } from 'react';
import type { Nav } from '../App';
import { useCarga, SkPrivado } from '../ui/Skeleton';
import { EnApp } from '../ui/Comun';

const A = '/a/priv/';
const TILES = ['Mis\nlicencias', 'Créditos', 'Seguros', 'Beneficios', 'Ahorro', 'Turismo', 'Certificados', 'Pensionados'];
const PASOS = [
  { n: 1, t: 'Tu espacio personal', d: 'Revisa tus alertas y perfil aquí.' },
];

/* Walking tour + Home privado */
export function HomePrivado({ nav, tourInicial, alFaceId }: { nav: Nav; tourInicial: boolean; alFaceId?: () => void }) {
  const cargando = useCarga(900);
  const [tour, setTour] = useState(tourInicial && !alFaceId);
  // Tras crear la clave desde la vitrina: ofrece Face ID y luego vuelve al beneficio
  const [faceId, setFaceId] = useState<'oferta' | 'permiso' | null>(alFaceId ? 'oferta' : null);
  const paso = PASOS[0];
  return (
    <div className="screen priv">
      <header className="priv__hdr">
        <div className="priv__top">
          <img className="priv__logo" src={`${A}logo.svg`} alt="Caja Los Andes" />
          <div className="priv__acc">
            <button className="priv__noti" aria-label="Notificaciones, 3 nuevas">
              <img src={`${A}campana.svg`} alt="" /><b>3</b>
            </button>
            <button className="priv__menu" aria-label="Abrir menú" onClick={nav.home}>
              <i style={{ width: 20 }} /><i style={{ width: 12, background: '#06c2fa' }} /><i style={{ width: 16 }} />
            </button>
          </div>
        </div>
        <div className="priv__perfil">
          <div>
            <p className="priv__hola">¡Hola, María!</p>
            <p className="priv__rut">RUT: 12.345.678-9</p>
          </div>
          <button className="avatar" aria-label="Mi perfil" onClick={() => nav.push('perfil')}>
            <img src={`${A}avatar-fondo.svg`} alt="" />
            <span>🏔️</span>
            <img className="avatar__online" src={`${A}en-linea.svg`} alt="En línea" />
          </button>
        </div>
      </header>

      {cargando ? <SkPrivado /> : <main className="priv__cont">
        <article className="lic">
          <div className="lic__cab">
            <span className="lic__ico"><i className="fa-solid fa-heart-pulse" /></span>
            <div className="lic__id"><p className="lic__t">Licencia Médica</p><p className="lic__s">1 licencia</p></div>
            <span className="badge">En trámite</span>
          </div>
          <div className="seg">
            <div className="seg__riel" /><div className="seg__avance" />
            <div className="seg__etapas">
              <div><span className="seg__c is-ok"><i className="fa-solid fa-check" /></span><p>Ingreso</p></div>
              <div><span className="seg__c is-act" /><p className="is-act">COMPIN</p></div>
              <div><span className="seg__c" /><p>Revisión</p></div>
              <div><span className="seg__c" /><p>Resolución</p></div>
            </div>
          </div>
          <div className="lic__pie">
            <i className="fa-solid fa-circle-info" />
            <button className="lic__ver">Ver detalle <i className="fa-solid fa-chevron-right" /></button>
          </div>
        </article>

        <img className="priv__banner" src={`${A}banner.png`} alt="Tienes un crédito preaprobado. Revísalo aquí" />

        <section className="botonera">
          <p className="mini-t">TU ESPACIO</p>
          <div className="botonera__grid">
            {TILES.map((t) => (
              <button key={t} className="tile" onClick={t === 'Beneficios' ? () => nav.push('beneficios') : undefined}>
                <span className="tile__ico"><i className="fa-solid fa-house tile__b" /><i className="fa-solid fa-house tile__f" /></span>
                <span className="tile__t">{t}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="benef">
          <p className="mini-t">BENEFICIOS PARA TI</p>
          <div className="benef__car">
            {[0, 1, 2].map((k) => (
              <div key={k} className="bcard">
                <div className="bcard__img"><span className="bcard__monto">$3.600</span><span className="bcard__marca">Cinemark</span></div>
                <div className="bcard__body">
                  <p>$3.600 entradas 2D lun a mié</p>
                  <hr />
                  <button className="bcard__acc"><img src={`${A}ticket.svg`} alt="" />Obtener código</button>
                </div>
              </div>
            ))}
          </div>
          <img className="benef__pag" src={`${A}paginacion.svg`} alt="" />
        </section>
      </main>}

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

      {tour && !cargando && (
        <div className="tour" role="dialog" aria-label={`Recorrido ${paso.n} de 4`}>
          <div className="tour__foco" />
          <div className="tour__globo">
            <p className="tour__n">{paso.n} de 4</p>
            <p className="tour__t">{paso.t}</p>
            <p className="tour__d">{paso.d}</p>
            <div className="tour__acc">
              <button className="tour__omitir" onClick={() => setTour(false)}>Omitir</button>
              <button className="tour__sig" onClick={() => setTour(false)}>Siguiente <i className="fa-solid fa-chevron-right" /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
