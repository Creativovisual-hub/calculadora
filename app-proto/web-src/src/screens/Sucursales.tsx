import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Nav } from '../App';

const S = '/a/suc/';

type Suc = { id: string; nombre: string; comuna: string; dir: string; chip: string; lat: number; lng: number; h1: string; h2: string };
const H1 = '09:00 – 13:45 · 15:00 – 16:45', H2 = '09:00 – 13:30';
const SUCURSALES: Suc[] = [
  { id: 'provi', nombre: 'Providencia', comuna: 'Providencia', dir: 'Av. Providencia N° 1760, local 4', chip: 'Abierta hasta 16:45', lat: -33.4249, lng: -70.6118, h1: H1, h2: H2 },
  { id: 'condes', nombre: 'Las Condes', comuna: 'Las Condes', dir: 'Av. Apoquindo N° 3000, piso 1', chip: 'Abierta hasta 16:45', lat: -33.4163, lng: -70.5953, h1: H1, h2: H2 },
  { id: 'nunoa', nombre: 'Ñuñoa', comuna: 'Ñuñoa', dir: 'Av. Irarrázaval N° 3450', chip: 'Abre a las 15:00', lat: -33.4552, lng: -70.5990, h1: H1, h2: H2 },
  { id: 'centro', nombre: 'Santiago Centro', comuna: 'Santiago', dir: 'Huérfanos N° 1160, piso 2', chip: 'Abierta hasta 16:45', lat: -33.4386, lng: -70.6530, h1: H1, h2: H2 },
  { id: 'oeste', nombre: 'Mall Plaza Oeste', comuna: 'Cerrillos', dir: 'Av. Américo Vespucio N° 1501, centro comercial', chip: 'Abre a las 15:00', lat: -33.5166, lng: -70.7163, h1: H1, h2: H2 },
  { id: 'vespucio', nombre: 'Mall Plaza Vespucio', comuna: 'La Florida', dir: 'Av. Vicuña Mackenna N° 7110, nivel 1', chip: 'Abre a las 15:00', lat: -33.5189, lng: -70.5987, h1: '10:00 – 14:00 · 15:00 – 18:00', h2: '10:00 – 14:00' },
  { id: 'maipu', nombre: 'Maipú', comuna: 'Maipú', dir: 'Av. Pajaritos N° 2045', chip: 'Abierta hasta 16:45', lat: -33.5098, lng: -70.7569, h1: H1, h2: H2 },
  { id: 'pmontt', nombre: 'Puerto Montt II', comuna: 'Puerto Montt', dir: 'Av. Diego Portales N° 920', chip: 'Abre a las 15:00', lat: -41.4690, lng: -72.9405, h1: H1, h2: H2 },
];
/* Ubicación simulada de la persona (Providencia) */
const YO: [number, number] = [-33.4262, -70.6167];
/* Mapa ilustrado de ejemplo (public/a/suc/mapa-ilustrado.svg): 2000 × 1600 px sobre este recuadro de Santiago */
const MW = 2000, MH = 1600, LAT0 = -33.395, LAT1 = -33.545, LNG0 = -70.790, LNG1 = -70.560;
const enMapa = (lat: number, lng: number) => lat <= LAT0 && lat >= LAT1 && lng >= LNG0 && lng <= LNG1;
/* lat/lng real → coordenada del dibujo (CRS.Simple: y crece hacia arriba) */
const pt = (lat: number, lng: number): [number, number] => [MH - ((LAT0 - lat) / (LAT0 - LAT1)) * MH, ((lng - LNG0) / (LNG1 - LNG0)) * MW];
const metros = (s: Suc) => {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (s.lat - YO[0]) * r, dLng = (s.lng - YO[1]) * r;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(YO[0] * r) * Math.cos(s.lat * r) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)) / 10) * 10;
};

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const dist = (m: number) => (m < 1000 ? `${m} m` : `${(m / 1000).toLocaleString('es-CL', { maximumFractionDigits: 1 })} km`);

type Fase = 'permiso' | 'cargando' | 'sinPermiso' | 'listo';

export function Sucursales({ nav }: { nav: Nav }) {
  const [fase, setFase] = useState<Fase>('permiso');
  const [ubic, setUbic] = useState(false);
  const [vista, setVista] = useState<'mapa' | 'lista'>('mapa');
  const [q, setQ] = useState('');
  const [foco, setFoco] = useState(false);
  const [detalle, setDetalle] = useState<Suc | null>(null);
  // Hoja inferior del mapa: baja (mapa completo) · media (por defecto) · alta. Se arrastra desde el asa.
  const [nivel, setNivel] = useState<'baja' | 'media' | 'alta'>('media');
  const [arrastre, setArrastre] = useState<number | null>(null);
  const zona = useRef<HTMLDivElement>(null);
  const ini = useRef<{ y: number; h: number } | null>(null);
  const hoja = useRef<HTMLDivElement>(null);
  // Mínimo: se ven el título y el buscador justo sobre la barra de navegación
  const minima = () => {
    const z = zona.current, cab = hoja.current?.querySelector<HTMLElement>('.hoja-suc__cab'), barra = document.querySelector<HTMLElement>('.navbar');
    if (!z || !cab) return 190;
    const tapa = barra ? Math.max(0, z.getBoundingClientRect().bottom - barra.getBoundingClientRect().top) : 0;
    return Math.round(cab.offsetTop + cab.offsetHeight + 12 + tapa);
  };
  const alturas = () => { const z = zona.current?.clientHeight ?? 700; const alta = z - 72, baja = Math.min(minima(), alta - 160); return { baja, media: Math.min(alta - 60, Math.max(Math.round(z * 0.46), baja + 100)), alta }; };
  const hojaAlta = nivel === 'alta';
  const setHojaAlta = (v: boolean) => setNivel(v ? 'alta' : 'media');
  const asa = {
    onPointerDown: (e: React.PointerEvent) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); ini.current = { y: e.clientY, h: alturas()[nivel] }; },
    onPointerMove: (e: React.PointerEvent) => { if (!ini.current) return; const a = alturas(); setArrastre(Math.min(a.alta, Math.max(a.baja, ini.current.h - (e.clientY - ini.current.y)))); },
    onPointerUp: (e: React.PointerEvent) => {
      const s0 = ini.current; ini.current = null; if (!s0) return;
      const a = alturas(); const h = arrastre ?? s0.h; setArrastre(null);
      if (Math.abs(e.clientY - s0.y) < 6) { setNivel(nivel === 'media' ? 'baja' : nivel === 'baja' ? 'media' : 'media'); return; }
      const cerca = (Object.keys(a) as ('baja' | 'media' | 'alta')[]).reduce((m, k) => (Math.abs(a[k] - h) < Math.abs(a[m] - h) ? k : m), 'media' as 'baja' | 'media' | 'alta');
      setNivel(cerca);
    },
  };
  const [centrar, setCentrar] = useState(0);
  // Arrastre de la hoja (además del asa):
  // · Desde el título o el buscador: arrastrar sube o baja la hoja directamente.
  // · En el listado: deslizar hace scroll normal; mantener presionado ~0,35 s «agarra» la hoja y al mover el dedo sube o baja.
  const [agarrada, setAgarrada] = useState(false);
  const est = useRef({ nivel, vista, fase }); est.current = { nivel, vista, fase };
  useEffect(() => {
    const el = hoja.current; if (!el) return;
    type N = 'baja' | 'media' | 'alta';
    let y0 = 0, x0 = 0, h0 = 0, h = 0, ult = 0, tUlt = 0, vel = 0, timer = 0;
    let modo: 'nada' | 'directo' | 'espera' | 'agarrada' | 'hoja' = 'nada';
    const soltarAgarre = () => { window.clearTimeout(timer); setAgarrada(false); };
    // Tras agarrar la hoja, el «click» que genera el navegador al soltar no debe abrir la sucursal de abajo
    const anularClick = () => { const f = (e: Event) => { e.stopPropagation(); e.preventDefault(); }; el.addEventListener('click', f, { capture: true, once: true }); window.setTimeout(() => el.removeEventListener('click', f, { capture: true }), 400); };
    const ini = (e: TouchEvent) => {
      const s = est.current;
      if (s.vista !== 'mapa' || s.fase !== 'listo' || e.touches.length !== 1 || (e.target as HTMLElement).closest('.hoja-suc__asa')) { modo = 'nada'; return; }
      y0 = ult = e.touches[0].clientY; x0 = e.touches[0].clientX; tUlt = e.timeStamp; vel = 0; h0 = h = alturas()[s.nivel];
      if ((e.target as HTMLElement).closest('.hoja-suc__cont')) {
        modo = 'espera';
        timer = window.setTimeout(() => { if (modo !== 'espera') return; modo = 'agarrada'; setAgarrada(true); navigator.vibrate?.(10); }, 350);
      } else modo = 'directo';
    };
    const mover = (e: TouchEvent) => {
      if (modo === 'nada') return;
      const y = e.touches[0].clientY, x = e.touches[0].clientX;
      if (modo === 'espera') { if (Math.abs(y - y0) > 8 || Math.abs(x - x0) > 8) { window.clearTimeout(timer); modo = 'nada'; } return; }
      if (modo === 'agarrada') { e.preventDefault(); if (Math.abs(y - y0) < 3) return; modo = 'hoja'; y0 = y; }
      if (modo === 'directo') { if (Math.abs(y - y0) < 8) return; modo = 'hoja'; y0 = y; (document.activeElement as HTMLElement | null)?.blur?.(); }
      e.preventDefault();
      const a = alturas(); h = Math.min(a.alta, Math.max(a.baja, h0 - (y - y0))); setArrastre(h);
      const dt = e.timeStamp - tUlt; if (dt > 0) vel = (y - ult) / dt; ult = y; tUlt = e.timeStamp;
    };
    const fin = () => {
      const m = modo; modo = 'nada'; soltarAgarre();
      if (m === 'agarrada') { anularClick(); return; }
      if (m !== 'hoja') return;
      anularClick();
      const a = alturas(); const orden: N[] = ['baja', 'media', 'alta'];
      let k: N;
      if (vel > 0.4) k = [...orden].reverse().find((n) => a[n] < h - 4) ?? 'baja';
      else if (vel < -0.4) k = orden.find((n) => a[n] > h + 4) ?? 'alta';
      else k = orden.reduce((mm, n) => (Math.abs(a[n] - h) < Math.abs(a[mm] - h) ? n : mm), 'media' as N);
      setArrastre(null); setNivel(k);
    };
    // Mantener presionado no debe abrir el menú contextual ni seleccionar texto
    const menu = (e: Event) => { if (modo === 'agarrada' || modo === 'hoja') e.preventDefault(); };
    el.addEventListener('touchstart', ini, { passive: true });
    el.addEventListener('touchmove', mover, { passive: false });
    el.addEventListener('touchend', fin); el.addEventListener('touchcancel', fin);
    el.addEventListener('contextmenu', menu);
    return () => { soltarAgarre(); el.removeEventListener('touchstart', ini); el.removeEventListener('touchmove', mover); el.removeEventListener('touchend', fin); el.removeEventListener('touchcancel', fin); el.removeEventListener('contextmenu', menu); };
  }, [fase, vista]);

  useEffect(() => { nav.barra(fase !== 'sinPermiso'); return () => nav.barra(true); }, [fase]);
  useEffect(() => {
    if (fase !== 'cargando') return;
    const t = setTimeout(() => setFase('listo'), 1400);
    return () => clearTimeout(t);
  }, [fase]);

  const permitir = () => { setUbic(true); setFase('cargando'); };
  const resultados = useMemo(() => {
    const n = norm(q);
    const l = n ? SUCURSALES.filter((s) => norm(s.nombre).includes(n) || norm(s.comuna).includes(n)) : SUCURSALES;
    return ubic ? [...l].sort((a, b) => metros(a) - metros(b)) : [...l].sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [q, ubic]);
  const sugerencias = foco && q.trim() ? resultados.slice(0, 4) : [];

  const mostrarMapa = fase === 'permiso' || fase === 'sinPermiso' || (fase === 'listo' && vista === 'mapa');

  return (
    <div className="screen suc">
      <header className="suc__hdr">
        <button className="suc__back" aria-label="Volver" onClick={nav.back}><i className="fa-solid fa-arrow-left" /></button>
        <h1>Sucursales</h1>
        <span className="suc__back" />
      </header>

      {fase === 'cargando' ? <Esqueleto /> : (
        <div className="suc__zona" ref={zona}>
          {mostrarMapa && (
            <Mapa ubic={fase === 'listo' && ubic} pins={fase === 'listo'} centrar={centrar} onPin={setDetalle} onTocar={() => { if (fase === 'listo' && vista === 'mapa' && nivel === 'alta') setNivel('media'); }} />
          )}

          <div className="suc__ctrl">
            <div className="seg2" role="tablist" aria-label="Vista">
              <button role="tab" aria-selected={vista === 'mapa'} className={vista === 'mapa' ? 'on' : ''} onClick={() => { setVista('mapa'); setHojaAlta(false); }}>Mapa</button>
              <button role="tab" aria-selected={vista === 'lista'} className={vista === 'lista' ? 'on' : ''} onClick={() => { setVista('lista'); if (fase !== 'listo') setFase('listo'); }}>Lista</button>
            </div>
            {mostrarMapa && (
              <button className="suc__centrar" aria-label="Centrar en mi ubicación" onClick={() => (ubic ? setCentrar((c) => c + 1) : setFase('sinPermiso'))}>
                <i className="fa-solid fa-location-crosshairs" />
              </button>
            )}
          </div>

          {fase === 'sinPermiso' ? (
            <div className="hoja-ub">
              <span className="hoja-ub__asa" />
              <PictoUbicacion />
              <p className="hoja-ub__t">Activa tu ubicación</p>
              <p className="hoja-ub__d">Para mostrarte las sucursales más cercanas, habilita el permiso de ubicación en la configuración de tu teléfono.</p>
              <button className="btn-primario" onClick={permitir}>Ir a Configuración</button>
              <button className="btn-texto" onClick={() => { setVista('lista'); setFase('listo'); }}>Continuar sin ubicación</button>
            </div>
          ) : (
            <div ref={hoja} className={'hoja-suc' + (vista === 'lista' && fase === 'listo' ? ' is-lista' : ` is-${nivel}`) + (fase === 'permiso' ? ' is-permiso' : '') + (arrastre !== null ? ' is-arrastre' : '') + (agarrada ? ' is-agarrada' : '')}
              style={vista === 'mapa' && fase !== 'permiso' ? { height: arrastre ?? alturas()[nivel] } : undefined}>
              {vista === 'mapa' && <button className="hoja-suc__asa" aria-label={nivel === 'baja' ? 'Subir listado' : 'Bajar listado para ver el mapa'} {...asa}><i /></button>}
              <div className="hoja-suc__cab">
                <p className="hoja-suc__t">{ubic && vista === 'mapa' ? 'Sucursales cerca de ti' : 'Sucursales'}</p>
                <div className="buscar">
                  <div className={'buscar__caja' + (foco ? ' is-foco' : '')}>
                    <i className="fa-solid fa-magnifying-glass" />
                    <input
                      value={q} placeholder="Buscar sucursal o comuna" aria-label="Buscar sucursal o comuna" enterKeyHint="search"
                      onChange={(e) => setQ(e.target.value)}
                      onFocus={() => { setFoco(true); if (vista === 'mapa') setHojaAlta(true); }}
                      onBlur={() => setTimeout(() => setFoco(false), 120)}
                      onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                    />
                    {q && <button className="buscar__x" aria-label="Borrar búsqueda" onMouseDown={(e) => e.preventDefault()} onClick={() => setQ('')}><i className="fa-solid fa-xmark" /></button>}
                  </div>
                  {sugerencias.length > 0 && (
                    <ul className="buscar__lista" role="listbox">
                      {sugerencias.map((s) => (
                        <li key={s.id} role="option" aria-selected={false}>
                          <button onMouseDown={(e) => e.preventDefault()} onClick={() => { setQ(s.nombre); (document.activeElement as HTMLElement)?.blur(); }}>{s.nombre}</button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              <div className="hoja-suc__cont">
                {resultados.length === 0 ? (
                  <div className="vacio">
                    <div className="vacio__picto"><img src={`${S}sin-resultados.svg`} alt="" /></div>
                    <p className="vacio__t">Sin resultados para esta búsqueda</p>
                    <p className="vacio__d">Intenta con otra comuna o sucursal</p>
                  </div>
                ) : resultados.map((s) => <Card key={s.id} s={s} ubic={ubic} onAbrir={() => setDetalle(s)} />)}
              </div>
            </div>
          )}
        </div>
      )}


      {fase === 'permiso' && <PermisoSistema onPermitir={permitir} onNegar={() => setFase('sinPermiso')} />}
      {detalle && <Detalle s={detalle} onCerrar={() => setDetalle(null)} />}
    </div>
  );
}

/* Mapa ilustrado de ejemplo: se arrastra, se acerca con los dedos y cada pin abre su sucursal */
function Mapa({ ubic, pins, centrar, onPin, onTocar }: { ubic: boolean; pins: boolean; centrar: number; onPin: (s: Suc) => void; onTocar?: () => void }) {
  const div = useRef<HTMLDivElement>(null);
  const mapa = useRef<L.Map | null>(null);
  const capa = useRef<L.LayerGroup | null>(null);
  const alPin = useRef(onPin); alPin.current = onPin;
  const alTocar = useRef(onTocar); alTocar.current = onTocar;
  useEffect(() => {
    const limites = L.latLngBounds([0, 0], [MH, MW]);
    const m = L.map(div.current!, {
      crs: L.CRS.Simple, zoomControl: false, attributionControl: false, minZoom: -1.75, maxZoom: 1, zoomSnap: 0.25,
      maxBounds: limites.pad(0.02), maxBoundsViscosity: 1, center: pt(-33.455, -70.655), zoom: -1,
    });
    L.imageOverlay(`${S}mapa-ilustrado.svg`, limites).addTo(m);
    capa.current = L.layerGroup().addTo(m);
    mapa.current = m;
    // Tocar o mover el mapa deja la hoja a media altura si estaba arriba (los pines no cuentan)
    m.on('click dragstart', () => alTocar.current?.());
    // La pantalla entra con una transición: se recalcula el tamaño cuando ya está en su lugar
    const t = setTimeout(() => m.invalidateSize(), 450);
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(div.current!);
    return () => { clearTimeout(t); ro.disconnect(); m.remove(); mapa.current = null; };
  }, []);
  useEffect(() => {
    const m = mapa.current, g = capa.current; if (!m || !g) return;
    g.clearLayers();
    if (pins) SUCURSALES.filter((s) => enMapa(s.lat, s.lng)).forEach((s, i) => {
      L.marker(pt(s.lat, s.lng), {
        title: s.nombre, keyboard: true, riseOnHover: true,
        icon: L.divIcon({ className: 'lpin', html: `<span style="animation-delay:${i * 60}ms"><img src="${S}isotype.svg" alt=""></span>`, iconSize: [40, 40], iconAnchor: [20, 20] }),
      }).on('click', () => alPin.current(s)).addTo(g);
    });
    if (ubic) {
      L.marker(pt(...YO), { interactive: false, icon: L.divIcon({ className: 'lyo', html: '<span></span>', iconSize: [18, 18], iconAnchor: [9, 9] }) }).addTo(g);
      // La hoja tapa la mitad de abajo: se centra un poco más al sur para que tu punto quede arriba
      m.flyTo(pt(YO[0] - 0.02, YO[1] + 0.006), -1, { duration: 0.8 });
    }
  }, [pins, ubic]);
  useEffect(() => { if (centrar && mapa.current) mapa.current.flyTo(pt(YO[0] - 0.01, YO[1]), 0, { duration: 0.7 }); }, [centrar]);
  return <div className="suc__mapa" ref={div} role="application" aria-label="Mapa de sucursales. Arrastra para moverlo y pellizca para acercarlo." />;
}

function Card({ s, ubic, onAbrir }: { s: Suc; ubic: boolean; onAbrir: () => void }) {
  return (
    <button className="csuc" onClick={onAbrir}>
      <span className="csuc__cab">
        <img src={`${S}ubicacion.svg`} alt="" />
        <span className="csuc__n">{s.nombre}</span>
        <span className="csuc__chip">{s.chip}</span>
      </span>
      <span className="csuc__dir">
        <span>{s.dir}</span>
        {ubic && <b>{dist(metros(s))}</b>}
      </span>
      <span className="csuc__div" />
      <span className="csuc__ver">
        <img src={`${S}reloj.svg`} alt="" />
        <span>Ver horarios</span>
        <img src={`${S}chevron.svg`} alt="" />
      </span>
    </button>
  );
}

function Detalle({ s, onCerrar }: { s: Suc; onCerrar: () => void }) {
  const [toast, setToast] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <div className="modal-suc" role="dialog" aria-modal="true" aria-label={s.nombre} onClick={onCerrar}>
      <div className="dsuc" onClick={(e) => e.stopPropagation()}>
        <div className="dsuc__cab">
          <img src={`${S}ubicacion.svg`} alt="" />
          <p className="csuc__n">{s.nombre}</p>
          <button ref={ref} className="dsuc__x" aria-label="Cerrar" onClick={onCerrar}><img src={`${S}cerrar.svg`} alt="" /></button>
        </div>
        <p className="dsuc__dir">{s.dir}</p>
        <div className="dsuc__hor">
          <p className="dsuc__ht"><img src={`${S}reloj.svg`} alt="" />Horario de atención</p>
          <div className="dsuc__fila"><b>Lun – jue</b><span>{s.h1}</span></div>
          <div className="dsuc__fila"><b>Vie</b><span>{s.h2}</span></div>
        </div>
        <span className="csuc__div" />
        <div className="dsuc__acc">
          <button className="dsuc__ag" onClick={() => { setToast(true); setTimeout(() => setToast(false), 1800); }}><img src={`${S}agendar.svg`} alt="" />Agendar</button>
          <a className="dsuc__ir" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Caja Los Andes ' + s.dir + ', ' + s.comuna)}`} target="_blank" rel="noreferrer">
            <img src={`${S}llegar.svg`} alt="" />Cómo llegar
          </a>
        </div>
        {toast && <p className="dsuc__toast" role="status">Pronto podrás agendar desde aquí.</p>}
      </div>
    </div>
  );
}

/* Diálogo del sistema (iOS) pidiendo ubicación */
function PermisoSistema({ onPermitir, onNegar }: { onPermitir: () => void; onNegar: () => void }) {
  return (
    <div className="perm" role="dialog" aria-modal="true" aria-label="Permiso de ubicación">
      <div className="perm__caja">
        <span className="perm__app"><i className="fa-solid fa-location-arrow" /></span>
        <p className="perm__t">¿Permitir que «Caja Los Andes» use tu ubicación?</p>
        <p className="perm__d">La usamos para ubicarte en el mapa y mostrarte las sucursales más cercanas.</p>
        <div className="perm__mapa">
          <img src={`${S}mapa.jpg`} alt="" />
          <span className="perm__precisa"><i className="fa-solid fa-location-arrow" /> Precisa: sí</span>
          <span className="perm__punto" />
        </div>
        <button onClick={onPermitir}>Permitir una vez</button>
        <button onClick={onPermitir}>Permitir al usar la app</button>
        <button onClick={onNegar}>No permitir</button>
      </div>
    </div>
  );
}

function Esqueleto() {
  return (
    <div className="suc__zona esq" aria-busy="true" aria-label="Cargando sucursales">
      <div className="esq__mapa" />
      <div className="esq__hoja">
        <span className="esq__asa" />
        <i style={{ width: 196, height: 20 }} />
        <i style={{ height: 48 }} />
        <i style={{ height: 120 }} />
        <i style={{ height: 120 }} />
      </div>
    </div>
  );
}

/* Pictograma/Trámites y app/activar-ubicacion (animación: blink en acento) */
function PictoUbicacion() {
  return (
    <div className="pu" aria-hidden>
      <div className="pu__v" style={{ inset: '9.38% 34.38% 9.38% 21.88%' }}><div className="pu__pad" style={{ inset: '-1.68% -3.13%' }}><img src={`${S}ub-t1.svg`} alt="" /></div></div>
      <div className="pu__v" style={{ inset: '17.19% 51.56% 82.81% 39.06%' }}><div className="pu__pad" style={{ inset: '-0.98px -14.58%' }}><img src={`${S}ub-t2.svg`} alt="" /></div></div>
      <div className="pu__v" style={{ inset: '77.66% 52.66% 15.16% 40.16%' }}><div className="pu__pad" style={{ inset: 0 }}><img src={`${S}ub-t3.svg`} alt="" /></div></div>
      <div className="pu__v pu__acento" style={{ inset: '25% 41.41% 31.25% 28.91%' }}><div className="pu__pad" style={{ inset: 0 }}><img src={`${S}ub-a1.svg`} alt="" /></div></div>
      <div className="pu__v pu__acento" style={{ left: 38.25, top: 36, width: 27, height: 27 }}><div className="pu__pad" style={{ inset: '-3.65%' }}><img src={`${S}ub-a2.svg`} alt="" /></div></div>
    </div>
  );
}
