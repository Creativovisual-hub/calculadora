import { useEffect, useMemo, useRef, useState } from 'react';
import type { Nav } from '../App';
import { NavBar } from '../ui/NavBar';

const S = '/a/suc/';

type Suc = { id: string; nombre: string; comuna: string; dir: string; m: number; chip: string; x: number; y: number; h1: string; h2: string };
const SUCURSALES: Suc[] = [
  { id: 'oeste', nombre: 'Mall Plaza Oeste', comuna: 'Cerrillos', dir: 'Av. Parque industrial N° 450, centro comercial Paseo Rotonda', m: 350, chip: 'Abre a las 15:00', x: 225, y: 92, h1: '09:00 – 13:45 · 15:00 – 16:45', h2: '09:00 – 13:30' },
  { id: 'provi', nombre: 'Providencia', comuna: 'Providencia', dir: 'Av. Providencia N° 1760, local 4', m: 820, chip: 'Abierta hasta 16:45', x: 113, y: 116, h1: '09:00 – 13:45 · 15:00 – 16:45', h2: '09:00 – 13:30' },
  { id: 'centro', nombre: 'Santiago Centro', comuna: 'Santiago', dir: 'Huérfanos N° 1160, piso 2', m: 1900, chip: 'Abierta hasta 16:45', x: 0, y: 0, h1: '09:00 – 13:45 · 15:00 – 16:45', h2: '09:00 – 13:30' },
  { id: 'vespucio', nombre: 'Mall Plaza Vespucio', comuna: 'La Florida', dir: 'Av. Vicuña Mackenna N° 7110, nivel 1', m: 6400, chip: 'Abre a las 15:00', x: 0, y: 0, h1: '10:00 – 14:00 · 15:00 – 18:00', h2: '10:00 – 14:00' },
  { id: 'maipu', nombre: 'Maipú', comuna: 'Maipú', dir: 'Av. Pajaritos N° 2045', m: 8100, chip: 'Abierta hasta 16:45', x: 0, y: 0, h1: '09:00 – 13:45 · 15:00 – 16:45', h2: '09:00 – 13:30' },
  { id: 'pmontt', nombre: 'Puerto Montt II', comuna: 'Puerto Montt', dir: 'Av. Diego Portales N° 920', m: 1020000, chip: 'Abre a las 15:00', x: 0, y: 0, h1: '09:00 – 13:45 · 15:00 – 16:45', h2: '09:00 – 13:30' },
];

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
  const alturas = () => { const z = zona.current?.clientHeight ?? 700; return { baja: 150, media: Math.round(z * 0.46), alta: z - 72 }; };
  const hojaAlta = nivel === 'alta';
  const setHojaAlta = (v: boolean) => setNivel(v ? 'alta' : 'media');
  const asa = {
    onPointerDown: (e: React.PointerEvent) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); ini.current = { y: e.clientY, h: alturas()[nivel] }; },
    onPointerMove: (e: React.PointerEvent) => { if (!ini.current) return; const a = alturas(); setArrastre(Math.min(a.alta, Math.max(110, ini.current.h - (e.clientY - ini.current.y)))); },
    onPointerUp: (e: React.PointerEvent) => {
      const s0 = ini.current; ini.current = null; if (!s0) return;
      const a = alturas(); const h = arrastre ?? s0.h; setArrastre(null);
      if (Math.abs(e.clientY - s0.y) < 6) { setNivel(nivel === 'media' ? 'baja' : nivel === 'baja' ? 'media' : 'media'); return; }
      const cerca = (Object.keys(a) as ('baja' | 'media' | 'alta')[]).reduce((m, k) => (Math.abs(a[k] - h) < Math.abs(a[m] - h) ? k : m), 'media' as 'baja' | 'media' | 'alta');
      setNivel(cerca);
    },
  };
  const [centrar, setCentrar] = useState(0);

  useEffect(() => {
    if (fase !== 'cargando') return;
    const t = setTimeout(() => setFase('listo'), 1400);
    return () => clearTimeout(t);
  }, [fase]);

  const permitir = () => { setUbic(true); setFase('cargando'); };
  const resultados = useMemo(() => {
    const n = norm(q);
    const l = n ? SUCURSALES.filter((s) => norm(s.nombre).includes(n) || norm(s.comuna).includes(n)) : SUCURSALES;
    return ubic ? [...l].sort((a, b) => a.m - b.m) : [...l].sort((a, b) => a.nombre.localeCompare(b.nombre));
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
            <div className={'suc__mapa' + (fase === 'sinPermiso' ? ' is-ancho' : '')}>
              <img src={`${S}${fase === 'sinPermiso' ? 'mapa-ancho.jpg' : 'mapa.jpg'}`} alt="" />
              {fase === 'listo' && SUCURSALES.filter((s) => s.x).map((s) => (
                <button key={s.id} className="pin" style={{ left: s.x, top: s.y }} aria-label={`Ver ${s.nombre}`} onClick={() => setDetalle(s)}>
                  <img src={`${S}isotype.svg`} alt="" />
                </button>
              ))}
              {fase === 'listo' && ubic && <span key={centrar} className="yo" aria-label="Tu ubicación" />}
            </div>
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
            <div className={'hoja-suc' + (vista === 'lista' && fase === 'listo' ? ' is-lista' : ` is-${nivel}`) + (fase === 'permiso' ? ' is-permiso' : '') + (arrastre !== null ? ' is-arrastre' : '')}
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

      {fase !== 'sinPermiso' && <NavBar active="sucursales" nav={nav} />}

      {fase === 'permiso' && <PermisoSistema onPermitir={permitir} onNegar={() => setFase('sinPermiso')} />}
      {detalle && <Detalle s={detalle} onCerrar={() => setDetalle(null)} />}
    </div>
  );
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
        {ubic && <b>{dist(s.m)}</b>}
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
