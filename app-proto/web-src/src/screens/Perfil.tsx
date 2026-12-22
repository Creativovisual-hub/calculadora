import { useEffect, useMemo, useRef, useState } from 'react';
import { useArrastrarCerrar } from '../ui/useArrastrarCerrar';
import { createPortal } from 'react-dom';
import type { Nav } from '../App';
import { Sk } from '../ui/Skeleton';
import { Input } from '../ui/Input';

/* Mi perfil · verificar cada dato. Para probar los casos en el prototipo:
   · Cualquier código de 10 caracteres sirve (escrito o pegado). «Incorrecto» simula un código que no coincide; al 3.er intento se pausa.
   · El código «Vencido123» simula un código vencido. Cada código vence a los 2 minutos.
   · Un correo con «falla» hace fallar la primera biometría; un correo o dirección con «error» simula un error al guardar. */
const A = '/a/perfil/';

export type Cuenta = { id: string; banco: string; detalle: string };
export type Domicilio = { region: string; comuna: string; calle: string; depto: string };
export type DatosPerfil = { nombre: string; picto: string; correo: string; cel: string; dom: Domicilio; cuentas: Cuenta[]; sel: string | null };
export type Aviso = { tipo: 'ok' | 'error'; t: string; d: string } | null;

export const PERFIL_INICIAL: DatosPerfil = {
  nombre: 'María Valdés',
  picto: '',
  correo: 'maria.valdes@correo.cl',
  cel: '9 8765 4321',
  dom: { region: 'Metropolitana', comuna: 'Providencia', calle: 'Av. Los Andes 1234', depto: '' },
  cuentas: [
    { id: 'tapp', banco: 'TAPP', detalle: 'Cuenta TAPP · termina en 4521' },
    { id: 'chile', banco: 'Banco de Chile', detalle: 'Cuenta corriente · termina en 5678' },
  ],
  sel: 'tapp',
};

/* pedirBio: abre la biometría real (solo rostro) y llama a onOk al terminar bien. Si se cierra con la X, no pasa nada. */
export type PerfilCtx = {
  datos: DatosPerfil; setDatos: (d: DatosPerfil) => void;
  aviso: Aviso; setAviso: (a: Aviso) => void;
  pedirBio: (onOk: () => void) => void;
};

const MAX = 3;
const CODIGO_MAL = 'Incorrecto';
const CODIGO_DEMO = 'Hb7Kq2Xm9P';
const CODIGO_VENCIDO = 'Vencido123';
const BANCOS = ['Banco de Chile', 'BancoEstado', 'Banco Santander', 'Bci', 'Scotiabank', 'Itaú', 'Banco Falabella', 'Banco Ripley', 'Banco Security', 'Banco BICE', 'Banco Consorcio', 'Banco Internacional', 'Coopeuch', 'Tenpo', 'Mercado Pago', 'Prepago Los Héroes'];
const TIPOS = ['Cuenta corriente', 'Cuenta vista', 'Cuenta RUT', 'Cuenta de ahorro', 'Chequera electrónica'];
const COMUNAS: Record<string, string[]> = {
  'Arica y Parinacota': ['Arica', 'Putre'],
  'Tarapacá': ['Iquique', 'Alto Hospicio', 'Pozo Almonte'],
  'Antofagasta': ['Antofagasta', 'Calama', 'Tocopilla'],
  'Atacama': ['Copiapó', 'Vallenar', 'Caldera'],
  'Coquimbo': ['La Serena', 'Coquimbo', 'Ovalle'],
  'Valparaíso': ['Valparaíso', 'Viña del Mar', 'Quilpué', 'San Antonio'],
  'Metropolitana': ['Santiago', 'Providencia', 'Ñuñoa', 'Las Condes', 'Maipú', 'La Florida', 'Puente Alto', 'Recoleta', 'Huechuraba', 'Cerro Navia'],
  "O'Higgins": ['Rancagua', 'San Fernando', 'Pichilemu'],
  'Maule': ['Talca', 'Curicó', 'Linares'],
  'Ñuble': ['Chillán', 'San Carlos'],
  'Biobío': ['Concepción', 'Talcahuano', 'Los Ángeles'],
  'La Araucanía': ['Temuco', 'Villarrica', 'Angol'],
  'Los Ríos': ['Valdivia', 'La Unión'],
  'Los Lagos': ['Puerto Montt', 'Osorno', 'Castro'],
  'Aysén': ['Coyhaique', 'Puerto Aysén'],
  'Magallanes': ['Punta Arenas', 'Puerto Natales'],
};
const correoOk = (s: string) => !errorCorreo(s);

/* ---------- Correo: errores que dicen qué falta, sugerencia si el dominio viene mal escrito y autocompletado tras la @ ---------- */
const DOMINIOS = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'icloud.com', 'live.cl', 'hotmail.cl', 'outlook.cl', 'yahoo.es', 'hotmail.es', 'outlook.es'];
function errorCorreo(s: string): string {
  const t = s.trim();
  if (!t) return 'Ingresa tu correo electrónico.';
  if (/\s/.test(t)) return 'El correo no puede tener espacios.';
  const n = (t.match(/@/g) || []).length;
  if (n === 0) return 'Falta la @. Ej.: nombre@gmail.com';
  if (n > 1) return 'El correo tiene más de una @. Deja solo una.';
  const [usuario, dominio] = t.split('@');
  if (!usuario) return 'Falta tu nombre antes de la @. Ej.: nombre@gmail.com';
  if (!dominio) return 'Falta el dominio después de la @. Ej.: @gmail.com';
  if (!dominio.includes('.')) return `Falta el final del correo. Ej.: @${dominio}.com o @${dominio}.cl`;
  if (/\.\.|^\.|\.$/.test(dominio) || /\.$|^\./.test(usuario)) return 'Revisa los puntos del correo. Ej.: nombre@gmail.com';
  if (!/^[^.]+(\.[^.]+)*\.[a-z]{2,}$/i.test(dominio)) return 'Falta el final del correo. Ej.: .com o .cl';
  if (!/^[a-z0-9._%+-]+$/i.test(usuario) || !/^[a-z0-9.-]+$/i.test(dominio)) return 'El correo tiene caracteres que no van. Usa letras, números, puntos o guiones.';
  return '';
}
function distancia(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/* «maria@gmial.com» → «maria@gmail.com» (solo para dominios conocidos mal escritos) */
function sugerirCorreo(s: string): string {
  const t = s.trim().toLowerCase();
  if (!t.includes('@')) return '';
  const [usuario, dominio = ''] = t.split('@');
  if (!usuario || !dominio || DOMINIOS.includes(dominio)) return '';
  let mejor = '', min = 3;
  for (const d of DOMINIOS) { const x = distancia(dominio, d); if (x < min) { min = x; mejor = d; } }
  return mejor ? `${usuario}@${mejor}` : '';
}
/* Dominios para completar: tras la @, los que empiezan con lo escrito */
function completarCorreo(s: string): string[] {
  const t = s.trim();
  if (!t.includes('@') || (t.match(/@/g) || []).length > 1) return [];
  const [usuario, dominio = ''] = t.split('@');
  if (!usuario) return [];
  const d = dominio.toLowerCase();
  if (DOMINIOS.includes(d)) return [];
  return DOMINIOS.filter((x) => x.startsWith(d) && x !== d).slice(0, 4).map((x) => `${usuario}@${x}`);
}

function CampoCorreo({ value, onChange, tocado, onBlur, autoFocus }: { value: string; onChange: (v: string) => void; tocado: boolean; onBlur: () => void; autoFocus?: boolean }) {
  const [foco, setFoco] = useState(!!autoFocus);
  const err = tocado && !foco ? errorCorreo(value) : '';
  const sug = !errorCorreo(value) ? sugerirCorreo(value) : '';
  const opciones = foco ? completarCorreo(value) : [];
  return (
    <div className="pf-correo" onFocus={(e) => { if (e.target.tagName === 'INPUT') setFoco(true); }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) { setFoco(false); onBlur(); } }}>
      <Input label="Correo electrónico" icono="envelope" value={value} tipo="email" modo="email" onChange={(v) => onChange(v.replace(/\s/g, ''))}
        estado={err ? 'Error' : 'Default'} ayuda={err || undefined} autoFocus={autoFocus} />
      {opciones.length > 0 && (
        <div className="pf-correo__opc" role="listbox" aria-label="Completar correo">
          {opciones.map((o) => (
            <button key={o} type="button" role="option" aria-selected={false} className="pf-correo__chip" onMouseDown={(e) => e.preventDefault()} onClick={() => onChange(o)}>
              @{o.split('@')[1]}
            </button>
          ))}
        </div>
      )}
      {sug && !foco && (
        <p className="pf-correo__sug" role="status"><i className="fa-solid fa-wand-magic-sparkles" />¿Quisiste decir <b>{sug}</b>?
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => onChange(sug)}>Corregir</button></p>
      )}
    </div>
  );
}
const digitos = (s: string) => s.replace(/\D/g, '');
/* Celular chileno: el +56 va fijo; se escriben solo los 9 dígitos y empieza con 9. Si pegan «+56 9…», se quita el 56. */
const soloCel = (s: string) => { let d = digitos(s); if (d.length > 9 && d.startsWith('56')) d = d.slice(2); return d.slice(0, 9); };
function errorCel(s: string, tocado = true): string {
  const d = soloCel(s);
  if (!d) return tocado ? 'Ingresa tu celular. Son 9 números y empieza con 9.' : '';
  if (d[0] !== '9') return 'Los celulares en Chile empiezan con 9. Ej.: 9 1234 5678';
  if (d.length < 9) return tocado ? `Faltan ${9 - d.length === 1 ? '1 número' : `${9 - d.length} números`}. Tu celular tiene 9 dígitos.` : '';
  return '';
}
const celOk = (s: string) => !errorCel(s);
const fmtCel = (s: string) => { const d = soloCel(s); return [d.slice(0, 1), d.slice(1, 5), d.slice(5)].filter(Boolean).join(' '); };
/* Ayuda mientras escribe (sin rojo): cuántos números faltan */
const ayudaCel = (s: string) => { const n = soloCel(s).length; return n > 0 && n < 9 && soloCel(s)[0] === '9' ? `Faltan ${9 - n === 1 ? '1 número' : `${9 - n} números`}` : ''; };

/* ---------- Dirección: validación en duro (por ahora sin Google Maps) ----------
   Pide calle, número y una comuna conocida. Sugiere direcciones de una lista fija mientras se escribe. */
const DIRECCIONES = [
  'Av. Providencia 2550, Providencia', 'Av. Los Andes 1234, Providencia', 'Av. Pedro de Valdivia 1215, Providencia',
  'Av. Apoquindo 4501, Las Condes', 'Av. Libertador Bernardo O’Higgins 1302, Santiago', 'Av. Irarrázaval 2401, Ñuñoa',
  'Av. Pajaritos 1520, Maipú', 'Av. Vicuña Mackenna 7110, La Florida', 'Av. Concha y Toro 1820, Puente Alto',
  'Av. Recoleta 2774, Recoleta', 'Av. Brasil 1250, Valparaíso', 'Av. San Martín 450, Viña del Mar', 'Av. Alemania 0671, Temuco',
];
const sinTilde = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const TODAS_COMUNAS = Object.values(COMUNAS).flat();
const comunaDe = (c: string) => TODAS_COMUNAS.find((x) => sinTilde(x) === sinTilde(c));
const regionDe = (c: string) => Object.entries(COMUNAS).find(([, cs]) => cs.includes(c))?.[0] ?? '';
function errorDir(s: string): string {
  const t = s.trim().replace(/\s+/g, ' ');
  if (!t) return 'Ingresa tu dirección. Ej.: Av. Los Andes 1234, Providencia';
  const i = t.lastIndexOf(',');
  const calle = i >= 0 ? t.slice(0, i).trim() : t, comuna = i >= 0 ? t.slice(i + 1).trim() : '';
  if (!/[a-záéíóúñ]{2,}/i.test(calle)) return 'Falta el nombre de la calle. Ej.: Av. Los Andes 1234, Providencia';
  if (!/\d/.test(calle)) return 'Falta el número de la calle. Ej.: Av. Los Andes 1234, Providencia';
  if (!comuna) return 'Falta la comuna, separada por una coma. Ej.: …1234, Providencia';
  if (!comunaDe(comuna)) return `No encontramos la comuna «${comuna}». Revísala o elige una dirección de la lista.`;
  return '';
}
function sugerirDir(s: string): string[] {
  const pal = sinTilde(s).split(/[\s,]+/).filter(Boolean);
  if (!pal.length) return [];
  return DIRECCIONES.filter((d) => { const n = sinTilde(d); return n !== sinTilde(s) && pal.every((w) => n.includes(w)); }).slice(0, 4);
}
/* «av. los andes 1234, providencia» → { calle, comuna, región } con la comuna bien escrita */
function partirDir(s: string): Pick<Domicilio, 'calle' | 'comuna' | 'region'> {
  const t = s.trim().replace(/\s+/g, ' '); const i = t.lastIndexOf(',');
  const comuna = comunaDe(t.slice(i + 1)) ?? t.slice(i + 1).trim();
  return { calle: t.slice(0, i).trim(), comuna, region: regionDe(comuna) };
}

function CampoDireccion({ value, onChange, tocado, onBlur }: { value: string; onChange: (v: string) => void; tocado: boolean; onBlur: () => void }) {
  const [foco, setFoco] = useState(false);
  const err = tocado && !foco ? errorDir(value) : '';
  const opciones = foco ? sugerirDir(value) : [];
  return (
    <div className="pf-correo" onFocus={(e) => { if (e.target.tagName === 'INPUT') setFoco(true); }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) { setFoco(false); onBlur(); } }}>
      <Input label="Dirección" icono="fa-solid fa-location-dot" value={value} onChange={onChange} placeholder="Calle y número, comuna"
        estado={err ? 'Error' : 'Default'} ayuda={err || (foco && !opciones.length && errorDir(value) ? 'Escribe calle, número y comuna. Ej.: Av. Los Andes 1234, Providencia' : undefined)} />
      {opciones.length > 0 && (
        <ul className="pf-dir__opc" role="listbox" aria-label="Direcciones sugeridas">
          {opciones.map((o) => (
            <li key={o}><button type="button" role="option" aria-selected={false} onMouseDown={(e) => e.preventDefault()} onClick={() => onChange(o)}>
              <i className="fa-solid fa-location-dot" /><span>{o}</span></button></li>
          ))}
        </ul>
      )}
    </div>
  );
}
const fmtDom = (d: Domicilio) => [d.calle, d.depto, d.comuna].filter((x) => x.trim()).join(', ');
const nombreCuenta = (c: Cuenta) => (c.banco === 'TAPP' ? 'Cuenta TAPP' : c.banco);
const termina = (c: Cuenta) => c.detalle.split('· ').pop() ?? '';
/* Fila en Mi perfil: sin repetir el nombre de la cuenta (TAPP) y marcando la seleccionada */
const detalleFila = (c: Cuenta, sel: boolean) => {
  const d = c.detalle.startsWith(nombreCuenta(c) + ' · ') ? c.detalle.slice(nombreCuenta(c).length + 3) : c.detalle;
  const t = sel ? `${termina(c)} · seleccionada` : d;
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/* ---------- piezas comunes ---------- */
function Encabezado({ titulo, onVolver }: { titulo: string; onVolver: () => void }) {
  return (
    <header className="pf-hdr">
      <button className="pf-hdr__volver" aria-label="Volver" onClick={onVolver}><img src={`${A}flecha.svg`} alt="" /></button>
      <h1 className="pf-hdr__t">{titulo}</h1>
    </header>
  );
}

/* Iniciales del nombre (María Valdés → MV) */
export const iniciales = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((x) => x[0]?.toUpperCase() ?? '').join('');

/* Pictogramas para el perfil (Figma · Mi Perfil v2 · 9 «Cambiar tu pictograma») */
export const PICTOS: { id: string; nombre: string }[] = [
  { id: 'cumbre', nombre: 'Cumbre' }, { id: 'trofeo', nombre: 'Trofeo' }, { id: 'alcancia', nombre: 'Alcancía' },
  { id: 'avion', nombre: 'Avión' }, { id: 'playa', nombre: 'Playa' }, { id: 'feliz', nombre: 'Cara feliz' }, { id: 'idea', nombre: 'Idea' },
];

/* Avatar: el pictograma elegido o, si no hay, las iniciales */
export function Avatar({ datos, size, clase = '' }: { datos: Pick<DatosPerfil, 'nombre' | 'picto'>; size: number; clase?: string }) {
  return (
    <span className={'av ' + (datos.picto ? 'av--picto ' : '') + clase} style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }} aria-hidden>
      {datos.picto ? <img src={`/a/picto/${datos.picto}.svg`} alt="" /> : iniciales(datos.nombre)}
    </span>
  );
}

/* Probar el error: el 1.er guardado con «Idea» falla una vez */
let fallaIdea = true;
function Identidad({ ctx }: { ctx: PerfilCtx }) {
  const { datos } = ctx;
  const [hoja, setHoja] = useState(false);
  const [elegido, setElegido] = useState(datos.picto);
  const [estado, setEstado] = useState<'' | 'guardando' | 'error'>('');
  const abrir = () => { ctx.setAviso(null); setElegido(datos.picto); setEstado(''); setHoja(true); };
  const cambio = elegido !== datos.picto;
  const guardar = () => {
    if (!cambio || estado === 'guardando') return;
    setEstado('guardando');
    setTimeout(() => {
      if (elegido === 'idea' && fallaIdea) { fallaIdea = false; setEstado('error'); return; }
      ctx.setDatos({ ...datos, picto: elegido }); setHoja(false); setEstado('');
      ctx.setAviso({ tipo: 'ok', t: 'Listo. Cambiamos tu pictograma.', d: '' });
    }, 700);
  };
  const ini = iniciales(datos.nombre);
  return (
    <section className="pf-id">
      <button className="pf-id__avatar" onClick={abrir} aria-label="Cambiar pictograma de perfil">
        <Avatar datos={datos} size={82} />
        <span className="pf-id__cambiar" aria-hidden><i className="fa-regular fa-pen-to-square" /></span>
      </button>
      <p className="pf-id__nombre">{datos.nombre}</p>
      {hoja && (
        <Hoja onCerrar={() => setHoja(false)} etiqueta="Elige tu pictograma" cerrar>
          <div className="pf-hoja__enc">
            <h2 className="pf-hoja__t">Elige tu pictograma</h2>
            <p className="pf-hoja__sub">Se verá en tu perfil.</p>
          </div>
          <div className="pf-pic" role="radiogroup" aria-label="Pictogramas">
            {[{ id: '', nombre: `Tus iniciales, ${ini}` }, ...PICTOS].map((p) => {
              const on = elegido === p.id;
              return (
                <button key={p.id || 'ini'} role="radio" aria-checked={on} aria-label={p.nombre} className={'pf-pic__op' + (on ? ' is-on' : '')}
                  onClick={() => { setElegido(p.id); if (estado === 'error') setEstado(''); }}>
                  {p.id ? <img src={`/a/picto/${p.id}.svg`} alt="" /> : <span className="pf-pic__ini">{ini}</span>}
                  {on && <span className="pf-pic__check" aria-hidden><i className="fa-solid fa-check" /></span>}
                </button>
              );
            })}
          </div>
          {estado === 'error' && <p className="pf-pic__error" role="alert"><i className="fa-solid fa-circle-exclamation" />No pudimos guardar. Inténtalo de nuevo.</p>}
          <button className={'btn-primario' + (cambio ? '' : ' is-off')} onClick={guardar} aria-disabled={!cambio}>
            {estado === 'guardando' ? <span className="spinner-anillo spinner-anillo--btn" aria-label="Guardando" /> : 'Guardar cambios'}
          </button>
        </Hoja>
      )}
    </section>
  );
}

function AvisoCambio({ aviso, onCerrar }: { aviso: Aviso; onCerrar: () => void }) {
  useEffect(() => {
    if (!aviso || aviso.tipo !== 'ok') return;
    const t = setTimeout(onCerrar, 4000);
    return () => clearTimeout(t);
  }, [aviso]);
  if (!aviso) return null;
  const ok = aviso.tipo === 'ok';
  return enApp(
    <div className={'pf-aviso' + (ok ? '' : ' is-error')} role={ok ? 'status' : 'alert'} aria-live={ok ? 'polite' : 'assertive'} onClick={onCerrar}>
      <i className={`fa-regular ${ok ? 'fa-circle-check' : 'fa-circle-xmark'}`} />
      <div><b>{aviso.t}</b>{aviso.d && <span>{aviso.d}</span>}</div>
    </div>
  );
}

/* Capas sobre la pantalla (avisos y hojas): se montan en .app para quedar fijas aunque el contenido se desplace */
function enApp(el: React.ReactElement) {
  const app = document.querySelector('.app');
  return app ? createPortal(el, app) : el;
}

function Vacio({ onAgregar, titulo = 'Aún no tienes una cuenta', texto = 'Agrégala para recibir tus pagos y beneficios.', enlace = 'Agregar cuenta' }: { onAgregar?: () => void; titulo?: string; texto?: string; enlace?: string }) {
  return (
    <div className="pf-vacio">
      <i className="fa-regular fa-credit-card" />
      <div>
        <b>{titulo}</b>
        <span>{texto}</span>
        {onAgregar && <button className="pf-vacio__link" onClick={onAgregar}>{enlace}</button>}
      </div>
    </div>
  );
}

/* ---------- Mi perfil ---------- */
export function MiPerfil({ nav, ctx, activo }: { nav: Nav; ctx: PerfilCtx; activo: boolean }) {
  const { datos } = ctx;
  // «Editar datos» se abre en la misma pantalla (skeleton y luego el formulario), sin transición de pantalla
  const [editando, setEditando] = useState(false);
  const [sk, setSk] = useState(false);
  const tSk = useRef(0);
  const conSkeleton = (f: () => void, ms: number) => { f(); setSk(true); clearTimeout(tSk.current); tSk.current = window.setTimeout(() => setSk(false), ms); };
  useEffect(() => () => clearTimeout(tSk.current), []);
  const abrirEdicion = () => { ctx.setAviso(null); conSkeleton(() => setEditando(true), 700); };
  const salirEdicion = () => conSkeleton(() => setEditando(false), 500);
  const cuentas = datos.cuentas;
  if (editando) return <EditarDatos ctx={ctx} activo={activo} cargando={sk} onVolver={salirEdicion} onGuardado={salirEdicion} />;
  return (
    <div className="screen pf">
      <Encabezado titulo="Mi perfil" onVolver={nav.back} />
      {activo && <AvisoCambio aviso={ctx.aviso} onCerrar={() => ctx.setAviso(null)} />}
      <main className="pf__cont">
        <Identidad ctx={ctx} />
        {sk ? <SkTarjetas /> : <>
        <section className="pf-card">
          <h2 className="pf-card__h pf-card__h--solo">Datos de contacto</h2>
          <ul className="pf-lista">
            <li className="pf-dato">
              <span className="pf-dato__ico"><i className="fa-regular fa-envelope" /></span>
              <span className="pf-dato__txt"><span className="pf-dato__l">Correo electrónico</span><span className="pf-dato__v">{datos.correo}</span></span>
            </li>
            <li className="pf-dato">
              <span className="pf-dato__ico"><img src={`${A}celular.svg`} alt="" width={24} height={24} /></span>
              <span className="pf-dato__txt"><span className="pf-dato__l">Teléfono celular</span><span className="pf-dato__v">+56 {datos.cel}</span></span>
            </li>
            <li className="pf-dato">
              <span className="pf-dato__ico"><img src={`${A}ubicacion.svg`} alt="" width={22} height={22} /></span>
              <span className="pf-dato__txt"><span className="pf-dato__l">Dirección</span><span className="pf-dato__v">{fmtDom(datos.dom) || 'Sin dirección'}</span></span>
            </li>
          </ul>
          <div className="pf-card__sep" role="presentation" />
          <h2 className="pf-card__h pf-card__h--solo">Cuentas bancarias</h2>
          <p className="pf-card__sub">Aquí te depositamos tus pagos y beneficios.</p>
          {cuentas.length === 0
            ? <Vacio />
            : (
              <ul className="pf-lista">
                {cuentas.map((c) => (
                  <li key={c.id} className="pf-dato">
                    <span className="pf-dato__ico"><i className="fa-solid fa-building-columns" /></span>
                    <span className="pf-dato__txt">
                      <span className="pf-dato__l">{nombreCuenta(c)}</span>
                      <span className="pf-dato__v">{detalleFila(c, false)}</span>
                      {c.id === datos.sel && <span className="pf-act"><i className="fa-solid fa-circle-check" />Aquí recibes tus pagos</span>}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          {cuentas.length > 0 && !datos.sel && <p className="pf-nota"><i className="fa-solid fa-circle-info" />Aún no eliges dónde recibir tus pagos.</p>}
          <button className="pf-btn-editar" onClick={abrirEdicion}><i className="fa-regular fa-pen-to-square" />Editar mis datos</button>
        </section>
        </>}
      </main>
    </div>
  );
}

/* Campo que abre una hoja con la lista (banco, tipo de cuenta) */
function CampoLista({ label, value, placeholder, onAbrir, error }: { label: string; value: string; placeholder: string; onAbrir: () => void; error?: string }) {
  return (
    <div className={'inp inp--sel' + (error ? ' is-error' : '')}>
      <span className="inp__label">{label}<span className="inp__req" aria-hidden>*</span></span>
      <button type="button" className="inp__slot inp__slot--btn" onClick={onAbrir} aria-haspopup="dialog">
        <span className={value ? '' : 'is-vacio'}>{value || placeholder}</span>
        <i className="fa-solid fa-chevron-down" />
      </button>
      {error && <p className="inp__help">{error}</p>}
    </div>
  );
}

/* Hoja inferior genérica: velo + hoja que sube */
function Hoja({ children, onCerrar, etiqueta, cerrar }: { children: React.ReactNode; onCerrar: () => void; etiqueta: string; cerrar?: boolean }) {
  const arrastre = useArrastrarCerrar(onCerrar);
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar(); };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, [onCerrar]);
  return enApp(
    <div className="pf-modal" role="dialog" aria-modal="true" aria-label={etiqueta}>
      <div className="pf-modal__velo" onClick={onCerrar} />
      <div className="pf-modal__hoja" ref={arrastre}>
        <span className="pf-modal__asa" />
        {cerrar && <button className="pf-modal__x" aria-label="Cerrar" onClick={onCerrar}><i className="fa-solid fa-xmark" /></button>}
        {children}
      </div>
    </div>
  );
}

/* ---------- F-03 / F-03b · Código único (correo o SMS) · incorrecto · vencido ---------- */
const ESPERA = 45, VIGENCIA = 2 * 60, INTENTOS = 3;
function HojaCodigo({ canal, destino, onCerrar, onOk, onPausa, titulo: tituloP, sub, etiquetaCod = 'Código' }: { canal: 'correo' | 'sms'; destino: string; onCerrar: () => void; onOk: () => void; onPausa: () => void; titulo?: string; sub?: React.ReactNode; etiquetaCod?: string }) {
  const [cod, setCod] = useState('');
  const [espera, setEspera] = useState(ESPERA);
  const [vida, setVida] = useState(VIGENCIA);
  const [fallos, setFallos] = useState(0);
  const [estado, setEstado] = useState<'' | 'mal' | 'vencido' | 'verificando' | 'reenviado'>('');
  useEffect(() => {
    const t = setInterval(() => { setEspera((s) => Math.max(0, s - 1)); setVida((s) => Math.max(0, s - 1)); }, 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { if (vida === 0) { setEstado('vencido'); setCod(''); } }, [vida]);
  const vencido = estado === 'vencido';
  const listo = cod.length === 10 && !vencido && estado !== 'verificando';
  const reenviar = () => { setEspera(ESPERA); setVida(VIGENCIA); setCod(''); setEstado('reenviado'); };
  // Simula haber copiado el código del correo/SMS: así «Pegar» del teclado pega un código
  const copiarDemo = () => { if (!cod) navigator.clipboard?.writeText?.(CODIGO_DEMO).catch(() => {}); };
  // Pegar: se limpian espacios y saltos de línea y se toman los 10 caracteres del código
  const pegar = (e: React.ClipboardEvent) => {
    if (vencido) return;
    // Prototipo: si lo pegado no es un código de 10 caracteres, se pega el código de ejemplo
    const limpio = e.clipboardData.getData('text').replace(/[^A-Za-z0-9]/g, '');
    const txt = limpio.length >= 10 ? limpio.slice(0, 10) : CODIGO_DEMO;
    e.preventDefault(); setCod(txt);
    if (estado === 'mal' || estado === 'reenviado') setEstado('');
  };
  const verificar = () => {
    if (!listo) return;
    setEstado('verificando');
    setTimeout(() => {
      if (cod === CODIGO_VENCIDO) { setEstado('vencido'); setCod(''); return; }
      if (cod !== CODIGO_MAL) { onOk(); return; }
      const f = fallos + 1; setFallos(f);
      if (f >= INTENTOS) { onPausa(); return; }
      setEstado('mal');
    }, 700);
  };
  const quedan = INTENTOS - fallos;
  const titulo = tituloP ?? (canal === 'correo' ? 'Revisa tu correo' : 'Revisa tu SMS');
  const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const ayuda = vencido ? 'Este código venció. Pide uno nuevo para continuar.'
    : estado === 'mal' ? `El código no coincide. Te ${quedan === 1 ? 'queda 1 intento' : `quedan ${quedan} intentos`}.`
      : undefined;
  return (
    <Hoja onCerrar={onCerrar} etiqueta={titulo} cerrar>
      <div className="pf-hoja__enc">
        <h2 className="pf-hoja__t">{titulo}</h2>
        <p className="pf-hoja__sub">
          {sub ?? <>Enviamos un código de 10 caracteres {canal === 'correo' ? 'a tu correo ' : 'al '}<b className="pf-dest">{destino}</b>. Vence en 2 minutos.</>}
        </p>
      </div>
      {estado === 'reenviado' && <p className="pf-nota" role="status"><i className="fa-solid fa-paper-plane" />Te enviamos un código nuevo.</p>}
      <div onPaste={pegar} onPointerDown={copiarDemo}><Input label={etiquetaCod} value={cod} max={10} contador placeholder="Ej.: Ab3kP9xQ2m" clase="inp--cod"
        onChange={(v) => { if (vencido) return; setCod(v.replace(/[^A-Za-z0-9]/g, '')); if (estado === 'mal' || estado === 'reenviado') setEstado(''); }}
        estado={vencido || estado === 'mal' ? 'Error' : 'Default'} ayuda={ayuda} /></div>
      <div className="pf-cod-acc">
        {espera > 0 && !vencido
          ? <span className="pf-cod-espera"><i className="fa-regular fa-clock" />Reenviar en {mm(espera)}</span>
          : <button className="pf-link" onClick={reenviar}><i className="fa-regular fa-paper-plane" />Enviar código nuevo</button>}
      </div>
      <button className={'btn-primario' + (listo ? '' : ' is-off')} onClick={verificar} aria-disabled={!listo}>
        {estado === 'verificando' ? <span className="spinner-anillo spinner-anillo--btn" aria-label="Verificando" /> : 'Verificar'}
      </button>
      <button className="pf-sec" onClick={onCerrar}>Cancelar</button>
    </Hoja>
  );
}

/* ---------- Demasiados intentos ---------- */
function HojaPausa({ canal, hayOtros, onCerrar, onVolverAnterior, dato }: { canal: 'correo' | 'sms'; hayOtros: boolean; onCerrar: () => void; onVolverAnterior: () => void; dato?: string }) {
  const d = dato ?? (canal === 'correo' ? 'correo' : 'celular');
  const anterior = `Volver a mi ${d} anterior`;
  return (
    <Hoja onCerrar={onCerrar} etiqueta="Pausamos la verificación">
      <div className="pf-bio">
        <span className="pf-bio__picto pf-bio__picto--alerta"><i className="fa-regular fa-clock" /></span>
        <h2 className="pf-hoja__t">Por seguridad, pausamos la verificación</h2>
        <p className="pf-hoja__sub">Ingresaste un código incorrecto varias veces. Podrás pedir uno nuevo en 15 minutos.</p>
      </div>
      {hayOtros && (
        <p className="pf-caja-ok"><i className="fa-regular fa-circle-check" />
          Tus otros cambios siguen aquí. Si quieres guardarlos ahora, vuelve a tu {d} anterior.
        </p>
      )}
      <button className="btn-primario" onClick={onCerrar}>Entendido</button>
      {hayOtros && <button className="pf-sec" onClick={onVolverAnterior}>{anterior}</button>}
    </Hoja>
  );
}

/* ---------- Biometría falló ---------- */
function HojaBioFallo({ correo, cel, dir, onReintentar, onVolver }: { correo: boolean; cel: boolean; dir?: boolean; onReintentar: () => void; onVolver: () => void }) {
  return (
    <Hoja onCerrar={onVolver} etiqueta="No pudimos confirmar que eres tú">
      <div className="pf-bio">
        <span className="pf-bio__picto pf-bio__picto--error"><i className="fa-regular fa-face-frown" /></span>
        <h2 className="pf-hoja__t">No pudimos confirmar que eres tú</h2>
        <p className="pf-hoja__sub">Puede pasar con poca luz o si te moviste. Inténtalo otra vez.</p>
      </div>
      <div className="pf-caja-ok pf-caja-ok--lista">
        {correo && <span><i className="fa-regular fa-circle-check" />Correo verificado</span>}
        {cel && <span><i className="fa-regular fa-circle-check" />Celular verificado</span>}
        {dir && <span><i className="fa-regular fa-circle-check" />Dirección verificada</span>}
        <p>{correo ? 'No necesitas un código nuevo. ' : ''}Tus cambios se mantienen por 10 minutos.</p>
      </div>
      <button className="btn-primario" onClick={onReintentar}>Intentar de nuevo</button>
      <button className="pf-sec" onClick={onVolver}>Volver a mis datos</button>
    </Hoja>
  );
}

/* ---------- MP-29 · Medio de pago (su propia área, con biometría) ---------- */
type HojaMP =
  | null
  | { k: 'agregar' }
  | { k: 'opciones'; c: Cuenta }
  | { k: 'borrar'; c: Cuenta }
  | { k: 'eliminada'; c: Cuenta; elegir: boolean }
  | { k: 'elegirPago'; c: Cuenta }
  | { k: 'confirmar'; accion: 'agregar' | 'cambiar'; cuenta: Cuenta }
  | { k: 'clave'; accion: 'agregar' | 'cambiar'; cuenta: Cuenta };

/* Gestión de cuentas (lista con radio, opciones, agregar y eliminar) — se usa en «Cuentas bancarias» y dentro de «Editar mis datos».
   Agregar, eliminar o cambiar la cuenta de pago se confirma al momento con huella o rostro.
   Con «alElegir» (edición unificada), elegir dónde recibir los pagos queda pendiente y se guarda junto con los demás datos. */
function GestorCuentas({ ctx, activo, sel, setSel, abrirAgregar, alElegir }: { ctx: PerfilCtx; activo: boolean; sel: string | null; setSel: (id: string | null) => void; abrirAgregar?: boolean; alElegir?: (c: Cuenta) => void }) {
  const { datos } = ctx;
  const [hoja, setHoja] = useState<HojaMP>(abrirAgregar && datos.cuentas.length < MAX ? { k: 'agregar' } : null);
  const cuentas = datos.cuentas;
  const lleno = cuentas.length >= MAX;

  const aplicar = (accion: 'agregar' | 'cambiar', cuenta: Cuenta) => {
    setHoja(null);
    if (accion === 'agregar') {
      ctx.setDatos({ ...datos, cuentas: [...cuentas, cuenta], sel: datos.sel ?? cuenta.id });
      ctx.setAviso({ tipo: 'ok', t: '¡Listo! Agregamos tu cuenta', d: 'Ya puedes elegirla para tus pagos.' });
    } else {
      ctx.setDatos({ ...datos, sel: cuenta.id });
      ctx.setAviso({ tipo: 'ok', t: '¡Listo! Cambiamos tu cuenta de pago', d: 'Se aplica desde tu próximo pago.' });
    }
  };
  const conRostro = (accion: 'agregar' | 'cambiar', cuenta: Cuenta) => { setHoja(null); ctx.pedirBio(() => aplicar(accion, cuenta)); };
  // 1) Eliminar → 2) pantalla «Eliminamos tu cuenta» → 3) solo si era la cuenta de pagos y quedan otras: hoja para elegir dónde recibirlos
  const borrar = (c: Cuenta) => {
    const resto = cuentas.filter((x) => x.id !== c.id);
    const eraSel = c.id === datos.sel;
    ctx.setDatos({ ...datos, cuentas: resto, sel: eraSel ? null : datos.sel });
    if (sel === c.id) setSel(eraSel ? null : datos.sel);
    setHoja({ k: 'eliminada', c, elegir: eraSel && resto.length > 0 });
  };
  const elegirTrasBorrar = (id: string | null) => {
    setHoja(null);
    if (!id) return;
    ctx.setDatos({ ...datos, sel: id }); setSel(id);
    const c = cuentas.find((x) => x.id === id);
    ctx.setAviso({ tipo: 'ok', t: `Listo. Recibirás tus pagos en ${c ? nombreCuenta(c) : 'esa cuenta'}`, d: 'Se aplica desde tu próximo pago.' });
  };

  return (
    <>
      {cuentas.length === 0 && <Vacio />}
      <div className="pf-mp__lista" role="radiogroup" aria-label="Cuenta donde recibes tus pagos">
        {cuentas.map((c) => {
          const on = c.id === sel;
          return (
            <div key={c.id} className={'pf-cb' + (on ? ' is-sel' : '')} role="radio" aria-checked={on} tabIndex={0}
              onClick={() => setSel(c.id)} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setSel(c.id); } }}>
              {on ? <img className="pf-cb__radio" src={`${A}radio-on.svg`} alt="" width={24} height={24} /> : <span className="pf-cb__radio pf-cb__radio--off" />}
              <span className="pf-cb__txt">
                <span className="pf-cb__fila"><b>{c.banco}</b>{on && <span className="pf-cb__chip">Seleccionada</span>}</span>
                <span className="pf-cb__det">{c.detalle}</span>
              </span>
              <button className="pf-cb__borrar" aria-label={`Más opciones de ${c.banco}`} onClick={(e) => { e.stopPropagation(); setHoja({ k: 'opciones', c }); }}>
                <i className="fa-solid fa-ellipsis-vertical" />
              </button>
            </div>
          );
        })}
      </div>
      <button className="pf-agregar" disabled={lleno} onClick={() => setHoja({ k: 'agregar' })}><i className="fa-regular fa-square-plus" />{cuentas.length === 0 ? 'Agregar cuenta' : 'Agregar otra cuenta'}</button>
      {lleno && <p className="pf-card__nota pf-card__nota--mp">Llegaste al máximo de 3 cuentas. Para agregar otra, primero elimina una.</p>}

      {activo && hoja?.k === 'agregar' && (
        <HojaAgregar existentes={cuentas} onCerrar={() => setHoja(null)} onAgregar={(c) => setHoja({ k: 'confirmar', accion: 'agregar', cuenta: c })} />
      )}
      {activo && hoja?.k === 'opciones' && (
        <Hoja onCerrar={() => setHoja(null)} etiqueta={`Opciones de ${hoja.c.banco}`}>
          <div className="pf-hoja__enc">
            <h2 className="pf-hoja__t">{hoja.c.banco}</h2>
            <p className="pf-hoja__sub">{hoja.c.detalle}</p>
          </div>
          <div className="pf-ops">
            {hoja.c.id !== (alElegir ? sel : datos.sel) && (
              <button className="pf-op" onClick={() => { if (alElegir) { alElegir(hoja.c); setHoja(null); } else setHoja({ k: 'confirmar', accion: 'cambiar', cuenta: hoja.c }); }}>
                <i className="fa-regular fa-circle-check" />Recibir mis pagos aquí
              </button>
            )}
            <button className="pf-op" onClick={() => setHoja({ k: 'borrar', c: hoja.c })}><i className="fa-regular fa-trash-can" />Eliminar cuenta</button>
          </div>
          <button className="pf-sec pf-sec--solo" onClick={() => setHoja(null)}>Cancelar</button>
        </Hoja>
      )}
      {activo && hoja?.k === 'borrar' && (
        <HojaBorrar cuenta={hoja.c} esSel={hoja.c.id === datos.sel} otras={cuentas.filter((x) => x.id !== hoja.c.id)}
          onCerrar={() => setHoja(null)} onBorrar={() => borrar(hoja.c)} />
      )}
      {activo && hoja?.k === 'eliminada' && (
        <PantallaEliminada cuenta={hoja.c} sinCuentas={cuentas.length === 0} onContinuar={() => setHoja(hoja.elegir ? { k: 'elegirPago', c: hoja.c } : null)} />
      )}
      {activo && hoja?.k === 'elegirPago' && <HojaElegirPago otras={cuentas} onElegir={elegirTrasBorrar} />}
      {activo && hoja?.k === 'confirmar' && (
        <Hoja onCerrar={() => setHoja(null)} etiqueta="Confirma que eres tú">
          <div className="pf-bio">
            <span className="pf-bio__picto"><img src={`${A}identidad.svg`} alt="" width={48} height={48} /></span>
            <h2 className="pf-hoja__t">Confirma que eres tú</h2>
            <p className="pf-hoja__sub">Usa tu huella o rostro para guardar el cambio.</p>
          </div>
          <button className="btn-primario" onClick={() => conRostro(hoja.accion, hoja.cuenta)}>Usar huella o rostro</button>
          <button className="pf-sec" onClick={() => setHoja({ k: 'clave', accion: hoja.accion, cuenta: hoja.cuenta })}>Usar mi clave</button>
        </Hoja>
      )}
      {activo && hoja?.k === 'clave' && (
        <HojaClave onCerrar={() => setHoja(null)} onOk={() => aplicar(hoja.accion, hoja.cuenta)} />
      )}
    </>
  );
}

export function MedioPago({ nav, ctx, activo, abrirAgregar }: { nav: Nav; ctx: PerfilCtx; activo: boolean; abrirAgregar?: boolean }) {
  const { datos } = ctx;
  const [sel, setSel] = useState<string | null>(datos.sel);
  const [confirmar, setConfirmar] = useState<Cuenta | null>(null);
  const [clave, setClave] = useState<Cuenta | null>(null);
  useEffect(() => { ctx.setAviso(null); }, []);
  // Si los datos cambian (otra cuenta confirmada o eliminada), la selección visible vuelve a la guardada
  useEffect(() => { setSel(datos.sel); }, [datos.sel, datos.cuentas.length]);
  const elegida = datos.cuentas.find((c) => c.id === sel);
  const cambio = sel !== datos.sel && !!elegida;
  const aplicar = (c: Cuenta) => {
    setConfirmar(null); setClave(null);
    ctx.setDatos({ ...datos, sel: c.id });
    ctx.setAviso({ tipo: 'ok', t: '¡Listo! Cambiamos tu cuenta de pago', d: 'Se aplica desde tu próximo pago.' });
  };
  return (
    <div className="screen pf">
      <Encabezado titulo="Cuentas bancarias" onVolver={nav.back} />
      {activo && <AvisoCambio aviso={ctx.aviso} onCerrar={() => ctx.setAviso(null)} />}
      <main className={'pf__cont pf__cont--mp' + (cambio ? ' pf__cont--pie' : '')}>
        <div className="pf-card__enc pf-mp__enc">
          <h2 className="pf-card__h">Tus cuentas</h2>
          <p className="pf-card__sub">Elige en cuál quieres recibir tus pagos.</p>
        </div>
        <GestorCuentas ctx={ctx} activo={activo} sel={sel} setSel={setSel} abrirAgregar={abrirAgregar} />
        <p className="pf-acciones__aviso"><i className="fa-regular fa-id-card" />Para agregar o cambiar una cuenta te pediremos tu huella o rostro. Te avisaremos por correo.</p>
        {cambio && elegida && (
          <div className="pf-acciones">
            <button className="btn-primario" onClick={() => setConfirmar(elegida)}>Recibir mis pagos en {elegida.banco}</button>
          </div>
        )}
      </main>
      {activo && confirmar && (
        <Hoja onCerrar={() => setConfirmar(null)} etiqueta="Confirma que eres tú">
          <div className="pf-bio">
            <span className="pf-bio__picto"><img src={`${A}identidad.svg`} alt="" width={48} height={48} /></span>
            <h2 className="pf-hoja__t">Confirma que eres tú</h2>
            <p className="pf-hoja__sub">Usa tu huella o rostro para guardar el cambio.</p>
          </div>
          <button className="btn-primario" onClick={() => { const c = confirmar; setConfirmar(null); ctx.pedirBio(() => aplicar(c)); }}>Usar huella o rostro</button>
          <button className="pf-sec" onClick={() => { setClave(confirmar); setConfirmar(null); }}>Usar mi clave</button>
        </Hoja>
      )}
      {activo && clave && <HojaClave onCerrar={() => setClave(null)} onOk={() => aplicar(clave)} />}
    </div>
  );
}

/* Confirmar con la clave (alternativa a la biometría) */
function HojaClave({ onCerrar, onOk }: { onCerrar: () => void; onOk: () => void }) {
  const [clave, setClave] = useState('');
  const [ver, setVer] = useState(false);
  const [cargando, setCargando] = useState(false);
  const listo = clave.length >= 4 && !cargando;
  return (
    <Hoja onCerrar={onCerrar} etiqueta="Ingresa tu clave" cerrar>
      <div className="pf-hoja__enc">
        <h2 className="pf-hoja__t">Ingresa tu clave</h2>
        <p className="pf-hoja__sub">La misma que usas para entrar a la app.</p>
      </div>
      <div className="pf-clave">
        <Input label="Clave" icono="fa-solid fa-lock" value={clave} tipo={ver ? 'text' : 'password'} onChange={setClave} autoFocus autoComplete="current-password"
          derecha={<button type="button" className="inp__ojo" aria-label={ver ? 'Ocultar clave' : 'Mostrar clave'} onMouseDown={(e) => e.preventDefault()} onClick={() => setVer(!ver)}>
            <i className={`fa-regular ${ver ? 'fa-eye-slash' : 'fa-eye'}`} /></button>} />
      </div>
      <button className={'btn-primario' + (listo ? '' : ' is-off')} onClick={() => { if (!listo) return; setCargando(true); setTimeout(onOk, 700); }}>
        {cargando ? <span className="spinner-anillo spinner-anillo--btn" aria-label="Confirmando" /> : 'Confirmar'}
      </button>
      <button className="pf-sec" onClick={onCerrar}>Cancelar</button>
    </Hoja>
  );
}

/* MP-29b · Agregar cuenta (+ MP-29d Elegir banco, MP-29e Tipo de cuenta) */
function HojaAgregar({ existentes, onCerrar, onAgregar }: { existentes: Cuenta[]; onCerrar: () => void; onAgregar: (c: Cuenta) => void }) {
  const [banco, setBanco] = useState('');
  const [tipo, setTipo] = useState('');
  const [num, setNum] = useState('');
  const [toc, setToc] = useState(false);
  const [lista, setLista] = useState<null | 'banco' | 'tipo'>(null);
  const numOk = /^\d{8,12}$/.test(num);
  const repetida = existentes.some((c) => c.banco === banco && termina(c).endsWith(num.slice(-4)) && num.length >= 4);
  const errBanco = toc && !banco ? 'Elige tu banco.' : '';
  const errTipo = toc && !tipo ? 'Elige el tipo de cuenta.' : '';
  const errNum = toc && !numOk ? 'Ingresa solo números, entre 8 y 12 dígitos.' : repetida ? 'Esta cuenta ya está en tu lista.' : '';
  const listo = banco && tipo && numOk && !repetida;
  return (
    <>
      <Hoja onCerrar={onCerrar} etiqueta="Agregar cuenta">
        <div className="pf-hoja__enc">
          <h2 className="pf-hoja__t">Agregar cuenta</h2>
          <p className="pf-hoja__sub">Debe estar a tu nombre.</p>
        </div>
        <CampoLista label="Banco" value={banco} placeholder="Selecciona tu banco" onAbrir={() => setLista('banco')} error={errBanco || undefined} />
        <CampoLista label="Tipo de cuenta" value={tipo} placeholder="Selecciona el tipo de cuenta" onAbrir={() => setLista('tipo')} error={errTipo || undefined} />
        <Input label="Número de cuenta" icono="credit-card" value={num} modo="numeric" placeholder="Ej.: 12345678" max={12} onChange={(v) => setNum(v.replace(/\D/g, ''))}
          estado={errNum ? 'Error' : 'Default'} ayuda={errNum || 'Solo números. Lo encuentras en tu cartola o app del banco.'} />
        <p className="pf-acciones__aviso"><i className="fa-regular fa-id-card" />Te pediremos tu huella o rostro y te avisaremos por correo cuando el cambio esté listo.</p>
        <button className={'btn-primario' + (listo ? '' : ' is-off')} onClick={() => {
          setToc(true);
          if (listo) onAgregar({ id: 'n' + Date.now(), banco, detalle: `${tipo} · termina en ${num.slice(-4)}` });
        }}>Agregar cuenta</button>
        <button className="pf-sec" onClick={onCerrar}>Cancelar</button>
      </Hoja>
      {lista === 'banco' && <HojaLista titulo="Elige tu banco" opciones={BANCOS} valor={banco} buscar onElegir={(b) => { setBanco(b); setLista(null); }} onCerrar={() => setLista(null)} />}
      {lista === 'tipo' && <HojaLista titulo="Tipo de cuenta" opciones={TIPOS} valor={tipo} onElegir={(t) => { setTipo(t); setLista(null); }} onCerrar={() => setLista(null)} />}
    </>
  );
}

function HojaLista({ titulo, opciones, valor, buscar, onElegir, onCerrar }: { titulo: string; opciones: string[]; valor: string; buscar?: boolean; onElegir: (v: string) => void; onCerrar: () => void }) {
  const [q, setQ] = useState('');
  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const vis = opciones.filter((o) => norm(o).includes(norm(q.trim())));
  return (
    <Hoja onCerrar={onCerrar} etiqueta={titulo}>
      <h2 className="pf-hoja__t">{titulo}</h2>
      {buscar && (
        <label className="pf-buscar">
          <i className="fa-solid fa-magnifying-glass" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Busca tu banco" aria-label="Busca tu banco" />
        </label>
      )}
      <ul className="pf-opciones" role="listbox" aria-label={titulo}>
        {vis.map((o) => (
          <li key={o}>
            <button role="option" aria-selected={o === valor} className={o === valor ? 'is-on' : ''} onClick={() => onElegir(o)}>
              {o}{o === valor && <i className="fa-regular fa-circle-check" />}
            </button>
          </li>
        ))}
        {vis.length === 0 && <li className="pf-opciones__vacio">No encontramos «{q}». Revisa cómo lo escribiste.</li>}
      </ul>
    </Hoja>
  );
}

/* Paso 1 · Confirmar la eliminación */
function HojaBorrar({ cuenta, esSel, otras, onCerrar, onBorrar }: { cuenta: Cuenta; esSel: boolean; otras: Cuenta[]; onCerrar: () => void; onBorrar: () => void }) {
  const [eliminando, setEliminando] = useState(false);
  const unica = otras.length === 0;
  const eliminar = () => { if (eliminando) return; setEliminando(true); setTimeout(onBorrar, 700); };
  return (
    <Hoja onCerrar={() => !eliminando && onCerrar()} etiqueta={`Eliminar ${cuenta.banco}`}>
      <div className="pf-bio">
        <span className="pf-bio__picto pf-bio__picto--borrar"><i className="fa-regular fa-trash-can" /></span>
        <h2 className="pf-hoja__t">¿Eliminar {cuenta.banco}?</h2>
        <p className="pf-hoja__sub">
          {cuenta.detalle}.{' '}
          {unica ? 'Es tu única cuenta: si la eliminas, no tendrás dónde recibir tus pagos hasta que agregues otra.'
            : esSel ? 'Hoy recibes tus pagos aquí.' : 'Se quitará de tu lista.'}
        </p>
      </div>
      <button className="btn-primario btn-peligro" onClick={eliminar} aria-disabled={eliminando}>
        {eliminando ? <span className="spinner-anillo spinner-anillo--btn" aria-label="Eliminando" /> : 'Sí, eliminar'}
      </button>
      <button className="pf-sec" onClick={onCerrar} disabled={eliminando}>Cancelar</button>
    </Hoja>
  );
}

/* Paso 2 · Pantalla de éxito: se muestra 3 s y sigue sola (sin botón) */
function PantallaEliminada({ cuenta, sinCuentas, onContinuar }: { cuenta: Cuenta; sinCuentas: boolean; onContinuar: () => void }) {
  useEffect(() => { const t = setTimeout(onContinuar, 3000); return () => clearTimeout(t); }, []);
  return enApp(
    <div className="pf-exito" role="status" aria-live="polite">
      <div className="pf-exito__cont">
        <span className="pf-exito__ico" aria-hidden>
          <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" pathLength={1} /><path d="M15 27l7 7 15-16" pathLength={1} /></svg>
        </span>
        <h2 className="pf-exito__t">Eliminamos tu {nombreCuenta(cuenta)}</h2>
        <p className="pf-exito__d">{sinCuentas ? 'Agrega una cuenta para volver a recibir tus pagos.' : 'Ya no aparece en tu lista de cuentas.'}</p>
      </div>
    </div>
  );
}

/* Paso 3 · Solo si la eliminada era la cuenta de pagos y quedan otras */
function HojaElegirPago({ otras, onElegir }: { otras: Cuenta[]; onElegir: (id: string | null) => void }) {
  const [elegida, setElegida] = useState<string | null>(otras[0]?.id ?? null);
  return (
    <Hoja onCerrar={() => onElegir(null)} etiqueta="Dónde recibir tus pagos">
      <div className="pf-hoja__enc">
        <h2 className="pf-hoja__t">¿Dónde quieres recibir tus pagos?</h2>
        <p className="pf-hoja__sub">Te recomendamos elegir una de tus cuentas para seguir recibiendo tus pagos sin atrasos.</p>
      </div>
      <div className="pf-elegir" role="radiogroup" aria-label="Dónde recibir tus pagos">
        {otras.map((c) => {
          const on = elegida === c.id;
          return (
            <button key={c.id} className={'pf-elegir__op' + (on ? ' is-on' : '')} role="radio" aria-checked={on} onClick={() => setElegida(c.id)}>
              {on ? <img src={`${A}radio-on.svg`} alt="" width={24} height={24} /> : <span className="pf-cb__radio pf-cb__radio--off" />}
              <span className="pf-cb__txt">
                <span className="pf-cb__fila"><b>{c.banco}</b></span>
                <span className="pf-cb__det">{c.detalle}</span>
              </span>
            </button>
          );
        })}
      </div>
      <button className="btn-primario" onClick={() => onElegir(elegida)}>Recibir mis pagos aquí</button>
      <button className="pf-sec" onClick={() => onElegir(null)}>Elegir más tarde</button>
    </Hoja>
  );
}

/* ---------- v2 · Editar mis datos · verificar cada dato ----------
   Correo y dirección se verifican con un código al correo; el celular, con un código por SMS.
   «Guardar cambios» se activa cuando todos los datos cambiados están verificados y pide biometría una sola vez. */
type DatoV = 'correo' | 'cel' | 'dir';
const DATOS_V: DatoV[] = ['correo', 'cel', 'dir'];
const NORM_V: Record<DatoV, (x: string) => string> = {
  correo: (x) => x.trim().toLowerCase(),
  cel: digitos,
  dir: (x) => x.trim().replace(/\s+/g, ' '),
};
// Solo el correo se verifica con código (OTP); celular y dirección se confirman con la biometría al guardar
const CON_CODIGO: DatoV[] = ['correo'];
const VERIFICADO_TXT: Record<DatoV, string> = { correo: 'Correo verificado', cel: 'Celular verificado', dir: 'Dirección verificada' };
const PENDIENTE_TXT: Record<DatoV, string> = { correo: 'tu correo nuevo', cel: 'tu celular nuevo', dir: 'tu nueva dirección' };
const DATO_TXT: Record<DatoV, string> = { correo: 'correo', cel: 'celular', dir: 'dirección' };
const LISTA_TXT: Record<DatoV, string> = { correo: 'correo', cel: 'teléfono', dir: 'dirección' };
type HojaV = null | { k: 'codigo'; d: DatoV } | { k: 'pausa'; d: DatoV } | { k: 'bioFallo' } | { k: 'salir' };

function EditarDatos({ ctx, activo, cargando, onVolver, onGuardado }: { ctx: PerfilCtx; activo: boolean; cargando: boolean; onVolver: () => void; onGuardado: () => void }) {
  const { datos } = ctx;
  const ini: Record<DatoV, string> = { correo: datos.correo, cel: fmtCel(datos.cel), dir: fmtDom(datos.dom) };
  const [v, setV] = useState<Record<DatoV, string>>(ini);
  const [ok, setOk] = useState<Record<DatoV, string>>({ correo: '', cel: '', dir: '' });
  const [toc, setToc] = useState<Record<DatoV, boolean>>({ correo: false, cel: false, dir: false });
  const [hoja, setHoja] = useState<HojaV>(null);
  const intentosBio = useRef(0);
  // Cuenta donde recibir los pagos: se elige aquí y se guarda junto con los datos de contacto
  const [sel, setSel] = useState<string | null>(datos.sel);
  useEffect(() => { if (sel && !datos.cuentas.some((c) => c.id === sel)) setSel(datos.sel); }, [datos.cuentas.length, datos.sel]);
  const cuentaNueva = sel !== datos.sel ? datos.cuentas.find((c) => c.id === sel) ?? null : null;

  const cambio = (d: DatoV) => NORM_V[d](v[d]) !== NORM_V[d](ini[d]);
  const verificado = (d: DatoV) => cambio(d) && ok[d] === NORM_V[d](v[d]);
  const valido: Record<DatoV, boolean> = { correo: correoOk(v.correo), cel: celOk(v.cel), dir: !errorDir(v.dir) };
  const err: Record<DatoV, string> = {
    correo: toc.correo ? errorCorreo(v.correo) : '',
    cel: errorCel(v.cel, toc.cel),
    dir: toc.dir ? errorDir(v.dir) : '',
  };
  const cambiados = DATOS_V.filter(cambio);
  const pendientes = cambiados.filter((d) => CON_CODIGO.includes(d) && !verificado(d));
  const hayErr = cambiados.some((d) => !valido[d]);
  const hayCambios = cambiados.length > 0 || !!cuentaNueva;
  const listo = hayCambios && pendientes.length === 0 && !hayErr;

  const set = (d: DatoV, x: string) => { setV({ ...v, [d]: d === 'cel' ? fmtCel(x) : x }); if (ctx.aviso?.tipo === 'error') ctx.setAviso(null); };
  const pedirCodigo = (d: DatoV) => {
    setToc({ ...toc, [d]: true });
    if (!valido[d]) return;
    ctx.setAviso(null); setHoja({ k: 'codigo', d });
  };
  // La dirección se confirma en el correo: el nuevo si ya se verificó, si no el actual
  const correoDestino = verificado('correo') ? v.correo.trim() : datos.correo;

  const guardar = () => {
    if (!listo) return;
    const snap = { ...v };
    const cambio2 = cambiados;
    const cuenta2 = cuentaNueva;
    setHoja(null);
    ctx.pedirBio(() => {
      if (/falla/i.test(snap.correo) && intentosBio.current === 0) { intentosBio.current++; setHoja({ k: 'bioFallo' }); return; }
      if (/error/i.test(snap.correo) || /error/i.test(snap.dir)) {
        ctx.setAviso({ tipo: 'error', t: 'Ups, no pudimos guardar tus datos', d: 'Tus cambios siguen aquí. Inténtalo de nuevo.' });
        return;
      }
      intentosBio.current = 0;
      ctx.setDatos({
        ...datos,
        correo: snap.correo.trim(),
        cel: fmtCel(snap.cel),
        dom: cambio2.includes('dir') ? { ...datos.dom, ...partirDir(snap.dir), depto: '' } : datos.dom,
        sel: cuenta2 ? cuenta2.id : datos.sel,
      });
      const l = cambio2.map((d) => LISTA_TXT[d]);
      const txt = l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : l[0];
      const dCont = txt ? `${txt[0].toUpperCase()}${txt.slice(1)} al día.` : '';
      const dCta = cuenta2 ? `Recibirás tus pagos en ${nombreCuenta(cuenta2)} desde el próximo pago.` : '';
      ctx.setAviso({ tipo: 'ok', t: '¡Listo! Guardamos tus datos', d: [dCont, dCta].filter(Boolean).join(' ') });
      onGuardado();
    });
  };

  // Función (no componente) para que el botón no se vuelva a montar al salir del campo y el toque no se pierda
  const estado = (d: DatoV) => {
    // Hasta que el dato esté completo y bien escrito no se ofrece verificar
    if (!cambio(d) || err[d] || !valido[d] || !CON_CODIGO.includes(d)) return null;
    if (verificado(d)) return <p className="pf-ver is-ok" role="status"><i className="fa-regular fa-circle-check" />{VERIFICADO_TXT[d]}</p>;
    return (
      <div className="pf-ver">
        <span className="pf-ver__pend"><i className="fa-solid fa-circle-exclamation" />Sin verificar</span>
        <button className="pf-ver__btn" onClick={() => pedirCodigo(d)}>Verificar</button>
      </div>
    );
  };

  let pie: React.ReactNode;
  if (listo) pie = <><i className="fa-regular fa-id-card" />Todo listo. Al guardar te pediremos tu huella o rostro una sola vez.</>;
  else if (hayErr) pie = <><i className="fa-regular fa-circle-question" />Revisa {cambiados.filter((d) => !valido[d]).length > 1 ? 'los datos marcados' : 'el dato marcado'} para poder verificar y guardar.</>;
  else if (pendientes.length > 1) pie = <><i className="fa-regular fa-circle-question" />Para guardar, verifica los {pendientes.length} datos que cambiaste.</>;
  else if (pendientes.length === 1) pie = <><i className="fa-regular fa-circle-question" />Para guardar, primero verifica {PENDIENTE_TXT[pendientes[0]]} con el código que te enviaremos.</>;
  else pie = <><i className="fa-regular fa-id-card" />Si cambias tu correo, te enviaremos un código para verificarlo. Al guardar te pediremos tu huella o rostro.</>;

  const hd = hoja && (hoja.k === 'codigo' || hoja.k === 'pausa') ? hoja.d : null;
  // Salir con cambios sin guardar: se avisa antes de perderlos
  const volver = () => { if (hayCambios) { ctx.setAviso(null); setHoja({ k: 'salir' }); } else onVolver(); };
  const nVerif = cambiados.filter(verificado).length;
  return (
    <div className="screen pf">
      <Encabezado titulo="Editar mis datos" onVolver={volver} />
      {activo && <AvisoCambio aviso={ctx.aviso} onCerrar={() => ctx.setAviso(null)} />}
      <main className="pf__cont pf__cont--pie pf__cont--ed">
        <Identidad ctx={ctx} />
        {cargando ? <SkEdicion /> : <>
        <section className="pf-card">
          <h2 className="pf-card__h pf-card__h--solo">Datos de contacto</h2>
          <p className="pf-card__sub">Cambia lo que necesites y guarda todo de una vez. Solo tu correo se verifica con un código.</p>
          <div className="pf-ed">
            <div className="pf-ed__campo">
              <CampoCorreo value={v.correo} onChange={(x) => set('correo', x)} tocado={toc.correo} onBlur={() => setToc((t) => ({ ...t, correo: true }))} />
              {estado('correo')}
            </div>
          </div>
          <div className="pf-ed">
            <div className="pf-ed__campo">
              <Input label="Teléfono celular" icono="fa-solid fa-mobile-screen" value={v.cel} tipo="tel" modo="tel" prefijo="+56" onChange={(x) => set('cel', x)}
                onBlur={() => setToc((t) => ({ ...t, cel: true }))} estado={err.cel ? 'Error' : 'Default'} ayuda={err.cel || ayudaCel(v.cel) || undefined} />
              {estado('cel')}
            </div>
          </div>
          <div className="pf-ed">
            <div className="pf-ed__campo">
              <CampoDireccion value={v.dir} onChange={(x) => set('dir', x)} tocado={toc.dir} onBlur={() => setToc((t) => ({ ...t, dir: true }))} />
              {estado('dir')}
            </div>
          </div>
          <div className="pf-card__sep" role="presentation" />
          <h2 className="pf-card__h pf-card__h--solo">Cuentas bancarias</h2>
          <p className="pf-card__sub">Elige en cuál quieres recibir tus pagos. Agregar o eliminar una cuenta se confirma al momento con tu huella o rostro.</p>
          <GestorCuentas ctx={ctx} activo={activo} sel={sel} setSel={setSel} alElegir={(c) => setSel(c.id)} />
        </section>
        <div className="pf-acciones">
          <p className="pf-acciones__aviso">{pie}</p>
          <button className={'btn-primario' + (listo ? '' : ' is-off')} onClick={guardar} aria-disabled={!listo}>Guardar cambios</button>
          <button className="pf-sec pf-sec--cancelar" onClick={volver}>Cancelar</button>
        </div>
        </>}
      </main>

      {activo && hoja?.k === 'codigo' && hd && (
        <HojaCodigo key={hd} canal={hd === 'cel' ? 'sms' : 'correo'}
          destino={hd === 'cel' ? `+56 ${v.cel}` : hd === 'correo' ? v.correo.trim() : correoDestino}
          titulo={hd === 'correo' ? 'Verifica tu correo nuevo' : hd === 'cel' ? 'Verifica tu celular nuevo' : 'Confirma tu nueva dirección'}
          sub={hd === 'cel'
            ? <>Te enviamos un código de 10 caracteres por SMS al <b className="pf-dest">+56 {v.cel}</b>. Vence en 2 minutos.</>
            : <>Te enviamos un código de 10 caracteres a <b className="pf-dest">{hd === 'correo' ? v.correo.trim() : correoDestino}</b>. Vence en 2 minutos.</>}
          etiquetaCod="Código de verificación"
          onCerrar={() => setHoja(null)}
          onOk={() => { setOk({ ...ok, [hd]: NORM_V[hd](v[hd]) }); setHoja(null); }}
          onPausa={() => setHoja({ k: 'pausa', d: hd })} />
      )}
      {activo && hoja?.k === 'pausa' && hd && (
        <HojaPausa canal={hd === 'cel' ? 'sms' : 'correo'} dato={DATO_TXT[hd]} hayOtros={cambiados.some((d) => d !== hd)}
          onCerrar={() => setHoja(null)}
          onVolverAnterior={() => { setV({ ...v, [hd]: ini[hd] }); setHoja(null); }} />
      )}
      {activo && hoja?.k === 'salir' && (
        <Hoja onCerrar={() => setHoja(null)} etiqueta="¿Salir sin guardar?">
          <div className="pf-bio">
            <span className="pf-bio__picto pf-bio__picto--alerta"><i className="fa-regular fa-floppy-disk" /></span>
            <h2 className="pf-hoja__t">¿Salir sin guardar?</h2>
            <p className="pf-hoja__sub">
              Si sales ahora, perderás los cambios en tu {[...cambiados.map((d) => LISTA_TXT[d]), ...(cuentaNueva ? ['cuenta de pago'] : [])].join(', ').replace(/, ([^,]*)$/, ' y $1')}
              {nVerif ? ' y tendrás que volver a verificarlos.' : '.'}
            </p>
          </div>
          <button className="btn-primario" onClick={() => setHoja(null)}>Seguir editando</button>
          <button className="pf-sec pf-sec--peligro" onClick={() => { setHoja(null); onVolver(); }}>Salir sin guardar</button>
        </Hoja>
      )}
      {activo && hoja?.k === 'bioFallo' && (
        <HojaBioFallo correo={cambio('correo')} cel={false} dir={false} onReintentar={guardar} onVolver={() => setHoja(null)} />
      )}
    </div>
  );
}

/* Skeletons de Mi perfil v2: mismas formas que el contenido que reemplazan */
function SkTarjetas() {
  return (
    <div className="sk-col pf-sk" aria-busy="true" aria-label="Cargando">
      <div className="pf-card"><Sk w="55%" h={20} r={6} />
        {[0, 1, 2].map((k) => <div key={k} className="pf-sk__fila"><Sk w={24} h={24} r={12} /><div className="pf-sk__txt"><Sk w="40%" h={12} r={6} /><Sk w="75%" h={14} r={6} /></div></div>)}
        <div className="pf-card__sep" />
        <Sk w="45%" h={20} r={6} /><Sk w="70%" h={14} r={6} />
        <div className="pf-sk__fila"><Sk w={24} h={24} r={12} /><div className="pf-sk__txt"><Sk w="35%" h={12} r={6} /><Sk w="60%" h={14} r={6} /></div></div>
        <Sk h={44} r={22} style={{ marginTop: 10 }} />
      </div>
    </div>
  );
}
function SkEdicion() {
  return (
    <>
      <div className="sk-col pf-sk" aria-busy="true" aria-label="Cargando">
        <div className="pf-card"><Sk w="55%" h={20} r={6} /><Sk w="85%" h={14} r={6} />
          {[0, 1, 2].map((k) => <div key={k} className="pf-sk__campo"><Sk w={24} h={24} r={12} style={{ marginTop: 45 }} /><div className="pf-sk__txt"><Sk w="45%" h={14} r={6} /><Sk h={50} r={12} /></div></div>)}
          <div className="pf-card__sep" />
          <Sk w="45%" h={20} r={6} /><Sk w="85%" h={14} r={6} />
          {[0, 1].map((k) => <Sk key={k} h={72} r={16} />)}
        </div>
      </div>
      <div className="pf-acciones pf-sk__pie"><Sk w="80%" h={14} r={6} /><Sk h={50} r={25} /></div>
    </>
  );
}
