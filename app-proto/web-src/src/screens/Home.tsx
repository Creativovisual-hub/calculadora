import { useEffect, useRef, useState } from 'react';
import type { Nav } from '../App';
import { NavBar } from '../ui/NavBar';

const A = '/a/home/';

const ACCESOS = [
  { ico: 'fa-regular fa-heart', t: 'Mis licencias', d: 'Revisar estado y fechas de pago', cta: 'Ir al trámite' },
  { ico: 'fa-regular fa-credit-card', t: 'Simula tu Crédito', d: 'Calcula cuota y monto al instante', cta: 'Simular' },
  { ico: 'fa-solid fa-gift', t: 'Beneficios', d: 'Farmacias y convenios', cta: 'Ver beneficios' },
  { ico: 'fa-regular fa-file-lines', t: 'Certificados', d: 'Descarga tus documentos aquí', cta: 'Consultar' },
];

export function HeaderPublico({ nav }: { nav: Nav }) {
  return (
    <header className="hdr">
      <img className="hdr__logo" src={`${A}logo-blanco.svg`} alt="Caja Los Andes" />
      <div className="hdr__actions">
        <button className="btn-ingresar" onClick={() => nav.push('rut')}>Ingresar</button>
        <button className="btn-menu" aria-label="Menú"><i className="fa-solid fa-bars" /></button>
      </div>
    </header>
  );
}

function Dots({ n, on }: { n: number; on: number }) {
  return (
    <div className="dots" aria-hidden>
      {Array.from({ length: n }, (_, i) => <span key={i} className={i === on ? 'on' : ''} />)}
    </div>
  );
}

export function Home({ nav }: { nav: Nav }) {
  const [slide, setSlide] = useState(0);
  const car = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = setInterval(() => setSlide((s) => (s + 1) % 4), 4000); return () => clearInterval(t); }, []);
  return (
    <div className="screen">
      <div className="home">
        <div className="home__montanas"><img src={`${A}montanas.svg`} alt="" /></div>
        <HeaderPublico nav={nav} />

        <div className="banner">
          <button className="campana" aria-label="Escuela de Verano 2026: inscríbete gratis">
            <img className="campana__line" src={`${A}line.svg`} alt="" />
            <div className="campana__top">
              <div className="pill"><i />Beneficio exclusivo</div>
              <div className="gratis">
                <img src={`${A}badge100.svg`} alt="" />
                <b className="g1">100%</b>
                <b className="g2">GRATIS</b>
              </div>
            </div>
            <div className="campana__body">
              <div className="campana__txt">
                <div className="campana__h1">Escuela de<br />Verano 2026</div>
                <p className="campana__p">82 cursos presenciales gratuitos en alianza con EdV Universidad de Chile.</p>
                <span className="cta-cian">Inscríbete gratis <img src={`${A}arrow.svg`} alt="" /></span>
              </div>
              <div className="campana__foto"><img src={`${A}estudiantes.png`} alt="Estudiantes de la Escuela de Verano" /></div>
            </div>
          </button>
          <Dots n={4} on={slide} />
        </div>

        <section className="sec">
          <div className="sec__head">
            <p className="t-seccion">Todo a un paso aquí</p>
            <p className="t-eyebrow">AUTOATENCIÓN</p>
          </div>
          <div className="carrusel" ref={car}>
            {ACCESOS.map((a) => (
              <button key={a.t} className="acceso" onClick={() => nav.push(a.t === 'Beneficios' ? 'beneficios' : 'rut')}>
                <span className="acceso__ico"><i className={a.ico} /></span>
                <span className="acceso__t">{a.t}</span>
                <span className="acceso__d">{a.d}</span>
                <span className="acceso__cta"><span>{a.cta}</span><img src={`${A}chevron.svg`} alt="" /></span>
              </button>
            ))}
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 6 }}>
          <div className="sec__head" style={{ alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <p className="t-eyebrow">ESPECIALMENTE PARA TI</p>
              <p className="t-seccion">Descuentos y Experiencias</p>
            </div>
            <p className="t-detalle">1 de 4</p>
          </div>
          <button className="cupon">
            <div className="cupon__row">
              <img className="cupon__foto" src={`${A}chef.png`} alt="Chef cocinando" />
              <div className="cupon__info">
                <p className="cupon__eyebrow">GASTRONOMÍA &amp; HOTELES</p>
                <p className="cupon__t">Semana Gourmet en Centros Vacacionales</p>
                <p className="t-detalle">Disfruta con copago preferencial en centros vacacionales propios</p>
              </div>
            </div>
            <hr />
            <div className="cupon__pie">
              <p className="t-detalle">Válido hasta el 31 de Enero</p>
              <span className="cupon__link">Canjear cupón <img src={`${A}chevron-cupon.svg`} alt="" /></span>
            </div>
          </button>
          <Dots n={4} on={0} />
        </section>
      </div>
      <NavBar active="inicio" nav={nav} />
    </div>
  );
}
