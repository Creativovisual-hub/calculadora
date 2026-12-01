import { useEffect, useMemo, useRef, useState } from 'react';
import type { Nav } from '../App';
import { Carrusel as CarruselBanners } from '../ui/Carrusel';
import { useTirar } from '../ui/useTirar';
import { Raspa } from '../ui/Raspa';
import { useCarga, SkVitrina, SkDetalle, SkGrilla, SkCarrusel, SkTitulo } from '../ui/Skeleton';
import { HeaderPublico } from './Home';
import { programarPush, pushDisponible, esIOS, instalada } from '../lib/pushPrueba';
import { BENEFICIOS, CATS, DESTACADOS, MARCAS, MAS_USADOS, REGIONES, SUBCATS, ben, catDe, norm, type Beneficio, type Cat } from '../lib/beneficios';

const A = '/a/ben/';

export type BenCtx = {
  abrir: (id: string) => void;
  historial: string[];
  setHistorial: (h: string[]) => void;
};

/* ---------- piezas ---------- */
function Logo({ b, cls }: { b: Beneficio; cls: string }) {
  if (b.mono) return <span className={cls + ' is-mono'} style={{ background: b.mono.fg }}>{b.mono.t}</span>;
  return <span className={cls}><img src={`${A}${b.logo}`} alt="" /></span>;
}

export function CardBen({ b, onAbrir, ancho }: { b: Beneficio; onAbrir: () => void; ancho?: boolean }) {
  return (
    <button className={'cben' + (ancho ? ' cben--grid' : '')} onClick={onAbrir}>
      <span className="cben__img" style={b.mono ? { background: b.mono.bg } : undefined}>
        {b.img ? <img src={`${A}${b.img}`} alt="" loading="lazy" /> : <span className="cben__wordmark" style={{ color: b.mono!.fg }}>{b.marca}</span>}
        <Logo b={b} cls="cben__logo" />
        {b.sello && <span className="cben__sello">{b.sello}</span>}
      </span>
      <span className="cben__cont">
        <span className="cben__marca">{b.nombre.replace(' · Tecnología', '')}</span>
        <span className="cben__t">{b.titulo}</span>
        <span className="cben__d">{b.desc}</span>
        <span className="cben__esp" />
        <span className="cben__cta">Conocer más <img src={`${A}flecha-azul.svg`} alt="" /></span>
      </span>
    </button>
  );
}

function Titulo({ children, extra }: { children: React.ReactNode; extra?: React.ReactNode }) {
  return (
    <div className="tsec">
      <span className="tsec__acento" />
      <h2>{children}</h2>
      {extra}
    </div>
  );
}

function Dots({ n, on }: { n: number; on: number }) {
  return <div className="bdots" aria-hidden>{Array.from({ length: n }, (_, i) => <i key={i} className={i === on ? 'on' : ''} />)}</div>;
}

function Carrusel({ ids, ctx }: { ids: string[]; ctx: BenCtx }) {
  return <div className="bcar">{ids.map((id) => <CardBen key={id} b={ben(id)} onAbrir={() => ctx.abrir(id)} />)}</div>;
}

const BANNERS = [
  { k: 'CAMPAÑA SALUD', t: 'Chequear tu salud es bienestar', cta: 'Chequéate aquí', foto: 'banner-foto.jpg', id: 'examedi' },
  { k: 'VERANO', t: 'Vuela más lejos este verano', cta: 'Ver vuelos', foto: 'img-jetsmart.jpg', id: 'jetsmart' },
  { k: 'PANORAMAS', t: 'Cine para toda la familia', cta: 'Ver cartelera', foto: 'img-cinemark.jpg', id: 'cinemark' },
  { k: 'TECNOLOGÍA', t: 'Hasta 50% en Samsung', cta: 'Ver productos', foto: 'det-samsung.jpg', id: 'samsung' },
];

function Banners({ ctx }: { ctx: BenCtx }) {
  return (
    <CarruselBanners ancho={341} gap={14} className="vcarr">
      {BANNERS.map((x) => (
        <button key={x.k} className="vbanner" onClick={() => ctx.abrir(x.id)}>
          <div className="vbanner__foto"><img src={`${A}${x.foto}`} alt="" /></div>
          <img className="vbanner__borde" src={`${A}banner-borde.svg`} alt="" />
          <div className="vbanner__txt">
            <span className="vbanner__kicker"><i />{x.k}</span>
            <p className="vbanner__t">{x.t}</p>
            <span className="vbanner__cta">{x.cta} <img src={`${A}flecha-cta.svg`} alt="" /></span>
          </div>
        </button>
      ))}
    </CarruselBanners>
  );
}

function Categorias({ cat, setCat }: { cat: Cat; setCat: (c: Cat) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('.bcat.on');
    if (el && ref.current) ref.current.scrollTo({ left: Math.max(0, el.offsetLeft - 82), behavior: 'smooth' });
  }, [cat]);
  return (
    <div className="bcats" ref={ref} role="tablist" aria-label="Categorías">
      {CATS.map((c) => (
        <button key={c.k} role="tab" aria-selected={cat === c.k} className={'bcat' + (cat === c.k ? ' on' : '')} onClick={() => setCat(c.k)}>
          <span className="bcat__anillo"><span className="bcat__circ"><img src={`${A}cat-${c.k}${cat === c.k ? '-b' : ''}.svg`} alt="" /></span></span>
          <span className="bcat__t">{c.l.map((x) => <span key={x}>{x}</span>)}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------- Filtros (bottom sheet) ---------- */
type Filtro = { region: string; subs: string[] };
function HojaFiltros({ cat, base, filtro, onAplicar, onCerrar }: { cat: Cat; base: Beneficio[]; filtro: Filtro; onAplicar: (f: Filtro) => void; onCerrar: () => void }) {
  const [f, setF] = useState<Filtro>(filtro);
  const subs = SUBCATS[cat] ?? Array.from(new Set(base.map((b) => b.sub).filter(Boolean) as string[]));
  const n = aplicar(base, f).length;
  const algo = !!f.region || f.subs.length > 0;
  return (
    <div className="hf" role="dialog" aria-modal="true" aria-label="Filtrar beneficios" onClick={onCerrar}>
      <div className="hf__hoja" onClick={(e) => e.stopPropagation()}>
        <span className="hf__asa" />
        <div className="hf__cab">
          <div><p className="hf__t">Filtrar beneficios</p><p className="hf__s">Categoría {catDe(cat).t}</p></div>
          <button className="hf__x" aria-label="Cerrar" onClick={onCerrar}><i className="fa-solid fa-xmark" /></button>
        </div>
        <div className="hf__cuerpo">
          <p className="hf__l">Región</p>
          <label className={'hf__sel' + (f.region ? ' is-on' : '')}>
            <i className="fa-solid fa-location-dot" />
            <select value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })} aria-label="Región">
              <option value="">Selecciona una región</option>
              {REGIONES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            <i className="fa-solid fa-chevron-down" />
          </label>
          {subs.length > 0 && <>
            <p className="hf__l">Subcategoría</p>
            <div className="hf__chips">
              {subs.map((s) => {
                const on = f.subs.includes(s);
                return (
                  <button key={s} className={'fchip' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setF({ ...f, subs: on ? f.subs.filter((x) => x !== s) : [...f.subs, s] })}>
                    {on && <i className="fa-solid fa-check" />}{s}
                  </button>
                );
              })}
            </div>
          </>}
        </div>
        <div className="hf__acc">
          <button className="hf__limpiar" disabled={!algo} onClick={() => setF({ region: '', subs: [] })}>Limpiar</button>
          <button className="hf__ver" disabled={n === 0} onClick={() => onAplicar(f)}>{n === 0 ? 'Sin beneficios' : `Ver ${n} beneficio${n === 1 ? '' : 's'}`}</button>
        </div>
      </div>
    </div>
  );
}
const aplicar = (l: Beneficio[], f: Filtro) => l.filter((b) => (!f.region || b.regiones?.includes(f.region)) && (f.subs.length === 0 || (b.sub && f.subs.includes(b.sub))));

/* ---------- Búsqueda ---------- */
function resaltar(t: string, q: string) {
  const i = norm(t).indexOf(norm(q));
  if (!q || i < 0) return t;
  return <>{t.slice(0, i)}<b>{t.slice(i, i + q.length)}</b>{t.slice(i + q.length)}</>;
}
/* Resultados (Enter / Ver todos): busca en todo el beneficio */
function buscar(q: string) {
  const n = norm(q);
  if (!n) return [];
  return BENEFICIOS.filter((b) => [b.nombre, b.marca, b.titulo, b.desc, b.sub ?? '', catDe(b.cat).t].some((x) => norm(x).includes(n)));
}
/* Sugerencias del desplegable: solo por nombre del comercio */
function sugerir(q: string) {
  const n = norm(q);
  if (!n) return [];
  return BENEFICIOS.filter((b) => [b.nombre, b.marca].some((x) => norm(x).includes(n)));
}

/* ---------- Pantalla Beneficios (vitrina pública) ---------- */
/* Prueba aislada: notificación push de un descuento a los 15 s */
function PruebaPush() {
  const [estado, setEstado] = useState<'' | 'enviando' | 'listo' | 'local' | 'error' | 'permiso' | 'instalar'>('');
  const [seg, setSeg] = useState(0);
  useEffect(() => { if (seg <= 0) return; const t = setTimeout(() => setSeg(seg - 1), 1000); return () => clearTimeout(t); }, [seg]);
  const probar = async () => {
    if (!pushDisponible()) { setEstado(esIOS() && !instalada() ? 'instalar' : 'error'); return; }
    setEstado('enviando');
    try {
      const r = await programarPush(ben('jetsmart'), 15);
      setEstado(r === 'servidor' ? 'listo' : 'local'); setSeg(15);
    } catch (e) { setEstado((e as Error).message === 'permiso' ? 'permiso' : 'error'); }
  };
  const msg = {
    '': 'Te llegará un aviso de descuento en 15 segundos. Puedes salir de la app.',
    enviando: 'Preparando el aviso…',
    listo: seg > 0 ? `Llega en ${seg} s. Bloquea el teléfono o sal de la app.` : '¿Te llegó? Tócala para abrir el beneficio.',
    local: seg > 0 ? `Llega en ${seg} s. Mantén la app abierta.` : '¿Te llegó?',
    error: 'No pudimos programar el aviso. Inténtalo de nuevo.',
    permiso: 'Activa las notificaciones para Caja Los Andes en Ajustes.',
    instalar: 'En iPhone, primero agrega la app a tu pantalla de inicio y ábrela desde ahí.',
  }[estado];
  const ocupado = estado === 'enviando' || seg > 0;
  return (
    <div className="ppush">
      <span className="ppush__ico"><i className="fa-regular fa-bell" /></span>
      <div className="ppush__txt"><b>Prueba de notificación</b><span role="status">{msg}</span></div>
      <button className="ppush__btn" disabled={ocupado} onClick={probar}>{seg > 0 ? `${seg} s` : estado === 'enviando' ? '…' : 'Probar'}</button>
    </div>
  );
}

export function Beneficios({ nav, ctx }: { nav: Nav; ctx: BenCtx }) {
  const [cat, setCatS] = useState<Cat>('destacados');
  const [filtro, setFiltro] = useState<Filtro>({ region: '', subs: [] });
  const [hoja, setHoja] = useState(false);
  const [foco, setFoco] = useState(false);
  const [q, setQ] = useState('');
  const [resultado, setResultado] = useState('');
  const [marca, setMarca] = useState(0);
  const scr = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  const setCat = (c: Cat) => { setCatS(c); setFiltro({ region: '', subs: [] }); setResultado(''); };
  const base = resultado ? buscar(resultado) : BENEFICIOS.filter((b) => b.cat === cat);
  const lista = aplicar(base, filtro);
  const nFiltros = (filtro.region ? 1 : 0) + filtro.subs.length;
  const sug = useMemo(() => sugerir(q), [q]);
  const catsSug = useMemo(() => {
    const n = norm(q);
    if (!n) return [] as { t: string; d: string; n: string; c: Cat; sub?: string }[];
    const r: { t: string; d: string; n: string; c: Cat; sub?: string }[] = [];
    CATS.filter((c) => c.k !== 'destacados' && norm(c.t).includes(n)).forEach((c) => r.push({ t: c.t, d: `Ver todos los beneficios de ${c.t.toLowerCase()}`, n: `${BENEFICIOS.filter((x) => x.cat === c.k).length} beneficios`, c: c.k }));
    Object.entries(SUBCATS).forEach(([c, subs]) => subs!.filter((s) => norm(s).includes(n)).forEach((s) =>
      r.push({ t: s, d: `Categoría de ${catDe(c as Cat).t} · ${BENEFICIOS.filter((b) => b.sub === s).length} beneficios`, n: `${catDe(c as Cat).t} · ${BENEFICIOS.filter((b) => b.sub === s).length} beneficios`, c: c as Cat, sub: s })));
    return r.slice(0, 2);
  }, [q]);

  const recordar = (t: string) => ctx.setHistorial([t, ...ctx.historial.filter((h) => norm(h) !== norm(t))].slice(0, 4));
  const cerrarBusqueda = () => { setFoco(false); input.current?.blur(); };
  const verResultados = (t: string) => {
    if (!t.trim()) return;
    recordar(t.trim()); setQ(t.trim()); setResultado(t.trim()); setFiltro({ region: '', subs: [] }); cerrarBusqueda();
    scr.current?.scrollTo({ top: 0 });
  };
  const abrir = (b: Beneficio) => { if (q.trim()) recordar(q.trim()); cerrarBusqueda(); ctx.abrir(b.id); };
  // Skeletons: al entrar (vitrina completa) y al cambiar categoría, búsqueda o filtros (solo la lista)
  const cargando = useCarga(900);
  // Tirar para actualizar (header fijo, velo con spinner sobre toda la app)
  const { desplaza, indicador, velo, vuelta } = useTirar(scr);
  const cargandoLista = useCarga(600, `${cat}|${resultado}|${filtro.region}|${filtro.subs.join()}|${vuelta}`);
  const irCat = (c: Cat, sub?: string) => { cerrarBusqueda(); setQ(''); setCatS(c); setResultado(''); setFiltro({ region: '', subs: sub ? [sub] : [] }); };

  return (
    <div className="screen vben vben--tirar" ref={scr}>
      <HeaderPublico nav={nav} />
      {indicador}
      <div className="vben__cont" style={desplaza}>
        <div className={'bbus' + (foco ? ' is-foco' : '')}>
          <div className="bbus__caja">
            {foco || resultado
              ? <button className="bbus__atras" aria-label="Cerrar búsqueda" onMouseDown={(e) => e.preventDefault()} onClick={() => { cerrarBusqueda(); if (!resultado) setQ(''); else { setResultado(''); setQ(''); } }}><img src={`${A}bus-volver.svg`} alt="" /></button>
              : <img src={`${A}buscar.svg`} alt="" />}
            <input ref={input} value={q} placeholder="Buscar beneficio o categoría" aria-label="Buscar beneficio o categoría" enterKeyHint="search"
              onFocus={() => setFoco(true)} onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') verResultados(q); if (e.key === 'Escape') cerrarBusqueda(); }} />
            {q && <button className="bbus__x" aria-label="Limpiar búsqueda" onMouseDown={(e) => e.preventDefault()} onClick={() => { setQ(''); input.current?.focus(); }}><img src={`${A}bus-limpiar.svg`} alt="" /></button>}
          </div>
          {foco && (
            <div className="bbus__drop" onMouseDown={(e) => e.preventDefault()}>
              {!q.trim() ? (ctx.historial.length ? (
                <>
                  <div className="bdrop__fila"><p className="bdrop__h">Tus últimas búsquedas</p><button className="bdrop__link" onClick={() => ctx.setHistorial([])}>Borrar</button></div>
                  <div className="bdrop__hist">{ctx.historial.map((h) => <button key={h} className="hchip" onClick={() => { setQ(h); input.current?.focus(); }}><i className="fa-regular fa-clock" />{h}</button>)}</div>
                </>
              ) : (
                <>
                  <p className="bdrop__h">¿Qué quieres buscar?</p>
                  <div className="bdrop__tipos">
                    <button className="bdrop__tipo" onClick={() => input.current?.focus()}><b>Beneficios</b><span>Por comercio, ej: Salcobrand o Cinemark</span></button>
                    <button className="bdrop__tipo" onClick={() => input.current?.focus()}><b>Categorías</b><span>Ej: Salud, Viajes o Educación</span></button>
                  </div>
                </>
              )) : sug.length || catsSug.length ? (sug.length > 3 ? (
                /* Muchos resultados · Con títulos */
                <>
                  <p className="bdrop__h">Beneficios ({sug.length})</p>
                  <div className="bdrop__lista">
                    {sug.slice(0, MAX).map((b) => (
                      <button key={b.id} className="bfila" onClick={() => abrir(b)}>
                        <Logo b={b} cls="bfila__logo" />
                        <span className="bfila__txt">
                          <span className="bfila__fila"><span className="bfila__n">{resaltar(b.nombre.replace(' · Tecnología', ''), q.trim())}</span><span className="bfila__det">{b.titulo}</span></span>
                          <span className="bfila__sub">{catDe(b.cat).t}{b.sub ? ` · ${b.sub}` : ''}</span>
                        </span>
                        <img className="bfila__chev" src={`${A}bus-chevron.svg`} alt="" />
                      </button>
                    ))}
                  </div>
                  <button className="bdrop__todos" onClick={() => verResultados(q)}>Ver todos los beneficios ({sug.length}) <i className="fa-solid fa-chevron-right" /></button>
                  {catsSug.length > 0 && <>
                    <span className="bdrop__div" />
                    <p className="bdrop__h">Categorías ({catsSug.length})</p>
                    <div className="bdrop__lista">
                      {catsSug.map((c) => (
                        <button key={c.t} className="bfila" onClick={() => irCat(c.c, c.sub)}>
                          <span className="bfila__cat"><img src={`${A}bus-cat.svg`} alt="" /></span>
                          <span className="bfila__txt"><span className="bfila__n">{resaltar(c.t, q.trim())}</span><span className="bfila__sub">{c.n}</span></span>
                          <img className="bfila__chev" src={`${A}bus-chevron.svg`} alt="" />
                        </button>
                      ))}
                    </div>
                  </>}
                </>
              ) : (
                /* Escribiendo */
                <>
                  {sug.length > 0 && <>
                    <p className="bdrop__h">Beneficios</p>
                    <div className="bdrop__lista">
                      {sug.map((b) => (
                        <button key={b.id} className="bfila bfila--simple" onClick={() => abrir(b)}><Logo b={b} cls="bfila__logo" /><span className="bfila__n">{resaltar(b.nombre.replace(' · Tecnología', ''), q.trim())}</span></button>
                      ))}
                    </div>
                  </>}
                  {sug.length > 0 && catsSug.length > 0 && <span className="bdrop__div" />}
                  {catsSug.length > 0 && <>
                    <p className="bdrop__h">Categorías</p>
                    <div className="bdrop__lista">
                      {catsSug.map((c) => (
                        <button key={c.t} className="bfila bfila--simple" onClick={() => irCat(c.c, c.sub)}>
                          <img className="bfila__icat" src={`${A}cat-${c.c}.svg`} alt="" />
                          <span className="bfila__txt"><span className="bfila__n">{resaltar(c.t, q.trim())}</span><span className="bfila__sub">{c.d}</span></span>
                        </button>
                      ))}
                    </div>
                  </>}
                </>
              )) : (
                /* Sin resultados */
                <>
                  <div className="bdrop__vacio">
                    <span className="bdrop__lupa"><i className="fa-solid fa-magnifying-glass" /></span>
                    <div><b>No encontramos beneficios para “{q.trim()}”</b><span>Revisa cómo lo escribiste o prueba con el nombre de una tienda o categoría.</span></div>
                  </div>
                  <p className="bdrop__h">Busca por categoría</p>
                  <div className="bdrop__hist">
                    {(['salud', 'viaje', 'panoramas', 'crecer', 'gastos'] as Cat[]).map((c) => (
                      <button key={c} className="hchip hchip--cat" onClick={() => irCat(c)}><img src={`${A}cat-${c}.svg`} alt="" />{catDe(c).t}</button>
                    ))}
                  </div>
                  <button className="bdrop__todos" onClick={() => irCat('destacados')}>Ver todos los beneficios <i className="fa-solid fa-chevron-right" /></button>
                </>
              )}
            </div>
          )}
        </div>
        {foco && <div className="bbus__velo" onClick={cerrarBusqueda} />}
        {!cargando && !resultado && <PruebaPush />}

        {cargando ? <SkVitrina /> : resultado ? (
          <section className="bsec">
            <Titulo extra={<BotonFiltros n={nFiltros} onClick={() => setHoja(true)} />}>Resultados para “{resultado}”</Titulo>
            <Chips filtro={filtro} setFiltro={setFiltro} />
            {cargandoLista ? <SkGrilla /> : <>
              <p className="bcount"><b>{lista.length}</b> beneficio{lista.length === 1 ? '' : 's'} encontrado{lista.length === 1 ? '' : 's'}</p>
              <Grilla key={cat + resultado + nFiltros} lista={lista} ctx={ctx} conFiltros={nFiltros > 0} onVacio={() => setFiltro({ region: '', subs: [] })} />
            </>}
          </section>
        ) : (<>
          <Banners key={vuelta} ctx={ctx} />
          <Categorias cat={cat} setCat={setCat} />
          {cat === 'destacados' ? (<>
            <Titulo>Marcas destacadas</Titulo>
            <div className="bmarcas" onScroll={(e) => { const el = e.currentTarget; setMarca(Math.min(3, Math.round(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth) * 3))); }}>
              {MARCAS.map((m) => (
                <button key={m.id} className="bmarca" onClick={() => ctx.abrir(m.id)}>
                  <span className="bmarca__logo"><img src={`${A}${m.logo}`} alt="" /></span>
                  <b>{m.t}</b><span>{m.m}</span>
                </button>
              ))}
            </div>
            <Dots n={4} on={marca} />
            <div style={{ height: 12 }} />
            {cargandoLista ? <><SkTitulo /><SkCarrusel /></> : <>
              <Titulo>Beneficios destacados</Titulo>
              <Carrusel ids={DESTACADOS} ctx={ctx} />
              <Titulo>Lo más usados</Titulo>
              <Carrusel ids={MAS_USADOS} ctx={ctx} />
            </>}
          </>) : (
            <section className="bsec">
              <Titulo extra={<BotonFiltros n={nFiltros} onClick={() => setHoja(true)} />}>Beneficios de {catDe(cat).t.toLowerCase()}</Titulo>
              <Chips filtro={filtro} setFiltro={setFiltro} />
              {cargandoLista ? <SkGrilla /> : <>
                {nFiltros > 0 && <p className="bcount">{lista.length} beneficio{lista.length === 1 ? '' : 's'} encontrado{lista.length === 1 ? '' : 's'}</p>}
                <Grilla key={cat + resultado + nFiltros} lista={lista} ctx={ctx} conFiltros={nFiltros > 0} onVacio={() => setFiltro({ region: '', subs: [] })} />
              </>}
              {!cargandoLista && lista.length > 4 && (
                <button className="barriba" onClick={() => scr.current?.scrollTo({ top: 0, behavior: 'smooth' })}>
                  <span><img src={`${A}flecha-arriba.svg`} alt="" /></span>Volver arriba
                </button>
              )}
            </section>
          )}
        </>)}
      </div>
      {velo}
      {hoja && <HojaFiltros cat={resultado ? 'salud' : cat} base={base} filtro={filtro} onCerrar={() => setHoja(false)} onAplicar={(f) => { setFiltro(f); setHoja(false); }} />}
    </div>
  );
}

function BotonFiltros({ n, onClick }: { n: number; onClick: () => void }) {
  return (
    <button className={'bfiltros' + (n ? ' on' : '')} onClick={onClick}>
      <img src={`${A}${n ? 'filtros-b' : 'filtros'}.svg`} alt="" />Filtros{n > 0 && <b>{n}</b>}
    </button>
  );
}
function Chips({ filtro, setFiltro }: { filtro: Filtro; setFiltro: (f: Filtro) => void }) {
  if (!filtro.region && !filtro.subs.length) return null;
  return (
    <div className="bchips">
      {filtro.subs.map((s) => <button key={s} className="bchip" aria-label={`Quitar filtro ${s}`} onClick={() => setFiltro({ ...filtro, subs: filtro.subs.filter((x) => x !== s) })}>{s}<i className="fa-solid fa-xmark" /></button>)}
      {filtro.region && <button className="bchip" aria-label={`Quitar filtro ${filtro.region}`} onClick={() => setFiltro({ ...filtro, region: '' })}>{filtro.region}<i className="fa-solid fa-xmark" /></button>}
    </div>
  );
}
const MAX = 10;
function Grilla({ lista, ctx, onVacio, conFiltros }: { lista: Beneficio[]; ctx: BenCtx; onVacio: () => void; conFiltros: boolean }) {
  const [todos, setTodos] = useState(false);
  if (!lista.length) return (
    <div className="bvacio">
      <span className="bdrop__lupa"><i className="fa-solid fa-magnifying-glass" /></span>
      {conFiltros ? <>
        <p className="bvacio__t">No hay beneficios con esos filtros</p>
        <button className="btn-texto btn-texto--sm" onClick={onVacio}>Limpiar filtros</button>
      </> : <>
        <p className="bvacio__t">Pronto sumaremos beneficios aquí</p>
        <p className="bvacio__d">Mientras tanto, revisa las otras categorías.</p>
      </>}
    </div>
  );
  const ver = todos ? lista : lista.slice(0, MAX);
  return (
    <>
      <div className="bgrid">{ver.map((b) => <CardBen key={b.id} b={b} ancho onAbrir={() => ctx.abrir(b.id)} />)}</div>
      {!todos && lista.length > MAX && <button className="bvertodos" onClick={() => setTodos(true)}>Ver todos ({lista.length}) <i className="fa-solid fa-chevron-down" /></button>}
    </>
  );
}

/* ---------- Detalle de beneficio ---------- */
export function DetalleBeneficio({ nav, id, sesion, ctx, onObtener }: { nav: Nav; id: string; sesion: boolean; ctx: BenCtx; onObtener: () => void }) {
  const b = ben(id);
  const [abierto, setAbierto] = useState<number>(0);
  const [copiado, setCopiado] = useState(false);
  const [revelado, setRevelado] = useState(false);
  const como = useRef<HTMLDivElement>(null);
  const codigo = `CLA-${b.marca.slice(0, 4).toUpperCase().replace(/[^A-Z]/g, 'X')}-4821`;
  const cargando = useCarga(700);
  const relacionados = BENEFICIOS.filter((x) => x.id !== id && x.img && (x.cat === b.cat || DESTACADOS.includes(x.id))).slice(0, 5).map((x) => x.id);
  return (
    <div className="screen vben">
      <HeaderPublico nav={nav} />
      {cargando ? <SkDetalle /> : <div className="dben">
        <button className="dben__volver" onClick={nav.back}><i className="fa-solid fa-chevron-left" /> Volver</button>
        <div className="dben__img">
          {b.img ? <img src={`${A}${b.img}`} alt="" /> : <span className="cben__wordmark" style={{ color: b.mono!.fg, background: b.mono!.bg }}>{b.marca}</span>}
          <Logo b={b} cls="dben__logo" />
        </div>
        <p className="dben__kicker">{b.nombre}</p>
        <h1 className="dben__t">{b.titulo}</h1>
        <p className="dben__d">{b.desc}</p>
        <div className="dben__cajas">
          <div><span><i className="fa-solid fa-user-group" />Para</span><b>Trabajadores y pensionados</b></div>
          <div><span><i className="fa-solid fa-store" />Dónde</span><b>{b.donde}</b></div>
          <div><span><i className="fa-regular fa-calendar" />Vigencia</span><b>Hasta {b.vigencia}</b></div>
        </div>
        {b.tipo === 'online' && sesion ? (
          <div className="dben__codigo" role="status">
            <p className="dben__codigo-l"><i className="fa-solid fa-circle-check" /> Tu beneficio está listo, María</p>
            <Raspa onRevelado={() => setRevelado(true)}>
              <div className="dben__codigo-c"><span>{codigo}</span>
                <button tabIndex={revelado ? 0 : -1} onClick={() => { navigator.clipboard?.writeText(codigo).catch(() => {}); setCopiado(true); setTimeout(() => setCopiado(false), 1600); }}>{copiado ? <><i className="fa-solid fa-check" /> Copiado</> : <><i className="fa-regular fa-copy" /> Copiar</>}</button>
              </div>
            </Raspa>
            <p className="dben__codigo-n">{revelado ? `Úsalo al pagar en la tienda online de ${b.marca}.` : 'Raspa con tu dedo para descubrir tu código.'}</p>
          </div>
        ) : (
          <button className="btn-primario dben__cta" onClick={() => {
            if (b.tipo === 'online') { onObtener(); return; }
            setAbierto(1); setTimeout(() => como.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
          }}>{b.tipo === 'online' ? 'Obtener beneficio' : 'Cómo obtener'}</button>
        )}
        <h2 className="dben__h2">Conoce el detalle</h2>
        {[
          { t: 'Qué incluye', c: <ul>{b.incluye.map((x) => <li key={x}>{x}</li>)}</ul> },
          { t: '¿Cómo obtenerlo?', c: <ul>{b.como.map((x) => <li key={x}>{x}</li>)}</ul> },
          { t: 'Condiciones de uso', c: <ul>{b.condiciones.map((x) => <li key={x}>{x}</li>)}</ul> },
        ].map((a, i) => (
          <div key={a.t} ref={i === 1 ? como : undefined} className={'acor' + (abierto === i ? ' on' : '')}>
            <button className="acor__cab" aria-expanded={abierto === i} onClick={() => setAbierto(abierto === i ? -1 : i)}>{a.t}<i className="fa-solid fa-chevron-down" /></button>
            {abierto === i && <div className="acor__c">{a.c}</div>}
          </div>
        ))}
        <h2 className="dben__h2">Otros beneficios relacionados</h2>
        <Carrusel ids={relacionados} ctx={ctx} />
      </div>}
    </div>
  );
}
