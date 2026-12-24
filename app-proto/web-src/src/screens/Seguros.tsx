import { useEffect, useMemo, useRef, useState } from 'react';
import type { Nav } from '../App';
import type { DatosPerfil } from './Perfil';
import { Input } from '../ui/Input';
import { EnApp } from '../ui/Comun';
import { Carrusel as CarruselBanners } from '../ui/Carrusel';
import { useArrastrarCerrar } from '../ui/useArrastrarCerrar';
import { useCarga, SkVitrina, SkDetalle } from '../ui/Skeleton';
import { confeti } from '../ui/confeti';
import { formatRut, rutValido, rutCompleto } from '../lib/rut';
import { Dog, Cat, Rabbit, Bird, Turtle, PawPrint, type LucideIcon } from 'lucide-react';

/* Figma · ✍️ HU GSA - Seguro (público y privado). Mismos tokens y piezas del prototipo (vitrina de beneficios, Input, hojas, pie fijo). */
const A = '/a/seg/';
const AB = '/a/ben/';

export type SegId = 'auto' | 'mascota' | 'dental' | 'hogar';
type Seguro = { id: SegId; nombre: string; corto: string; desc: string; img: string; ico: string; precio: string; cajas: [string, string, string][]; incluye: string[]; como: string[]; condiciones: string[]; disponible: boolean };
export const SEGUROS: Seguro[] = [
  { id: 'auto', nombre: 'Seguro Automotriz', corto: 'Vehículos', desc: 'Auto Full, Light o Responsabilidad Civil, con asistencia en ruta.', img: 'auto.jpg', ico: 'fa-solid fa-car-side', precio: 'Desde $29.540 al mes',
    cajas: [['fa-solid fa-wallet', 'Pago', 'Descuento por planilla'], ['fa-solid fa-truck-pickup', 'Asistencia', 'En ruta 24/7'], ['fa-solid fa-mobile-screen', 'Modalidad', '100% online']],
    incluye: ['Coberturas Auto Full, Auto Light y Responsabilidad Civil.', 'Asistencia en ruta 24/7 y deducible a elección.', 'Seguro exclusivo para afiliados Caja Los Andes.'],
    como: ['Cotiza con tu RUT y los datos del auto.', 'Elige tu deducible y revisa tu cuota.', 'Ingresa, confirma tus datos y firma desde tu celular.'],
    condiciones: ['Auto particular, a tu nombre y con hasta 15 años de antigüedad.', 'La cuota se descuenta de tu remuneración o pensión.', 'Vigencia mensual renovable. Puedes darlo de baja cuando quieras.'], disponible: true },
  { id: 'mascota', nombre: 'Seguro Mascota', corto: 'Mascotas', desc: 'Para tu perro o gato: consultas, urgencias y responsabilidad civil.', img: 'mascota.jpg', ico: 'fa-solid fa-paw', precio: 'Desde $6.990 al mes',
    cajas: [['fa-solid fa-wallet', 'Pago', 'Descuento por planilla'], ['fa-solid fa-stethoscope', 'Atención', 'Urgencias 24/7'], ['fa-solid fa-mobile-screen', 'Modalidad', '100% online']],
    incluye: ['Consultas veterinarias y urgencias.', 'Vacunas y desparasitación anual.', 'Responsabilidad civil por daños a terceros.'],
    como: ['Cuéntanos de tu mascota.', 'Confirma tus datos.', 'Firma desde tu celular y listo.'],
    condiciones: ['Perros y gatos desde 3 meses hasta 9 años al contratar.', 'Una mascota por póliza.', 'Carencia de 15 días para consultas.'], disponible: true },
  { id: 'dental', nombre: 'Seguro Dental', corto: 'Dental', desc: 'Atención dental ante accidentes para ti y tus cargas.', img: 'dental.jpg', ico: 'fa-solid fa-tooth', precio: 'Desde $3.995 al mes',
    cajas: [['fa-solid fa-wallet', 'Pago', 'Descuento por planilla'], ['fa-solid fa-user-group', 'Para', 'Tú y tus cargas'], ['fa-solid fa-mobile-screen', 'Modalidad', '100% online']],
    incluye: ['Urgencias dentales por accidente.', 'Prótesis y reparaciones cubiertas hasta UF 20.', 'Red de clínicas en todo Chile.'],
    como: ['Elige a quién quieres proteger.', 'Confirma tus datos.', 'Firma desde tu celular y listo.'],
    condiciones: ['Para ti y las cargas registradas en Caja Los Andes.', 'Edad máxima de ingreso: 65 años.', 'Sin carencia para accidentes.'], disponible: true },
  { id: 'hogar', nombre: 'Seguro Hogar', corto: 'Hogar', desc: 'Protege tu casa y lo que hay en ella ante incendio y robo.', img: 'hogar.jpg', ico: 'fa-solid fa-house-chimney', precio: 'Muy pronto',
    cajas: [['fa-solid fa-wallet', 'Pago', 'Descuento por planilla'], ['fa-solid fa-screwdriver-wrench', 'Asistencia', 'Hogar 24/7'], ['fa-solid fa-mobile-screen', 'Modalidad', '100% online']],
    incluye: ['Incendio, sismo y robo con violencia.', 'Asistencia de gasfitería, electricidad y cerrajería.'],
    como: ['Pronto podrás cotizarlo aquí mismo.'], condiciones: ['Vivienda particular habitada por el afiliado.'], disponible: false },
];
export const seg = (id: string) => SEGUROS.find((s) => s.id === id) ?? SEGUROS[0];

type CatSeg = 'destacados' | SegId;
const CATS_SEG: { k: CatSeg; t: string; i: string }[] = [
  { k: 'destacados', t: 'Destacados', i: 'fa-solid fa-star' },
  { k: 'auto', t: 'Automotriz', i: 'fa-solid fa-car-side' },
  { k: 'mascota', t: 'Mascota', i: 'fa-solid fa-paw' },
  { k: 'dental', t: 'Dental', i: 'fa-solid fa-tooth' },
  { k: 'hogar', t: 'Hogar', i: 'fa-solid fa-house-chimney' },
];

/* Lo que la persona va completando: se conserva al pasar por el login (el flujo sigue donde quedó) */
type Especie = 'Perro' | 'Gato' | 'Conejo' | 'Ave' | 'Tortuga' | 'Otra';
const ESPECIES: { e: Especie; I: LucideIcon }[] = [
  { e: 'Perro', I: Dog }, { e: 'Gato', I: Cat }, { e: 'Conejo', I: Rabbit }, { e: 'Ave', I: Bird }, { e: 'Tortuga', I: Turtle }, { e: 'Otra', I: PawPrint },
];
type Cot = { rut: string; patente: string; marca: string; modelo: string; anio: string; tel: string; ded: number; especie: Especie; otra: string; mascota: string; edad: string; raza: string; cargas: string[] };
const COT: Cot = { rut: '', patente: '', marca: '', modelo: '', anio: '', tel: '', ded: 5, especie: 'Perro', otra: '', mascota: '', edad: '', raza: '', cargas: ['tomas'] };

/* Póliza contratada: se guarda al firmar y se muestra en «Mis seguros» */
export type Poliza = { id: SegId; plan: string; detalle: string; precio: number; numero: string };
/* Prototipo: seguros que la persona ya tiene al entrar al privado */
export const POLIZAS_DEMO: Poliza[] = [
  { id: 'mascota', plan: 'Seguro Mascota', detalle: 'Rocco · Perro mestizo', precio: 9990, numero: '4718203' },
  { id: 'dental', plan: 'Seguro Dental', detalle: 'Para ti, Tomás y Sofía', precio: 11985, numero: '4720551' },
];
/* Recomendaciones según lo que ya tienes (y por qué) */
const RELACION: Record<SegId, { id: SegId; por: string }[]> = {
  auto: [{ id: 'hogar', por: 'Protege también tu casa' }, { id: 'dental', por: 'Suma a tu familia' }],
  mascota: [{ id: 'hogar', por: 'Rocco también vive ahí' }, { id: 'auto', por: 'Para sus paseos en auto' }],
  dental: [{ id: 'auto', por: 'Tu familia también viaja' }, { id: 'mascota', por: 'Completa a la familia' }],
  hogar: [{ id: 'auto', por: 'Protege también tu auto' }],
};
export type SegCtx = { privado: boolean; volver: () => void; perfil: DatosPerfil; polizas: Poliza[]; pedirLogin: (id: SegId) => void; alContratar: (p: Poliza) => void; irMisSeguros: () => void };

/* Número que cambia con una transición suave (respeta «reducir movimiento») */
function useTransicion(valor: number, ms = 380) {
  const [v, setV] = useState(valor);
  const desde = useRef(valor);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(valor); desde.current = valor; return; }
    const a = desde.current; const t0 = performance.now(); let raf = 0;
    const paso = (t: number) => { const k = Math.min(1, (t - t0) / ms); const e = 1 - Math.pow(1 - k, 3); const x = Math.round(a + (valor - a) * e); setV(x); desde.current = x; if (k < 1) raf = requestAnimationFrame(paso); };
    raf = requestAnimationFrame(paso); return () => cancelAnimationFrame(raf);
  }, [valor, ms]);
  return v;
}

/* ---------- Header de la vitrina: público (Ingresar) o privado (← Seguros) ---------- */
function HeaderSeg({ nav, ctx, titulo = 'Seguros', volver }: { nav: Nav; ctx: SegCtx; titulo?: string; volver?: () => void }) {
  // Sin barra inferior: siempre hay «volver»
  return (
    <header className="suc__hdr ben__hdr">
      <button className="suc__back" aria-label="Volver" onClick={volver ?? ctx.volver}><i className="fa-solid fa-arrow-left" /></button>
      <h1>{titulo}</h1>
      <span className="suc__back" />
    </header>
  );
}

function CardSeg({ s, onAbrir, ancho }: { s: Seguro; onAbrir: () => void; ancho?: boolean }) {
  return (
    <button className={'cben sg-card' + (ancho ? ' cben--grid' : '')} onClick={onAbrir}>
      <span className="cben__img">
        <img src={`${A}${s.img}`} alt="" loading="lazy" />
        <span className="sg-card__ico" aria-hidden><i className={s.ico} /></span>
        {!s.disponible && <span className="cben__sello">Muy pronto</span>}
      </span>
      <span className="cben__cont">
        <span className="cben__marca">{s.corto}</span>
        <span className="cben__t">{s.nombre}</span>
        <span className="cben__d">{s.desc}</span>
        <span className="cben__esp" />
        <span className="cben__cta">{s.disponible ? 'Cotizar' : 'Conocer más'} <img src={`${AB}flecha-azul.svg`} alt="" /></span>
      </span>
    </button>
  );
}

function Titulo({ children }: { children: React.ReactNode }) {
  return <div className="tsec"><span className="tsec__acento" /><h2>{children}</h2></div>;
}

const BANNERS_SEG = [
  { k: 'AUTOMOTRIZ', t: 'Contrata tu seguro 100% online', cta: 'Cotizar ahora', foto: 'banner.jpg', id: 'auto' as SegId },
  { k: 'MASCOTAS', t: 'Tu mascota también es familia', cta: 'Ver seguro', foto: 'mascota.jpg', id: 'mascota' as SegId },
  { k: 'DENTAL', t: 'Sonrisas protegidas para todos', cta: 'Ver seguro', foto: 'dental.jpg', id: 'dental' as SegId },
];

/* ---------- Vitrina de seguros ---------- */
export function Seguros({ nav, ctx }: { nav: Nav; ctx: SegCtx }) {
  const [cat, setCat] = useState<CatSeg>('destacados');
  const [q, setQ] = useState('');
  const cargando = useCarga(700);
  const abrir = (id: SegId) => nav.push('seguro', id);
  const n = norm(q);
  const lista = n ? SEGUROS.filter((s) => norm(`${s.nombre} ${s.corto} ${s.desc}`).includes(n)) : cat === 'destacados' ? SEGUROS : SEGUROS.filter((s) => s.id === cat);
  const catsRef = useRef<HTMLDivElement>(null);
  return (
    <div className="screen vben">
      <HeaderSeg nav={nav} ctx={ctx} />
      <div className="vben__cont">
        <div className="bbus">
          <div className="bbus__caja">
            <img src={`${AB}buscar.svg`} alt="" />
            <input value={q} placeholder="Buscar seguro" aria-label="Buscar seguro" enterKeyHint="search" onChange={(e) => setQ(e.target.value)} />
            {q && <button className="bbus__x" aria-label="Limpiar búsqueda" onClick={() => setQ('')}><img src={`${AB}bus-limpiar.svg`} alt="" /></button>}
          </div>
        </div>
        {cargando ? <SkVitrina /> : <>
          {ctx.privado && !n && (
            <button className="sg-mio sg-mio--acceso" onClick={ctx.irMisSeguros}>
              <span className="sg-mio__ico" aria-hidden><i className="fa-solid fa-shield-heart" /></span>
              <span className="sg-mio__txt"><b>Mis seguros</b><small>{ctx.polizas.length ? `${ctx.polizas.length} seguro${ctx.polizas.length > 1 ? 's' : ''} activo${ctx.polizas.length > 1 ? 's' : ''} · pólizas y coberturas` : 'Aún no tienes seguros contratados'}</small></span>
              {ctx.polizas.length > 0 && <span className="sg-pill sg-pill--ok">{ctx.polizas.length} activo{ctx.polizas.length > 1 ? 's' : ''}</span>}
              <i className="fa-solid fa-chevron-right sg-mio__chev" aria-hidden />
            </button>
          )}
          {!n && (
            <CarruselBanners ancho={341} gap={14} className="vcarr">
              {BANNERS_SEG.map((x) => (
                <button key={x.k} className="vbanner" onClick={() => abrir(x.id)}>
                  <div className="vbanner__foto"><img src={`${A}${x.foto}`} alt="" /></div>
                  <img className="vbanner__borde" src={`${AB}banner-borde.svg`} alt="" />
                  <div className="vbanner__txt">
                    <span className="vbanner__kicker"><i />{x.k}</span>
                    <p className="vbanner__t">{x.t}</p>
                    <span className="vbanner__cta">{x.cta} <img src={`${AB}flecha-cta.svg`} alt="" /></span>
                  </div>
                </button>
              ))}
            </CarruselBanners>
          )}
          {!n && (
            <div className="bcats" ref={catsRef} role="tablist" aria-label="Tipos de seguro">
              {CATS_SEG.map((c) => (
                <button key={c.k} role="tab" aria-selected={cat === c.k} className={'bcat sg-cat' + (cat === c.k ? ' on' : '')} onClick={() => setCat(c.k)}>
                  <span className="bcat__anillo"><span className="bcat__circ"><i className={c.i} aria-hidden /></span></span>
                  <span className="bcat__t"><span>{c.t}</span></span>
                </button>
              ))}
            </div>
          )}
          {n ? (
            <section className="bsec">
              <Titulo>Resultados para “{q.trim()}”</Titulo>
              {lista.length ? <div className="bgrid">{lista.map((s) => <CardSeg key={s.id} s={s} ancho onAbrir={() => abrir(s.id)} />)}</div> : (
                <div className="bvacio">
                  <span className="bdrop__lupa"><i className="fa-solid fa-magnifying-glass" /></span>
                  <p className="bvacio__t">No encontramos seguros para “{q.trim()}”</p>
                  <p className="bvacio__d">Prueba con auto, mascota, dental u hogar.</p>
                </div>
              )}
            </section>
          ) : cat === 'destacados' ? (<>
            <Titulo>Seguros destacados</Titulo>
            <div className="bcar">{SEGUROS.map((s) => <CardSeg key={s.id} s={s} onAbrir={() => abrir(s.id)} />)}</div>
            <section className="sgp" aria-labelledby="sgp-t">
              <h2 id="sgp-t" className="sgp__t">¿Por qué contratar con Caja Los Andes?</h2>
              <ul className="sgp__l">
                <li><span className="sgp__ico" aria-hidden><i className="fa-solid fa-wallet" /></span><span><b>Sin tarjeta</b><small>Se descuenta de tu sueldo o pensión.</small></span></li>
                <li><span className="sgp__ico" aria-hidden><i className="fa-solid fa-bolt" /></span><span><b>En minutos</b><small>Cotiza y firma desde tu celular.</small></span></li>
                <li><span className="sgp__ico" aria-hidden><i className="fa-solid fa-tag" /></span><span><b>Precio de afiliado</b><small>Exclusivo para afiliados Caja Los Andes.</small></span></li>
              </ul>
            </section>
          </>) : (
            <section className="bsec">
              <Titulo>Seguro {CATS_SEG.find((c) => c.k === cat)!.t.toLowerCase()}</Titulo>
              <div className="bgrid">{lista.map((s) => <CardSeg key={s.id} s={s} ancho onAbrir={() => abrir(s.id)} />)}</div>
            </section>
          )}
        </>}
      </div>
    </div>
  );
}

/* ---------- Detalle de un seguro ---------- */
export function DetalleSeguro({ nav, ctx, id }: { nav: Nav; ctx: SegCtx; id: SegId }) {
  const s = seg(id);
  const [abierto, setAbierto] = useState(0);
  const [pronto, setPronto] = useState(false);
  const cargando = useCarga(600);
  const otros = SEGUROS.filter((x) => x.id !== id);
  const contratado = ctx.privado && ctx.polizas.some((x) => x.id === id);
  const miPol = contratado ? [...ctx.polizas].reverse().find((x) => x.id === id) : undefined;
  const cta = () => {
    if (!s.disponible) { setPronto(true); return; }
    // Auto se cotiza sin sesión; mascota y dental se contratan con tus datos (piden ingresar)
    if (id === 'auto' || ctx.privado) nav.push('segFlujo', id); else ctx.pedirLogin(id);
  };
  return (
    <div className="screen vben">
      <HeaderSeg nav={nav} ctx={ctx} titulo={s.nombre} volver={nav.back} />
      {cargando ? <SkDetalle /> : <div className="dben">
        <div className="dben__img"><img src={`${A}${s.img}`} alt="" /><span className="dben__logo sg-det__ico" aria-hidden><i className={s.ico} /></span></div>
        <p className="dben__kicker">{s.nombre}</p>
        <h1 className="dben__t">{contratado ? 'Ya estás protegido' : s.disponible ? 'Contrata tu seguro' : 'Muy pronto'}</h1>
        <p className="dben__d">{contratado ? 'Revisa aquí lo que cubre tu seguro y cómo usarlo.' : 'Proceso rápido y fácil. ¡Seguro exclusivo para afiliados Caja Los Andes!'}</p>
        <p className="sg-det__precio"><i className="fa-solid fa-tag" aria-hidden />{s.precio}</p>
        <div className="dben__cajas">
          {s.cajas.map(([i, k, v]) => <div key={k}><span><i className={i} aria-hidden />{k}</span><b>{v}</b></div>)}
        </div>
        {contratado
          ? <div className="sgya" role="status">
              <div className="sgya__top">
                <span className="sgya__ico" aria-hidden><i className="fa-solid fa-shield-heart" /><span><i className="fa-solid fa-check" /></span></span>
                <span className="sgya__txt"><b>Ya tienes este seguro</b><small>{miPol ? `N° ${miPol.numero} · ${clp(miPol.precio)}/mes` : 'Está activo en tu cuenta'}</small></span>
                <span className="sgya__pill">Vigente</span>
              </div>
              <button className="sgya__btn" onClick={ctx.irMisSeguros}>Ver en Mis seguros<i className="fa-solid fa-arrow-right" aria-hidden /></button>
            </div>
          : <button className={'btn-primario dben__cta' + (s.disponible ? '' : ' is-off')} aria-disabled={!s.disponible} onClick={cta}>{id === 'auto' ? 'Cotizar ahora' : s.disponible ? 'Contratar ahora' : 'Disponible muy pronto'}</button>}
        {pronto && <p className="sg-det__pronto" role="status">Estamos preparando este seguro. Te avisaremos cuando puedas contratarlo.</p>}
        <h2 className="dben__h2">Conoce el detalle</h2>
        {[{ t: 'Qué incluye', c: s.incluye }, { t: '¿Cómo obtenerlo?', c: s.como }, { t: 'Condiciones de uso', c: s.condiciones }].map((a, i) => (
          <div key={a.t} className={'acor' + (abierto === i ? ' on' : '')}>
            <button className="acor__cab" aria-expanded={abierto === i} onClick={() => setAbierto(abierto === i ? -1 : i)}>{a.t}<i className="fa-solid fa-chevron-down" /></button>
            {abierto === i && <div className="acor__c"><ul>{a.c.map((x) => <li key={x}>{x}</li>)}</ul></div>}
          </div>
        ))}
        <h2 className="dben__h2">Más seguros para ti</h2>
        <div className="bcar">{otros.map((x) => <CardSeg key={x.id} s={x} onAbrir={() => nav.push('seguro', x.id)} />)}</div>
      </div>}
    </div>
  );
}

/* ---------- Flujo de cotización y contratación ---------- */
type Paso = 'rut' | 'auto' | 'plan' | 'mascota' | 'asegurados' | 'datos' | 'firma';
const ETIQUETA: Record<Paso, string> = { rut: 'RUT', auto: 'Tu auto', plan: 'Cotiza', mascota: 'Mascota', asegurados: 'Asegurados', datos: 'Datos', firma: 'Firma' };
const pasosDe = (id: SegId, privado: boolean): Paso[] =>
  id === 'auto' ? (privado ? ['auto', 'plan', 'datos', 'firma'] : ['rut', 'auto', 'plan']) : id === 'mascota' ? ['mascota', 'datos', 'firma'] : ['asegurados', 'datos', 'firma'];

/* Modelos que se venden en Chile por marca (para el prototipo) */
const MODELOS: Record<string, string[]> = {
  'Chevrolet': ['Spark', 'Sail', 'Onix', 'Groove', 'Tracker', 'Captiva', 'Equinox', 'Montana', 'Colorado'],
  'Hyundai': ['Grand i10', 'Accent', 'Venue', 'Creta', 'Kona', 'Tucson', 'Santa Fe', 'Palisade'],
  'Kia Motors': ['Morning', 'Soluto', 'Rio 4', 'Rio 5', 'Sonet', 'Seltos', 'Niro', 'Sportage', 'Sorento', 'Carnival'],
  'Mazda': ['Mazda2', 'Mazda3', 'CX-3', 'CX-30', 'CX-5', 'CX-60', 'CX-90', 'BT-50'],
  'Nissan': ['March', 'Versa', 'Sentra', 'Kicks', 'Qashqai', 'X-Trail', 'Navara'],
  'Peugeot': ['208', '2008', '308', '3008', '5008', 'Partner', 'Landtrek'],
  'Suzuki': ['Celerio', 'S-Presso', 'Swift', 'Dzire', 'Baleno', 'Ertiga', 'XL7', 'Vitara', 'Grand Vitara', 'Jimny'],
  'Toyota': ['Yaris', 'Raize', 'Corolla', 'Corolla Cross', 'Rush', 'RAV4', 'Hilux', '4Runner', 'Land Cruiser Prado'],
  'Volkswagen': ['Gol', 'Polo', 'Virtus', 'Nivus', 'T-Cross', 'Taos', 'Tiguan', 'Saveiro', 'Amarok'],
};
const MARCAS = Object.keys(MODELOS);
const ANIOS = Array.from({ length: 2027 - 2011 + 1 }, (_, k) => String(2027 - k));
/* Patente chilena: BBBB·12 (desde 2007) o AA·1234 (antigua). Solo deja escribir lo que cabe en cada posición. */
function limpiaPatente(v: string) {
  const x = v.toUpperCase().replace(/[^A-Z0-9]/g, '');
  let o = '';
  for (const ch of x) {
    const i = o.length; if (i >= 6) break;
    const letra = /[A-Z]/.test(ch);
    if (i < 2 && !letra) continue;
    if (i === 3 && /\d/.test(o[2]) && letra) continue;
    if (i >= 4 && letra) continue;
    o += ch;
  }
  return o;
}
const fmtPatente = (p: string) => [p.slice(0, 2), p.slice(2, 4), p.slice(4, 6)].filter(Boolean).join(' · ');
const DEDUCIBLES = [0, 3, 5, 10, 20];
const VALOR_UF = 39571.86;
const PRIMA: Record<number, number> = { 0: 52310, 3: 44870, 5: 40158, 10: 34990, 20: 29540 };
const cargasDe = (nombre: string) => {
  const [n, ap = ''] = nombre.trim().split(/\s+/);
  return [
    { id: 'yo', n: nombre, nom: n, d: 'Tú', fijo: true },
    { id: 'tomas', n: `Tomás ${ap}`.trim(), nom: 'Tomás', d: 'Hijo · 12 años' },
    { id: 'sofia', n: `Sofía ${ap}`.trim(), nom: 'Sofía', d: 'Hija · 8 años' },
  ];
};
const POR_PERSONA = 3995;
const clp = (n: number) => '$' + n.toLocaleString('es-CL');
const norm = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

function precioDe(id: SegId, c: Cot) {
  if (id === 'auto') return PRIMA[c.ded];
  if (id === 'mascota') return c.especie === 'Perro' || c.especie === 'Gato' ? 9990 : 6990;
  return POR_PERSONA * (1 + c.cargas.length);
}

function Pasos({ pasos, actual }: { pasos: Paso[]; actual: number }) {
  return (
    <ol className="sg-pasos" aria-label={`Paso ${actual + 1} de ${pasos.length}: ${ETIQUETA[pasos[actual]]}`}>
      {pasos.map((p, i) => (
        <li key={p} className={i < actual ? 'is-ok' : i === actual ? 'is-on' : ''} aria-current={i === actual ? 'step' : undefined}>
          <span className="sg-pasos__c" aria-hidden>{i < actual ? <i className="fa-solid fa-check" /> : i + 1}</span>
          <span className="sg-pasos__t">{ETIQUETA[p]}</span>
        </li>
      ))}
    </ol>
  );
}

function Check({ on, onChange, children, bloqueado }: { on: boolean; onChange: (v: boolean) => void; children: React.ReactNode; bloqueado?: boolean }) {
  return (
    <label className={'sg-chk' + (on ? ' on' : '') + (bloqueado ? ' is-fijo' : '')}>
      <input type="checkbox" className="sr-only" checked={on} disabled={bloqueado} onChange={(e) => onChange(e.target.checked)} />
      <span className="sg-chk__caja" aria-hidden><i className={bloqueado ? 'fa-solid fa-lock' : 'fa-solid fa-check'} /></span>
      <span className="sg-chk__t">{children}</span>
    </label>
  );
}

export function FlujoSeguro({ nav, ctx, p, activo }: { nav: Nav; ctx: SegCtx; p: string; activo: boolean }) {
  const [idS, desde] = p.split(':') as [SegId, Paso | undefined];
  const id = idS;
  const pasos = pasosDe(id, ctx.privado);
  const [i, setI] = useState(() => Math.max(0, desde ? pasos.indexOf(desde) : 0));
  const [c, setC] = useState<Cot>(COT);
  const set = (x: Partial<Cot>) => setC((v) => { const n = { ...v, ...x }; Object.assign(COT, n); return n; });
  const [tocado, setTocado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  const scr = useRef<HTMLDivElement>(null);
  const paso = pasos[i];
  const [dir, setDir] = useState<'adelante' | 'atras'>('adelante');
  const ir = (n: number) => { setDir(n < i ? 'atras' : 'adelante'); setI(n); setTocado(false); };
  // Cada paso parte arriba: se corta la inercia del scroll (iOS) y se vuelve al inicio antes de animar el contenido nuevo
  const primera = useRef(true);
  const [movido, setMovido] = useState(false);
  useEffect(() => {
    if (primera.current) { primera.current = false; return; }
    setMovido(true);
    const el = scr.current; if (el) { el.style.overflowY = 'hidden'; el.scrollTop = 0; requestAnimationFrame(() => { el.style.overflowY = ''; }); }
    titulo.current?.focus({ preventScroll: true });
  }, [i]);
  const volver = () => (i > 0 ? ir(i - 1) : nav.back());
  const s = seg(id);
  const CARGAS = cargasDe(ctx.perfil.nombre);

  // Validaciones por paso
  const patenteOk = /^[A-Z]{2}[A-Z0-9]{2}\d{2}$/.test(c.patente);
  const anioN = Number(c.anio);
  const anioOk = c.anio.length === 4 && anioN >= 2011 && anioN <= 2027;
  const telOk = c.tel.replace(/\D/g, '').length === 8;
  const [acepta, setAcepta] = useState({ contacto: false, datos: false, poliza: false });
  const [firmado, setFirmado] = useState(false);
  const [marcas, setMarcas] = useState(false);
  const [perfil, setPerfil] = useState({ tel: '+56 ' + ctx.perfil.cel, correo: ctx.perfil.correo, dir: `${ctx.perfil.dom.calle}, ${ctx.perfil.dom.comuna}` });
  const [editando, setEditando] = useState<null | 'tel' | 'correo' | 'dir'>(null);
  const ok: Record<Paso, boolean> = {
    rut: rutValido(c.rut),
    auto: patenteOk && !!c.marca && !!c.modelo && anioOk && telOk && acepta.contacto && acepta.datos,
    plan: true,
    mascota: c.mascota.trim().length > 1 && !!c.edad && c.raza.trim().length > 1 && (c.especie !== 'Otra' || c.otra.trim().length > 1),
    asegurados: true,
    datos: !editando,
    firma: firmado && acepta.poliza,
  };
  const ultimo = i === pasos.length - 1;
  const etiquetaBtn = paso === 'plan' ? 'Contratar' : paso === 'firma' ? 'Firmar y contratar' : 'Continuar';
  const seguir = () => {
    if (!ok[paso]) { setTocado(true); return; }
    if (paso === 'plan' && !ctx.privado) { ctx.pedirLogin(id); return; }
    if (paso === 'firma') {
      setEnviando(true);
      const auto = `${c.marca.replace(' Motors', '') || 'Kia'} ${c.modelo || 'Morning'} ${c.anio || '2026'}`;
      const detalle = id === 'auto' ? `${auto} · ${c.patente || 'GYWG73'} · Deducible UF ${c.ded}`
        : id === 'mascota' ? `${c.mascota || 'Rocco'} · ${c.especie === 'Otra' ? c.otra || 'Mascota' : c.especie} ${(c.raza || 'mestizo').toLowerCase()}`
        : `Para ${CARGAS.filter((x) => x.fijo || c.cargas.includes(x.id)).map((x) => x.nom).join(', ').replace(/, ([^,]*)$/, ' y $1')}`;
      const pol: Poliza = { id, plan: id === 'auto' ? 'Seguro Auto Full' : s.nombre, detalle, precio, numero: String(Math.floor(4000000 + Math.random() * 999999)) };
      window.setTimeout(() => { setEnviando(false); ctx.alContratar(pol); }, 1300);
      return;
    }
    if (!ultimo) ir(i + 1);
  };
  const demoAuto = () => { set({ patente: 'GYWG73', marca: 'Kia Motors', modelo: 'Morning', anio: '2026', tel: '8765 4321' }); setAcepta((a) => ({ ...a, contacto: true, datos: true })); };
  const precio = precioDe(id, c);

  return (
    <div className="screen sl sg sgw" ref={scr}>
      <header className="suc__hdr ben__hdr sg-hdr">
        <button className="suc__back" aria-label={i > 0 ? `Volver a ${ETIQUETA[pasos[i - 1]]}` : 'Volver'} onClick={volver}><i className="fa-solid fa-arrow-left" /></button>
        <h1>{s.nombre}</h1>
        <span className="suc__back" />
      </header>
      <div className="sg-cab"><Pasos pasos={pasos} actual={i} /></div>
      <main key={paso} className={`sl__cont sl__cont--form${movido ? ` sg-paso sg-paso--${dir}` : ''}`}>
        {paso === 'rut' && <>
          <div className="sg-intro sg-intro--ico">
            <span className="sg-intro__ico" aria-hidden><i className="fa-solid fa-car-side" /></span>
            <h2 ref={titulo} tabIndex={-1} className="sl-h">Cotiza 100% digital</h2>
            <p>Ingresa tu RUT y los datos del auto. Te toma 2 minutos.</p>
          </div>
          <div className="sg-caja">
            <Input id="sg-rut" label="Tu RUT" icono="user" value={c.rut} max={12} placeholder="Ej: 12.345.678-9" autoCapitalize="characters"
              onChange={(v) => set({ rut: formatRut(v) })} onBlur={() => c.rut && setTocado(true)}
              estado={rutValido(c.rut) ? 'Success' : tocado && c.rut ? 'Error' : 'Default'} ayudaViva
              ayuda={rutValido(c.rut) ? 'RUT válido' : tocado && c.rut ? (rutCompleto(c.rut) ? 'El RUT no es válido. Revisa el dígito verificador.' : 'Escribe tu RUT completo.') : undefined}
              derecha={rutValido(c.rut) ? <span className="sg-okico" aria-hidden><i className="fa-solid fa-circle-check" /></span> : undefined} />
            <p className="sg-nota"><i className="fa-solid fa-lock" aria-hidden />Tus datos están protegidos.</p>
          </div>
          <p className="demo">Prueba: <b onClick={() => set({ rut: '12.345.678-5' })}>12.345.678-5</b></p>
        </>}

        {paso === 'auto' && <>
          <div className="sl-intro">
            <h2 ref={titulo} tabIndex={-1} className="sl-h sl-h--s">Datos del auto</h2>
            <p>Debe ser tuyo, de uso particular y con datos iguales al padrón.</p>
          </div>
          <div className="sg-caja sg-form">
            <div className={'sg-placa' + (tocado && !patenteOk ? ' is-error' : '') + (patenteOk ? ' is-ok' : '')}>
              <label className="inp__label" htmlFor="sg-pat">Patente<span className="inp__req" aria-hidden>*</span></label>
              <div className="sg-placa__marco">
                <span className="sg-placa__top" aria-hidden><i />CHILE<i /></span>
                <input id="sg-pat" value={fmtPatente(c.patente)} placeholder="GY · WG · 73" maxLength={12} autoCapitalize="characters" autoComplete="off" spellCheck={false}
                  inputMode="text" aria-invalid={tocado && !patenteOk} aria-describedby="sg-pat-h"
                  onChange={(e) => { let raw = limpiaPatente(e.target.value); if (raw === c.patente && e.target.value.length < fmtPatente(c.patente).length) raw = raw.slice(0, -1); set({ patente: raw }); }} />
                <span className="sg-placa__cont" aria-hidden>{c.patente.length}/6</span>
              </div>
              <p id="sg-pat-h" className={'inp__help' + (tocado && !patenteOk ? '' : ' sg-placa__ayuda')}>
                {tocado && !patenteOk ? 'Revisa la patente: 4 letras y 2 números (ej: GYWG73) o 2 letras y 4 números (ej: AB1234).' : '6 caracteres, tal como aparecen en tu padrón.'}
              </p>
            </div>
            <div className={'inp inp--sel' + (tocado && !c.marca ? ' is-error' : '')}>
              <span className="inp__label" id="sg-marca-l">Marca<span className="inp__req" aria-hidden>*</span></span>
              <button type="button" className="inp__slot inp__slot--btn" aria-labelledby="sg-marca-l sg-marca-v" aria-haspopup="dialog" onClick={() => setMarcas(true)}>
                <span className="inp__ico" aria-hidden><i className="fa-solid fa-car" /></span>
                <span id="sg-marca-v" className={c.marca ? '' : 'is-vacio'}>{c.marca || 'Selecciona la marca'}</span>
                <i className="fa-solid fa-chevron-down" aria-hidden />
              </button>
              {tocado && !c.marca && <p className="inp__help">Elige la marca de tu auto.</p>}
            </div>
            <div className="sg-fila">
              <div className={'inp inp--sel sg-edad' + (tocado && !c.modelo ? ' is-error' : '') + (!c.marca ? ' is-off' : '')}>
                <label className="inp__label" htmlFor="sg-mod">Modelo<span className="inp__req" aria-hidden>*</span></label>
                <div className="inp__slot">
                  <select id="sg-mod" className={c.modelo ? '' : 'is-vacio'} disabled={!c.marca} aria-invalid={tocado && !c.modelo} aria-describedby={!c.marca ? 'sg-mod-h' : undefined}
                    value={c.modelo} onChange={(e) => set({ modelo: e.target.value })}>
                    <option value="">{c.marca ? 'Elige' : 'Elige la marca'}</option>
                    {(MODELOS[c.marca] || []).map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                  <i className="fa-solid fa-chevron-down" aria-hidden />
                </div>
                {!c.marca ? <p id="sg-mod-h" className="sr-only">Primero elige la marca.</p> : tocado && !c.modelo && <p className="inp__help">Elige el modelo.</p>}
              </div>
              <div className={'inp inp--sel sg-edad' + (tocado && !anioOk ? ' is-error' : '')}>
                <label className="inp__label" htmlFor="sg-anio">Año<span className="inp__req" aria-hidden>*</span></label>
                <div className="inp__slot">
                  <select id="sg-anio" className={c.anio ? '' : 'is-vacio'} aria-invalid={tocado && !anioOk} value={c.anio} onChange={(e) => set({ anio: e.target.value })}>
                    <option value="">Elige</option>
                    {ANIOS.map((a) => <option key={a} value={a}>{a}</option>)}
                  </select>
                  <i className="fa-solid fa-chevron-down" aria-hidden />
                </div>
                {tocado && !anioOk && <p className="inp__help">Elige el año.</p>}
              </div>
            </div>
            <Input id="sg-tel" label="Teléfono" icono="fa-solid fa-mobile-screen" prefijo="+56 9" tipo="tel" modo="tel" value={c.tel} max={9} placeholder="8765 4321"
              onChange={(v) => { const d = v.replace(/\D/g, '').slice(0, 8); set({ tel: d.length > 4 ? `${d.slice(0, 4)} ${d.slice(4)}` : d }); }}
              estado={tocado && !telOk ? 'Error' : 'Default'} ayuda={tocado && !telOk ? 'Escribe los 8 números de tu celular.' : <><i className="fa-solid fa-circle-info" aria-hidden /> Solo para ayudarte con tu cotización.</>} />
          </div>
          <div className={'sg-checks' + (tocado && (!acepta.contacto || !acepta.datos) ? ' is-error' : '')}>
            <Check on={acepta.contacto} onChange={(v) => setAcepta({ ...acepta, contacto: v })}>Acepto que me contacten para finalizar la contratación.</Check>
            <Check on={acepta.datos} onChange={(v) => setAcepta({ ...acepta, datos: v })}>Autorizo el uso de mis datos para cotizar y contratar mi seguro.</Check>
            {tocado && (!acepta.contacto || !acepta.datos) && <p className="sl-err" role="alert">Para seguir, marca ambas casillas.</p>}
          </div>
          <p className="demo">Prueba: <b onClick={demoAuto}>completar con un Kia Morning 2026</b></p>
        </>}

        {paso === 'plan' && <Plan c={c} set={set} titulo={titulo} onEditar={() => ir(pasos.indexOf('auto'))} />}

        {paso === 'mascota' && <>
          <div className="sl-intro">
            <h2 ref={titulo} tabIndex={-1} className="sl-h sl-h--s">Cuéntanos de tu mascota</h2>
            <p>Con esto calculamos tu cobertura. Aseguramos perros, gatos y otras mascotas.</p>
          </div>
          <div className="sg-caja sg-form">
            <fieldset className="sg-campo">
              <legend className="inp__label">Especie</legend>
              <div className="sg-esp" role="radiogroup" aria-label="Especie">
                {ESPECIES.map(({ e, I }) => (
                  <button key={e} type="button" role="radio" aria-checked={c.especie === e} className={c.especie === e ? 'on' : ''} onClick={() => set({ especie: e })}>
                    <I size={20} strokeWidth={1.9} aria-hidden />{e}
                  </button>
                ))}
              </div>
            </fieldset>
            {c.especie === 'Otra' && (
              <Input id="sg-otra" label="¿Qué mascota es?" value={c.otra} max={24} placeholder="Ej: Hurón, hámster" autoCapitalize="sentences" onChange={(v) => set({ otra: v })}
                estado={tocado && c.otra.trim().length < 2 ? 'Error' : 'Default'} ayuda={tocado && c.otra.trim().length < 2 ? 'Cuéntanos qué mascota es.' : undefined} />
            )}
            <Input id="sg-mn" label="Nombre" icono="fa-solid fa-paw" value={c.mascota} max={20} placeholder="Ej: Rocco" autoCapitalize="words" onChange={(v) => set({ mascota: v })}
              estado={tocado && c.mascota.trim().length < 2 ? 'Error' : 'Default'} ayuda={tocado && c.mascota.trim().length < 2 ? 'Escribe su nombre.' : undefined} />
            <div className="sg-col">
              <div className={'inp inp--sel sg-edad' + (tocado && !c.edad ? ' is-error' : '')}>
                <label className="inp__label" htmlFor="sg-edad">Edad<span className="inp__req" aria-hidden>*</span></label>
                <div className="inp__slot">
                  <select id="sg-edad" className={c.edad ? '' : 'is-vacio'} aria-invalid={tocado && !c.edad} value={c.edad} onChange={(e) => set({ edad: e.target.value })}>
                    <option value="">Elige</option>
                    <option value="menos de 1 año">Menos de 1 año</option>
                    {Array.from({ length: 9 }, (_, k) => k + 1).map((n) => <option key={n} value={`${n} año${n > 1 ? 's' : ''}`}>{n} año{n > 1 ? 's' : ''}</option>)}
                  </select>
                  <i className="fa-solid fa-chevron-down" aria-hidden />
                </div>
                {tocado && !c.edad && <p className="inp__help">Elige su edad.</p>}
              </div>
              <Input id="sg-raza" label={c.especie === 'Perro' || c.especie === 'Gato' ? 'Raza' : 'Especie o raza'} value={c.raza} max={24} placeholder="Ej: Mestizo" autoCapitalize="words" onChange={(v) => set({ raza: v })} limpiar={false}
                estado={tocado && c.raza.trim().length < 2 ? 'Error' : 'Default'} ayuda={tocado && c.raza.trim().length < 2 ? 'Escribe la raza.' : undefined} />
            </div>
          </div>
          <p className="sg-nota sg-nota--info"><i className="fa-solid fa-circle-info" aria-hidden />{c.especie === 'Perro' || c.especie === 'Gato' ? 'Perros y gatos: $9.990 al mes.' : 'Otras mascotas: $6.990 al mes.'} Una mascota por seguro.</p>
          <p className="demo">Prueba: <b onClick={() => set({ especie: 'Perro', mascota: 'Rocco', edad: '3 años', raza: 'Mestizo' })}>completar con Rocco</b></p>
        </>}

        {paso === 'asegurados' && <>
          <div className="sl-intro">
            <h2 ref={titulo} tabIndex={-1} className="sl-h sl-h--s">¿A quién quieres proteger?</h2>
            <p>Estas son tus cargas registradas en Caja Los Andes.</p>
          </div>
          <fieldset className="sg-personas">
            <legend className="sr-only">Asegurados</legend>
            {CARGAS.map((x) => (
              <Check key={x.id} bloqueado={x.fijo} on={x.fijo || c.cargas.includes(x.id)}
                onChange={(v) => set({ cargas: v ? [...c.cargas, x.id] : c.cargas.filter((y) => y !== x.id) })}>
                <span className="sg-persona"><span className="sg-persona__av" aria-hidden>{x.n.split(' ').map((w) => w[0]).join('')}</span><span><b>{x.n}</b><small>{x.d}{x.fijo ? ' · siempre incluida' : ''}</small></span></span>
              </Check>
            ))}
          </fieldset>
          <p className="sg-nota sg-nota--info"><i className="fa-solid fa-circle-info" aria-hidden />{clp(POR_PERSONA)} al mes por persona · {1 + c.cargas.length} asegurado{c.cargas.length ? 's' : ''}: <b>{clp(precio)}</b></p>
        </>}

        {paso === 'datos' && <>
          <div className="sl-intro">
            <h2 ref={titulo} tabIndex={-1} className="sl-h sl-h--s">Confirma tus datos</h2>
            <p>Los tomamos de tu perfil. Edítalos si cambiaron.</p>
          </div>
          <div className="sg-datos">
            {([['tel', 'Teléfono', 'fa-solid fa-mobile-screen'], ['correo', 'Correo', 'fa-regular fa-envelope'], ['dir', 'Dirección', 'fa-solid fa-location-dot']] as const).map(([k, l, ico]) => (
              editando === k ? (
                <form key={k} className="sg-datos__edit" onSubmit={(e) => { e.preventDefault(); if (perfil[k].trim()) setEditando(null); }}>
                  <Input id={'sg-d-' + k} label={l} icono={ico} value={perfil[k]} autoFocus tipo={k === 'correo' ? 'email' : 'text'} modo={k === 'tel' ? 'tel' : k === 'correo' ? 'email' : 'text'}
                    onChange={(v) => setPerfil({ ...perfil, [k]: v })} estado={perfil[k].trim() ? 'Default' : 'Error'} ayuda={perfil[k].trim() ? undefined : 'Este dato es necesario.'} />
                  <button className="btn-borde sg-datos__ok" type="submit">Guardar</button>
                </form>
              ) : (
                <div key={k} className="sg-dato">
                  <span className="inp__label" id={'sg-l-' + k}>{l}</span>
                  <div className="sg-dato__caja">
                    <span aria-labelledby={'sg-l-' + k}>{perfil[k]}</span>
                    <button className="sg-editar" disabled={!!editando} onClick={() => setEditando(k)} aria-label={`Editar ${l.toLowerCase()}`}><i className="fa-solid fa-pen" aria-hidden />Editar</button>
                  </div>
                </div>
              )
            ))}
          </div>
          <div className="sg-pago">
            <span className="sg-pago__ico" aria-hidden><i className="fa-solid fa-wallet" /></span>
            <span className="sg-datos__txt"><small>Forma de pago</small><b>Descuento por planilla</b></span>
          </div>
          {editando && <p className="sg-nota sg-nota--info" role="status"><i className="fa-solid fa-circle-info" aria-hidden />Guarda el cambio para continuar.</p>}
        </>}

        {paso === 'firma' && <>
          <div className="sl-intro">
            <h2 ref={titulo} tabIndex={-1} className="sl-h sl-h--s">Revisa y firma</h2>
            <p>Último paso. Revisa tu seguro antes de firmar.</p>
          </div>
          <div className="sg-resumen">
            <div className="sg-resumen__top">
              <span className="sg-resumen__ico" aria-hidden><img src={`${A}ico-${id}.png`} alt="" /></span>
              <span className="sg-resumen__n"><b>{id === 'auto' ? 'Seguro Auto Full' : s.nombre}</b><small>Total mensual</small></span>
              <b className="sg-resumen__v">{clp(precio)}</b>
            </div>
            <dl>
              {id === 'auto' && <><div><dt>Auto</dt><dd>{c.marca.replace(' Motors', '') || 'Kia'} {c.modelo || 'Morning'} {c.anio || '2026'} <span className="sg-patente">{c.patente || 'GYWG73'}</span></dd></div><div><dt>Deducible</dt><dd>UF {c.ded}</dd></div></>}
              {id === 'mascota' && <div><dt>Mascota</dt><dd>{c.mascota || 'Rocco'} · {c.especie === 'Otra' ? c.otra || 'Mascota' : c.especie} {(c.raza || 'mestizo').toLowerCase()}</dd></div>}
              {id === 'dental' && <div><dt>Asegurados</dt><dd>{CARGAS.filter((x) => x.fijo || c.cargas.includes(x.id)).map((x) => x.nom).join(', ').replace(/, ([^,]*)$/, ' y $1')} {ctx.perfil.nombre.split(' ')[1] ?? ''}</dd></div>}
              <div><dt>Forma de pago</dt><dd>Descuento por planilla</dd></div>
            </dl>
          </div>
          <Firma firmado={firmado} setFirmado={setFirmado} nombre={ctx.perfil.nombre} activo={activo} />
          <div className={'sg-checks sg-checks--caja' + (tocado && !acepta.poliza ? ' is-error' : '')}>
            <Check on={acepta.poliza} onChange={(v) => setAcepta({ ...acepta, poliza: v })}>Acepto las <a className="sg-a" href="#" onClick={(e) => e.preventDefault()}>condiciones de la póliza</a>.</Check>
            {tocado && !ok.firma && <p className="sl-err" role="alert">{!firmado ? 'Firma dentro del recuadro' : ''}{!firmado && !acepta.poliza ? ' y acepta' : !acepta.poliza ? 'Acepta' : ''}{!acepta.poliza ? ' las condiciones para contratar.' : ' para contratar.'}</p>}
          </div>
        </>}
      </main>
      <div className="sl-pie">
        {paso === 'plan' && !ctx.privado && <p className="sg-pie__nota"><i className="fa-solid fa-lock" aria-hidden />Para contratar te pediremos ingresar con tu clave.</p>}
        <button className={'btn-primario' + (ok[paso] ? '' : ' is-off')} aria-disabled={!ok[paso]} onClick={seguir} aria-busy={enviando}>
          {enviando ? <span className="spinner-anillo spinner-anillo--btn" aria-label="Contratando" /> : etiquetaBtn}
        </button>
      </div>
      {marcas && <HojaMarcas actual={c.marca} onElegir={(m) => { set(m === c.marca ? {} : { marca: m, modelo: '' }); setMarcas(false); }} onCerrar={() => setMarcas(false)} />}
    </div>
  );
}

/* Elige tu plan (deducible) */
function Plan({ c, set, titulo, onEditar }: { c: Cot; set: (x: Partial<Cot>) => void; titulo: React.RefObject<HTMLHeadingElement | null>; onEditar: () => void }) {
  const [info, setInfo] = useState(false);
  const [mas, setMas] = useState(false);
  const precio = PRIMA[c.ded];
  const visto = useTransicion(precio);
  const cob = [['Daños materiales', 'Incluido'], ['Responsabilidad civil', 'Incluido'], ['Robo y hurto', 'Incluido'], ['Asistencia en ruta 24/7', 'Incluida'], ['Auto de reemplazo', '10 días']];
  return <>
    <div className="sl-intro">
      <h2 ref={titulo} tabIndex={-1} className="sl-h sl-h--s">Elige tu plan</h2>
      <p>Ajusta el deducible y mira tu cuota al instante.</p>
    </div>
    <div className="sg-auto">
      <span className="sg-auto__ico" aria-hidden><img src={`${A}ico-auto.png`} alt="" /></span>
      <span><b>{c.marca.replace(' Motors', '') || 'Kia'} {c.modelo || 'Morning'} {c.anio || '2026'}</b><span className="sg-patente">{c.patente || 'GYWG73'}</span></span>
      <button className="sg-editar" onClick={onEditar} aria-label="Editar datos del auto"><i className="fa-solid fa-pen" aria-hidden />Editar</button>
    </div>
    <fieldset className="sg-campo">
      <legend className="sg-ded__l">Elige tu deducible
        <button type="button" className="sg-info" aria-expanded={info} aria-label="¿Qué es el deducible?" onClick={() => setInfo(!info)}><i className="fa-solid fa-circle-info" /></button>
      </legend>
      {info && <p className="sg-tip">El deducible es lo que pagas tú en cada siniestro antes de que el seguro cubra el resto.</p>}
      <p className="sg-ded__d">A mayor deducible, menor es tu cuota mensual.</p>
      <div className="sg-ded" role="radiogroup" aria-label="Deducible en UF">
        {DEDUCIBLES.map((d) => (
          <button key={d} type="button" role="radio" aria-checked={c.ded === d} aria-label={`UF ${d}`} className={c.ded === d ? 'on' : ''} onClick={() => set({ ded: d })}><small>UF</small>{d}</button>
        ))}
      </div>
    </fieldset>
    <div className="sg-plan">
      <div className="sg-precio">
        <span className="sg-precio__k"><b>Seguro Auto Full</b><span key={c.ded} className="sg-precio__pill">Deducible UF {c.ded}</span></span>
        <b className="sg-precio__v" aria-hidden>{clp(visto)}</b>
        <span className="sr-only" aria-live="polite">Cuota mensual {clp(precio)} con deducible UF {c.ded}</span>
        <span className="sg-precio__s"><b>{(precio / VALOR_UF).toLocaleString('es-CL', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} UF</b> cuota mensual</span>
      </div>
      <div className="sg-cob">
        <p className="sg-cob__t">Coberturas y límites</p>
        <ul>{cob.slice(0, 2).map(([k, v]) => <li key={k}><span className="sg-cob__ok" aria-hidden><i className="fa-solid fa-check" /></span><span>{k}</span><b>{v}</b></li>)}</ul>
        <div className={'sg-cob__mas-lista' + (mas ? ' on' : '')} aria-hidden={!mas}><ul>{cob.slice(2).map(([k, v]) => <li key={k}><span className="sg-cob__ok" aria-hidden><i className="fa-solid fa-check" /></span><span>{k}</span><b>{v}</b></li>)}</ul></div>
        <button className="sl-link sg-cob__mas" aria-expanded={mas} onClick={() => setMas(!mas)}>{mas ? 'Ver menos' : 'Más detalles'}<i className="fa-solid fa-chevron-down sg-cob__chev" aria-hidden /></button>
      </div>
    </div>
    <p className="sg-uf">Valor UF al 24/12/2026: UF 39.571,86</p>
    <div className="sg-valida"><i className="fa-regular fa-clock" aria-hidden /><span><b>Válida hasta hoy a las 23:59 hrs</b>El valor cambia cada día según la UF.</span></div>
  </>;
}

/* Hoja · Selecciona la marca */
function HojaMarcas({ actual, onElegir, onCerrar }: { actual: string; onElegir: (m: string) => void; onCerrar: () => void }) {
  const [q, setQ] = useState('');
  const arrastre = useArrastrarCerrar(onCerrar);
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [onCerrar]);
  const lista = useMemo(() => MARCAS.filter((m) => norm(m).includes(norm(q))), [q]);
  return (
    <EnApp><div className="hf hf--velo" role="dialog" aria-modal="true" aria-label="Selecciona la marca" onClick={onCerrar}>
      <div className="hf__hoja sg-hoja" ref={arrastre} onClick={(e) => e.stopPropagation()}>
        <span className="hf__asa" />
        <div className="hf__cab">
          <div><p className="hf__t">Selecciona la marca</p></div>
          <button className="hf__x" aria-label="Cerrar" onClick={onCerrar}><i className="fa-solid fa-xmark" /></button>
        </div>
        <div className="sg-hoja__bus">
          <div className="bbus__caja">
            <img src={`${AB}buscar.svg`} alt="" />
            <input value={q} placeholder="Buscar marca" aria-label="Buscar marca" onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <ul className="sg-marcas" role="listbox" aria-label="Marcas">
          {lista.map((m) => (
            <li key={m}><button role="option" aria-selected={actual === m} className={actual === m ? 'on' : ''} onClick={() => onElegir(m)}>
              {m}{actual === m && <i className="fa-solid fa-check" aria-hidden />}
            </button></li>
          ))}
          {!lista.length && <li className="sg-marcas__nada">No encontramos «{q}». Revisa cómo lo escribiste.</li>}
        </ul>
      </div>
    </div></EnApp>
  );
}

/* Firma con el dedo (y alternativa accesible: firmar con tu nombre) */
function Firma({ firmado, setFirmado, nombre, activo }: { firmado: boolean; setFirmado: (v: boolean) => void; nombre: string; activo: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const trazo = useRef(0);
  useEffect(() => {
    const el = cv.current; if (!el || !activo) return;
    const dpr = window.devicePixelRatio || 1;
    const r = el.getBoundingClientRect();
    el.width = r.width * dpr; el.height = r.height * dpr;
    const g = el.getContext('2d')!;
    g.scale(dpr, dpr); g.lineWidth = 2.4; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#131252';
    let dib = false; let ux = 0; let uy = 0;
    const pos = (e: PointerEvent) => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const down = (e: PointerEvent) => { dib = true; el.setPointerCapture(e.pointerId); [ux, uy] = pos(e); g.beginPath(); g.moveTo(ux, uy); };
    const move = (e: PointerEvent) => {
      if (!dib) return; const [x, y] = pos(e);
      g.quadraticCurveTo(ux, uy, (x + ux) / 2, (y + uy) / 2); g.stroke(); g.beginPath(); g.moveTo((x + ux) / 2, (y + uy) / 2);
      trazo.current += Math.hypot(x - ux, y - uy); ux = x; uy = y;
      if (trazo.current > 60) setFirmado(true);
    };
    const up = () => { dib = false; };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); addEventListener('pointerup', up);
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
  }, [activo, setFirmado]);
  const borrar = () => { const el = cv.current; if (!el) return; el.getContext('2d')!.clearRect(0, 0, el.width, el.height); trazo.current = 0; setFirmado(false); };
  const conNombre = () => {
    const el = cv.current; if (!el) return; borrar();
    const g = el.getContext('2d')!; const r = el.getBoundingClientRect();
    g.save(); g.font = 'italic 600 34px "Snell Roundhand", "Brush Script MT", cursive'; g.fillStyle = '#131252'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(nombre, r.width / 2, r.height / 2 - 4); g.restore();
    setFirmado(true);
  };
  return (
    <div className="sg-firma">
      <div className="sg-firma__cab">
        <span className="inp__label">Tu firma<span className="inp__req" aria-hidden>*</span></span>
        <button className="sl-link" onClick={borrar} disabled={!firmado}><i className="fa-solid fa-rotate-left" aria-hidden /> Borrar</button>
      </div>
      <div className={'sg-firma__pad' + (firmado ? ' is-ok' : '')} data-sin-arrastre>
        <canvas ref={cv} role="img" aria-label={firmado ? 'Firma lista' : 'Recuadro para firmar con el dedo'} />
        {!firmado && <span className="sg-firma__ph" aria-hidden><i className="fa-solid fa-signature" />Firma aquí</span>}
        <span className="sg-firma__linea" aria-hidden><i className="fa-solid fa-xmark" /></span>
      </div>
      <p className="sg-firma__ayuda">{firmado ? <><i className="fa-solid fa-circle-check" aria-hidden /> Firma lista</> : <><i className="fa-regular fa-hand-pointer" aria-hidden /> Firma con tu dedo dentro del recuadro.</>}</p>
      {!firmado && <button className="sl-link sg-firma__alt" onClick={conNombre}>¿Prefieres no dibujar? Firmar con mi nombre</button>}
    </div>
  );
}

/* ---------- ¡Listo! Tu seguro está contratado ---------- */
export function SeguroContratado({ ctx, id }: { ctx: SegCtx; id: SegId }) {
  const s = seg(id);
  const ico = useRef<HTMLSpanElement>(null);
  const tit = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    tit.current?.focus({ preventScroll: true });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => { const r = ico.current?.getBoundingClientRect(); if (r) confeti(r.left + r.width / 2, r.top + r.height / 2, 90); }, 350);
    return () => clearTimeout(t);
  }, []);
  const pol = [...ctx.polizas].reverse().find((x) => x.id === id);
  const [copiado, setCopiado] = useState(false);
  return (
    <div className="screen sl sg sgw sgok">
      <main className="sl__cont sg-listo">
        <span className="sg-listo__burst" aria-hidden>
          <span ref={ico} className="sg-listo__ico"><img src={`${A}ico-${id === 'auto' ? 'auto' : id}.png`} alt="" /></span>
          <span className="sg-listo__check"><i className="fa-solid fa-check" /></span>
        </span>
        <h1 ref={tit} tabIndex={-1} className="sg-listo__t">¡Listo! Ya estás protegido</h1>
        <p className="sg-listo__d">Tu {s.nombre} quedó contratado y vigente desde hoy.</p>

        <section className="sgok-pol" aria-label="Resumen de tu póliza">
          <div className="sgok-pol__foto">
            <img src={`${A}${s.img}`} alt="" />
            <span className="sgok-pol__estado"><i aria-hidden />Vigente</span>
            <span className="sgok-pol__nom"><small>Seguro</small><b>{pol?.plan ?? s.nombre}</b>{pol?.detalle && <span>{pol.detalle}</span>}</span>
          </div>
          <div className="sgok-pol__datos">
            <span><small>Cuota mensual</small><b>{pol ? clp(pol.precio) : s.precio}</b></span>
            <span><small>Primer descuento</small><b>Enero 2027</b></span>
          </div>
          <div className="sgok-pol__corte" aria-hidden />
          <div className="sgok-pol__num">
            <span><small>N° de póliza</small><b>{pol?.numero ?? '—'}</b></span>
            {pol && <button className="sgm-copiar" onClick={() => { navigator.clipboard?.writeText(pol.numero).catch(() => {}); setCopiado(true); }}
              aria-label={copiado ? 'Número de póliza copiado' : `Copiar número de póliza ${pol.numero}`}>
              <i className={copiado ? 'fa-solid fa-check' : 'fa-regular fa-copy'} aria-hidden />{copiado ? 'Copiado' : 'Copiar'}
            </button>}
          </div>
        </section>

        <section className="sgok-pasos" aria-labelledby="sgok-pasos-t">
          <h2 id="sgok-pasos-t">Qué sigue</h2>
          <ol>
            <li className="is-ok"><span aria-hidden><i className="fa-solid fa-envelope-circle-check" /></span><div><b>Póliza enviada</b><small>A {ctx.perfil.correo}</small></div></li>
            <li><span aria-hidden><i className="fa-solid fa-phone" /></span><div><b>Te damos la bienvenida</b><small>Te llamaremos dentro de 24 horas</small></div></li>
            <li><span aria-hidden><i className="fa-solid fa-calendar-check" /></span><div><b>Primer descuento</b><small>En tu liquidación de enero 2027</small></div></li>
          </ol>
        </section>
      </main>
      <div className="sl-pie">
        <button className="btn-primario" onClick={ctx.irMisSeguros}>Ir a mis seguros</button>
      </div>
    </div>
  );
}

/* ---------- Mis seguros (privado) ---------- */
const PROXIMO_DESCUENTO = 'Enero 2027';
export function MisSeguros({ nav, ctx }: { nav: Nav; ctx: SegCtx }) {
  const [abierta, setAbierta] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');
  const tAviso = useRef(0);
  const avisar = (t: string) => { setAviso(t); clearTimeout(tAviso.current); tAviso.current = window.setTimeout(() => setAviso(''), 3200); };
  useEffect(() => () => clearTimeout(tAviso.current), []);
  const pol = ctx.polizas;
  const total = pol.reduce((a, x) => a + x.precio, 0);
  const visto = useTransicion(total, 700);
  const tengo = (id: SegId) => pol.some((p) => p.id === id);
  // Recomendados: primero los relacionados con lo que ya tienes (con el motivo); luego el resto
  const recs: { s: Seguro; por: string }[] = [];
  for (const p of pol) for (const r of RELACION[p.id]) if (!tengo(r.id) && !recs.some((x) => x.s.id === r.id)) recs.push({ s: seg(r.id), por: r.por });
  for (const x of SEGUROS) if (!tengo(x.id) && !recs.some((r) => r.s.id === x.id)) recs.push({ s: x, por: 'Para afiliados' });
  const cargando = useCarga(500);
  const n = pol.length;
  return (
    <div className="screen vben sgm">
      <HeaderSeg nav={nav} ctx={ctx} titulo="Mis seguros" />
      {cargando ? <SkDetalle /> : <div className="vben__cont sg-mis">
        {n ? <>
          <section className="sgm-hero" aria-labelledby="sgm-hero-t">
            <div className="sgm-hero__cab">
              <span className="sgm-hero__escudo" aria-hidden><i className="fa-solid fa-shield-heart" /><span><i className="fa-solid fa-check" /></span></span>
              <div className="sgm-hero__txt">
                <p className="sgm-hero__k">{n} seguro{n > 1 ? 's' : ''} vigente{n > 1 ? 's' : ''}</p>
                <h2 id="sgm-hero-t">Estás protegido</h2>
              </div>
            </div>
            <ul className="sgm-hero__mios" aria-label="Tus seguros">
              {pol.map((p) => <li key={p.numero}><img src={`${A}ico-${p.id}.png`} alt="" />{seg(p.id).corto}</li>)}
            </ul>
            <div className="sgm-hero__datos">
              <span><small>Pagas al mes</small><b aria-hidden>{clp(visto)}</b><span className="sr-only">{clp(total)}</span></span>
              <span><small>Próximo descuento</small><b>{PROXIMO_DESCUENTO}</b></span>
            </div>
          </section>

          <div className="sgm-acc" role="group" aria-label="Acciones rápidas">
            <button onClick={() => avisar('Te llamaremos en menos de 1 hora para ayudarte con tu siniestro.')}><span aria-hidden><i className="fa-solid fa-car-burst" /></span>Reportar siniestro</button>
            <button onClick={() => avisar(`Te enviamos tus pólizas a ${ctx.perfil.correo}.`)}><span aria-hidden><i className="fa-solid fa-file-arrow-down" /></span>Descargar pólizas</button>
            <button onClick={() => avisar('Asistencia 24/7: 600 510 0000.')}><span aria-hidden><i className="fa-solid fa-headset" /></span>Ayuda 24/7</button>
          </div>

          <Titulo>Tus seguros</Titulo>
          <ul className="sgm-pols">
            {pol.map((p, k) => { const s = seg(p.id); const on = abierta === p.numero; return (
              <li key={p.numero} className={'sgm-pol' + (on ? ' on' : '')} style={{ animationDelay: `${.08 * k}s` }}>
                <div className="sgm-pol__foto">
                  <img src={`${A}${s.img}`} alt="" />
                  <span className="sgm-pol__ico" aria-hidden><img src={`${A}ico-${p.id}.png`} alt="" /></span>
                  <span className="sgm-pol__estado"><i aria-hidden />Vigente</span>
                </div>
                <div className="sgm-pol__cuerpo">
                  <p className="sgm-pol__t">{p.plan}</p>
                  <p className="sgm-pol__d">{p.detalle}</p>
                  <div className="sgm-pol__stats">
                    <span className="sgm-stat sgm-stat--monto"><small>Cuota mensual</small><b>{clp(p.precio)}</b></span>
                    <span className="sgm-stat"><small>Próximo descuento</small><b>{PROXIMO_DESCUENTO}</b></span>
                  </div>
                  <div className="sgm-pol__num">
                    <span className="sgm-pol__num-ico" aria-hidden><i className="fa-solid fa-file-shield" /></span>
                    <span><small>N° de póliza</small><b>{p.numero}</b></span>
                    <button className="sgm-copiar" aria-label={`Copiar número de póliza ${p.numero}`}
                      onClick={() => { navigator.clipboard?.writeText(p.numero).catch(() => {}); avisar(`Copiamos el N° de póliza ${p.numero}.`); }}>
                      <i className="fa-regular fa-copy" aria-hidden />Copiar
                    </button>
                  </div>
                  <div className="sgm-pol__mas" aria-hidden={!on}><div>
                    <div className="sgm-vig">
                      <div className="sgm-vig__cab"><b>Vigencia del mes</b><span>Renueva sola · 1 de enero</span></div>
                      <div className="sgm-vig__barra" aria-hidden><span style={{ width: on ? '26%' : '0%' }} /></div>
                      <div className="sgm-vig__pie"><span>Hoy</span><span>Renovación</span></div>
                    </div>
                    <p className="sgm-pol__sub">Tu cobertura</p>
                    <ul className="sgm-cob">
                      {s.incluye.map((t) => <li key={t}><i className="fa-solid fa-check" aria-hidden />{t}</li>)}
                    </ul>
                    <div className="sgm-pago"><i className="fa-solid fa-building-columns" aria-hidden /><span>Pagas con <b>descuento por planilla</b>, sin trámites.</span></div>
                    <div className="sgm-pol__acc">
                      <button tabIndex={on ? 0 : -1} onClick={() => avisar(`Te enviamos la póliza ${p.numero} a ${ctx.perfil.correo}.`)}><span aria-hidden><i className="fa-solid fa-file-arrow-down" /></span>Descargar póliza</button>
                      <button tabIndex={on ? 0 : -1} onClick={() => nav.push('seguro', p.id)}><span aria-hidden><i className="fa-solid fa-list-check" /></span>Ver coberturas</button>
                      <button tabIndex={on ? 0 : -1} onClick={() => avisar('Te llamaremos en menos de 1 hora para ayudarte con tu siniestro.')}><span aria-hidden><i className="fa-solid fa-triangle-exclamation" /></span>Reportar siniestro</button>
                    </div>
                  </div></div>
                  <button className="sgm-pol__ver" aria-expanded={on} onClick={() => setAbierta(on ? null : p.numero)}>
                    {on ? 'Ver menos' : 'Ver detalle'}<i className="fa-solid fa-chevron-down" aria-hidden />
                  </button>
                </div>
              </li>
            ); })}
          </ul>
        </> : (
          <div className="sl-vacio sg-mis__vacio">
            <span className="sl-vacio__picto"><i className="fa-solid fa-shield-heart" aria-hidden /></span>
            <p className="sl-vacio__t">Aún no tienes seguros</p>
            <p className="sl-vacio__d">Cotiza y contrata en minutos, con descuento por planilla.</p>
          </div>
        )}

        {recs.length > 0 && <section className="sgm-recs" aria-labelledby="sgm-recs-t">
          <div className="tsec"><span className="tsec__acento" /><h2 id="sgm-recs-t">{n ? 'Recomendados para ti' : 'Seguros para ti'}</h2></div>
          <ul>
            {recs.map(({ s, por }) => (
              <li key={s.id}>
                <button className="sgm-rec" onClick={() => nav.push('seguro', s.id)} aria-label={`${s.nombre}. ${por}. ${s.precio}. ${s.disponible ? 'Cotizar' : 'Conocer más'}`}>
                  <span className="sgm-rec__img" aria-hidden><img src={`${A}${s.img}`} alt="" loading="lazy" />{!s.disponible && <em>Muy pronto</em>}</span>
                  <span className="sgm-rec__txt" aria-hidden>
                    <span className="sgm-rec__por"><i className="fa-solid fa-wand-magic-sparkles" />{por}</span>
                    <b>{s.nombre}</b>
                    <small>{s.precio}</small>
                  </span>
                  <span className="sgm-rec__cta" aria-hidden>{s.disponible ? 'Cotizar' : 'Ver'}<i className="fa-solid fa-arrow-right" /></span>
                </button>
              </li>
            ))}
          </ul>
        </section>}

        <button className="sgm-todos" onClick={() => nav.push('seguros')}>
          <span className="sgm-todos__ico" aria-hidden><i className="fa-solid fa-store" /></span>
          <span><b>Ver todos los seguros</b><small>Automotriz, mascota, dental y hogar</small></span>
          <i className="fa-solid fa-chevron-right" aria-hidden />
        </button>
      </div>}
      <p className={'hp-pronto sgm-aviso' + (aviso ? ' is-on' : '')} role="status" aria-live="polite"><i className="fa-solid fa-circle-check" />{aviso}</p>
    </div>
  );
}
