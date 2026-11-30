import { useState } from 'react';
import type { Nav } from '../App';
import { NavBar } from '../ui/NavBar';
import { useCarga, SkPrivado } from '../ui/Skeleton';

const A = '/a/priv/';
const TILES = ['Mis\nlicencias', 'Créditos', 'Seguros', 'Beneficios', 'Ahorro', 'Turismo', 'Certificados', 'Pensionados'];
const PASOS = [
  { n: 1, t: 'Tu espacio personal', d: 'Revisa tus alertas y perfil aquí.' },
];

/* Walking tour + Home privado */
export function HomePrivado({ nav, tourInicial }: { nav: Nav; tourInicial: boolean }) {
  const cargando = useCarga(900);
  const [tour, setTour] = useState(tourInicial);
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
          <div className="avatar">
            <img src={`${A}avatar-fondo.svg`} alt="" />
            <span>🏔️</span>
            <img className="avatar__online" src={`${A}en-linea.svg`} alt="En línea" />
          </div>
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
              <button key={t} className="tile">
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
      <NavBar active="inicio" nav={nav} />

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
