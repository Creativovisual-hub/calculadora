import { useRef, useState } from 'react';
import { Drawer } from './HomePrivado';
import { ShieldCheck } from 'lucide-react';
import { useTirar } from '../ui/useTirar';
import type { Nav } from '../App';
import { Carrusel } from '../ui/Carrusel';
import { useCargaTrasSplash, SkHome } from '../ui/Skeleton';

const A = '/a/home/';

const ACCESOS = [
  { ico: 'fa-regular fa-heart', t: 'Mis licencias', d: 'Revisar estado y fechas de pago', cta: 'Ir al trámite' },
  { ico: 'fa-regular fa-credit-card', t: 'Simula tu Crédito', d: 'Calcula cuota y monto al instante', cta: 'Simular' },
  { ico: 'fa-solid fa-shield-heart', t: 'Seguros', d: 'Auto, mascota y dental 100% online', cta: 'Cotizar' },
  { ico: 'fa-solid fa-gift', t: 'Beneficios', d: 'Farmacias y convenios', cta: 'Ver beneficios' },
  { ico: 'fa-regular fa-file-lines', t: 'Certificados', d: 'Descarga tus documentos aquí', cta: 'Consultar' },
];

const SLIDES: { pill: string; g1: string; g2: string; h1: string; p: string; cta: string; foto: string; pos?: string; ir: 'rut' | 'beneficios' }[] = [
  { pill: 'Beneficio exclusivo', g1: '100%', g2: 'GRATIS', h1: 'Escuela de\nVerano 2026', p: '82 cursos presenciales gratuitos con la Universidad de Chile.', cta: 'Inscríbete gratis', foto: `${A}estudiantes.png`, ir: 'rut' },
  { pill: 'Vacaciones', g1: '-30%', g2: 'COPAGO', h1: 'Verano en\nfamilia', p: 'Centros vacacionales con copago preferencial para ti y los tuyos.', cta: 'Reservar', foto: '/a/login/foto.jpg', pos: '45% 30%', ir: 'rut' },
  { pill: 'Gastronomía', g1: '2x1', g2: 'MENÚ', h1: 'Semana\nGourmet', p: 'Menús de chef en nuestros centros vacacionales.', cta: 'Ver beneficio', foto: `${A}chef.png`, ir: 'beneficios' },
  { pill: 'Panoramas', g1: '2D', g2: '$4.400', h1: 'Cine de\nverano', p: 'Entradas 2D de jueves a domingo para ti y tu familia.', cta: 'Ver beneficio', foto: '/a/ben/img-cinemark.jpg', ir: 'beneficios' },
];

export function HeaderPublico({ nav }: { nav: Nav }) {
  const [menu, setMenu] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const cerrar = () => { setMenu(false); btn.current?.focus(); };
  return (
    <header className="hdr">
      {menu && <Drawer onCerrar={cerrar} publico={{ onIngresar: () => { setMenu(false); nav.push('rut'); }, onActivar: () => { setMenu(false); nav.push('activar'); }, onSeguros: () => { setMenu(false); nav.push('seguros'); } }} />}
      <img className="hdr__logo" src={`${A}logo-blanco.svg`} alt="Caja Los Andes" />
      <div className="hdr__actions">
        <button className="btn-ingresar" onClick={() => nav.push('rut')}>Ingresar</button>
        <button ref={btn} className="btn-menu" aria-label="Abrir menú" aria-haspopup="dialog" aria-expanded={menu} onClick={() => setMenu(true)}><i className="fa-solid fa-bars" /></button>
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
  const car = useRef<HTMLDivElement>(null);
  const cargando = useCargaTrasSplash(900);
  // Tirar para actualizar: el header queda fijo y el contenido baja
  const scr = useRef<HTMLDivElement>(null);
  const { desplaza, indicador, velo, vuelta: orden } = useTirar(scr);
  const slides = [...SLIDES.slice(orden % SLIDES.length), ...SLIDES.slice(0, orden % SLIDES.length)];
  return (
    <div className="screen home-scr" ref={scr}>
      <div className="home">
        {!cargando && <div className="home__montanas" style={desplaza}><img src={`${A}montanas.svg`} alt="" /></div>}
        <HeaderPublico nav={nav} />
        {indicador}
        <div className="home__cuerpo" style={desplaza}>

        {cargando ? <SkHome /> : <>
        <div className="banner">
          <Carrusel key={orden} ancho={341} gap={12}>
            {slides.map((b) => (
              <button key={b.h1} className="campana" aria-label={`${b.h1.replace('\n', ' ')}: ${b.p}`}
                onClick={() => nav.push(b.ir)}>
                <img className="campana__line" src={`${A}line.svg`} alt="" />
                <div className="campana__top">
                  <div className="pill"><i />{b.pill}</div>
                  <div className="gratis">
                    <img src={`${A}badge100.svg`} alt="" />
                    <b className="g1">{b.g1}</b>
                    <b className="g2">{b.g2}</b>
                  </div>
                </div>
                <div className="campana__body">
                  <div className="campana__txt">
                    <div className="campana__h1">{b.h1.split('\n').map((l) => <span key={l}>{l}</span>)}</div>
                    <p className="campana__p">{b.p}</p>
                    <span className="cta-cian">{b.cta} <img src={`${A}arrow.svg`} alt="" /></span>
                  </div>
                  <div className="campana__foto"><img src={b.foto} alt="" style={{ objectPosition: b.pos }} /></div>
                </div>
              </button>
            ))}
          </Carrusel>
        </div>

        <section className="sec sec--primera">
          <div className="sec__head">
            <p className="t-seccion">Todo a un paso aquí</p>
            <p className="t-eyebrow">AUTOATENCIÓN</p>
          </div>
          <div className="carrusel" ref={car}>
            {ACCESOS.map((a) => (
              <button key={a.t} className="acceso" onClick={() => nav.push(a.t === 'Beneficios' ? 'beneficios' : a.t === 'Seguros' ? 'seguros' : 'rut')}>
                <span className="acceso__ico">{a.t === 'Seguros' ? <ShieldCheck size={27} strokeWidth={2} aria-hidden /> : <i className={a.ico} />}</span>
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
        </>}
        </div>
      </div>
      {velo}
    </div>
  );
}
