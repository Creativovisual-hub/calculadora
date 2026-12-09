import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Nav } from '../App';
import { Sk } from '../ui/Skeleton';

/* Mi Perfil v4 (Figma «Userflow · Mi perfil v4», sección 994:21631). Tres áreas:
   · Datos de contacto: correo + teléfono en una hoja, un solo código (correo; SMS si solo cambia el teléfono) y biometría una vez.
   · Domicilio: su propia hoja, se guarda sin código ni biometría.
   · Medios de pago: su propia pantalla; agregar o cambiar la cuenta se confirma con huella o rostro.
   Para probar los casos de error en el prototipo:
   · «Pegar código» pega el código correcto (Hb7Kq2Xm9P). Cualquier otro código de 10 caracteres es incorrecto; al 3.er intento se pausa.
   · El código «Vencido123» simula un código vencido.
   · Un correo con «falla» hace fallar la primera biometría; un correo o calle con «error» simula un error al guardar. */
const A = '/a/perfil/';

export type Cuenta = { id: string; banco: string; detalle: string };
export type Domicilio = { region: string; comuna: string; calle: string; depto: string };
export type DatosPerfil = { correo: string; cel: string; dom: Domicilio; cuentas: Cuenta[]; sel: string | null };
export type Aviso = { tipo: 'ok' | 'error'; t: string; d: string } | null;

export const PERFIL_INICIAL: DatosPerfil = {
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
const CODIGO_OK = 'Hb7Kq2Xm9P';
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
      <Input label="Correo electrónico" value={value} tipo="email" modo="email" onChange={(v) => onChange(v.replace(/\s/g, ''))}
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
      <Input label="Dirección" value={value} onChange={onChange} placeholder="Calle y número, comuna"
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

function Identidad() {
  return (
    <section className="pf-id">
      <div className="pf-id__avatar">
        <img className="pf-id__picto" src={`${A}cumbre.svg`} alt="" />
        <span className="pf-id__cambiar" aria-hidden><i className="fa-regular fa-pen-to-square" /></span>
      </div>
      <p className="pf-id__nombre">María Valdés</p>
      <p className="pf-id__rut">RUT 12.345.678-9</p>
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
      <div><b>{aviso.t}</b><span>{aviso.d}</span></div>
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

function Actualizado() {
  return <span className="pf-act"><i className="fa-solid fa-circle-check" />Actualizado</span>;
}

/* ---------- F-01 / F-05 / F-07 · Mi perfil (3 áreas) ---------- */
type Cambiado = { correo?: boolean; cel?: boolean; dom?: boolean };
type HojaPerfil =
  | null
  | { k: 'contacto'; campo?: Campo }
  | { k: 'codigo'; canal: 'correo' | 'sms' }
  | { k: 'pausa'; canal: 'correo' | 'sms' }
  | { k: 'bioFallo' }
  | { k: 'domicilio' };
type Borrador = { correo: string; cel: string; verificado: boolean };
/* juntos: correo + teléfono en una hoja (v4). separado: cada dato con su Editar, su hoja y su código (v4 · por campo).
   verificar: pantalla «Editar mis datos» con correo, celular y dirección; cada dato cambiado se verifica con su código (v2 · verificar cada dato). */
export type ModoContacto = 'juntos' | 'separado' | 'verificar';
const SIGUIENTE: Record<ModoContacto, ModoContacto> = { juntos: 'separado', separado: 'verificar', verificar: 'juntos' };
const NOMBRE_MODO: Record<ModoContacto, string> = { juntos: 'correo y teléfono juntos', separado: 'cada dato por separado', verificar: 'verificar cada dato' };
type Campo = 'correo' | 'cel';

export function MiPerfil({ nav, ctx, activo, modo, onModo }: { nav: Nav; ctx: PerfilCtx; activo: boolean; modo: ModoContacto; onModo: (m: ModoContacto) => void }) {
  const { datos } = ctx;
  const [hoja, setHoja] = useState<HojaPerfil>(null);
  const [borr, setBorr] = useState<Borrador>({ correo: datos.correo, cel: datos.cel, verificado: false });
  const [banner, setBanner] = useState<string | null>(null);
  const [cambiado, setCambiado] = useState<Cambiado>({});
  const intentosBio = useRef(0);
  const [campo, setCampo] = useState<Campo | undefined>(undefined);
  const separado = modo === 'separado';
  const verificar = modo === 'verificar';
  // v2: «Editar mis datos» se abre en la misma pantalla (skeleton y luego el formulario), sin transición de pantalla
  const [editando, setEditando] = useState(false);
  const [sk, setSk] = useState(false);
  const tSk = useRef(0);
  const conSkeleton = (f: () => void, ms: number) => { f(); setSk(true); clearTimeout(tSk.current); tSk.current = window.setTimeout(() => setSk(false), ms); };
  useEffect(() => () => clearTimeout(tSk.current), []);
  const abrirEdicion = () => { ctx.setAviso(null); conSkeleton(() => setEditando(true), 700); };
  const salirEdicion = () => conSkeleton(() => setEditando(false), 500);

  const abrirContacto = (c?: Campo) => { setBorr({ correo: datos.correo, cel: datos.cel, verificado: false }); setCampo(c); ctx.setAviso(null); setHoja({ k: 'contacto', campo: c }); };
  const cambioCorreo = borr.correo.trim() !== datos.correo;
  const cambioCel = digitos(borr.cel) !== digitos(datos.cel);

  // F-02 → ¿Qué cambiaste? → código al correo (correo o los dos) o por SMS (solo teléfono). Si ya se verificó, directo a la biometría.
  const guardarContacto = (b: Borrador) => {
    setBorr(b);
    const cc = b.correo.trim() !== datos.correo, cl = digitos(b.cel) !== digitos(datos.cel);
    if (!cc && !cl) { setHoja(null); return; }
    if (b.verificado) { biometria(b); return; }
    setHoja({ k: 'codigo', canal: cc ? 'correo' : 'sms' });
  };

  // F-04 · Biometría una vez → ¿Biometría OK? → ¿Se guardó bien? → F-05
  const biometria = (b: Borrador) => {
    const v = { ...b, verificado: true };
    setBorr(v); setHoja(null);
    ctx.pedirBio(() => {
      if (/falla/i.test(v.correo) && intentosBio.current === 0) { intentosBio.current++; setHoja({ k: 'bioFallo' }); return; }
      if (/error/i.test(v.correo)) {
        ctx.setAviso({ tipo: 'error', t: 'Ups, no pudimos guardar tus cambios', d: 'Siguen aquí. Inténtalo de nuevo.' });
        setHoja({ k: 'contacto', campo }); return;
      }
      const cc = v.correo.trim() !== datos.correo, cl = digitos(v.cel) !== digitos(datos.cel);
      ctx.setDatos({ ...datos, correo: v.correo.trim(), cel: fmtCel(v.cel) });
      intentosBio.current = 0;
      setCambiado({ correo: cc, cel: cl });
      setBanner(cc && cl ? 'Actualizamos tu correo y teléfono' : cc ? 'Actualizamos tu correo' : 'Actualizamos tu teléfono');
    });
  };

  const guardarDomicilio = (d: Domicilio) => {
    if (/error/i.test(d.calle)) { ctx.setAviso({ tipo: 'error', t: 'Ups, no pudimos guardar tu domicilio', d: 'Sigue aquí. Inténtalo de nuevo.' }); return false; }
    ctx.setDatos({ ...datos, dom: d });
    setHoja(null); setCambiado({ dom: true }); setBanner('Actualizamos tu domicilio');
    return true;
  };

  const cuentas = datos.cuentas;
  if (verificar && editando) return <EditarDatos ctx={ctx} activo={activo} cargando={sk} onVolver={salirEdicion} onGuardado={salirEdicion} />;
  return (
    <div className="screen pf">
      <Encabezado titulo="Mi perfil" onVolver={nav.back} />
      {activo && <AvisoCambio aviso={ctx.aviso} onCerrar={() => ctx.setAviso(null)} />}
      <main className="pf__cont">
        <Identidad />
        {verificar && sk ? <SkTarjetas /> : <>
        {banner && <p className="pf-banner" role="status"><i className="fa-solid fa-circle-check" />{banner}</p>}

        {verificar ? (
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
            <button className="pf-btn-editar" onClick={abrirEdicion}><i className="fa-regular fa-pen-to-square" />Editar datos</button>
          </section>
        ) : <>
        <section className="pf-card">
          <div className="pf-card__top">
            <h2 className="pf-card__h">Datos de contacto</h2>
            {!separado && <button className="pf-chip-editar" onClick={() => abrirContacto()} aria-label="Editar datos de contacto"><i className="fa-solid fa-pen" />Editar</button>}
          </div>
          <p className="pf-card__sub">{separado ? 'Cambia cada dato por separado.' : 'Correo y teléfono se cambian juntos.'}</p>
          <ul className="pf-lista">
            <li className="pf-dato">
              <span className="pf-dato__ico"><i className="fa-regular fa-envelope" /></span>
              <span className="pf-dato__txt"><span className="pf-dato__l">Correo electrónico</span><span className="pf-dato__v">{datos.correo}</span>{cambiado.correo && <Actualizado />}</span>
              {separado && <button className="pf-chip-editar pf-chip-editar--fila" onClick={() => abrirContacto('correo')} aria-label="Editar correo electrónico"><i className="fa-solid fa-pen" />Editar</button>}
            </li>
            <li className="pf-dato">
              <span className="pf-dato__ico"><img src={`${A}celular.svg`} alt="" width={24} height={24} /></span>
              <span className="pf-dato__txt"><span className="pf-dato__l">Teléfono celular</span><span className="pf-dato__v">+56 {datos.cel}</span>{cambiado.cel && <Actualizado />}</span>
              {separado && <button className="pf-chip-editar pf-chip-editar--fila" onClick={() => abrirContacto('cel')} aria-label="Editar teléfono celular"><i className="fa-solid fa-pen" />Editar</button>}
            </li>
          </ul>
        </section>

        <section className="pf-card">
          <div className="pf-card__top">
            <h2 className="pf-card__h">Domicilio</h2>
            <button className="pf-chip-editar" onClick={() => { ctx.setAviso(null); setHoja({ k: 'domicilio' }); }} aria-label="Editar domicilio"><i className="fa-solid fa-pen" />Editar</button>
          </div>
          <ul className="pf-lista">
            <li className="pf-dato">
              <span className="pf-dato__ico"><img src={`${A}ubicacion.svg`} alt="" width={22} height={22} /></span>
              <span className="pf-dato__txt"><span className="pf-dato__l">Domicilio</span><span className="pf-dato__v">{fmtDom(datos.dom) || 'Sin domicilio'}</span>{cambiado.dom && <Actualizado />}</span>
            </li>
          </ul>
        </section>
        </>}

        <section className="pf-card">
          <h2 className="pf-card__h pf-card__h--solo">Medios de pago</h2>
          <p className="pf-card__sub">Aquí te depositamos tus beneficios.</p>
          {cuentas.length === 0
            ? <Vacio onAgregar={() => nav.push('medioPago', 'agregar')} />
            : (
              <ul className="pf-lista">
                {cuentas.map((c) => (
                  <li key={c.id}>
                    <button className="pf-cuenta" onClick={() => nav.push('medioPago')}>
                      <span className="pf-dato__ico"><i className="fa-solid fa-building-columns" /></span>
                      <span className="pf-cuenta__txt">
                        <span>{nombreCuenta(c)}</span>
                        <b>{detalleFila(c, c.id === datos.sel)}</b>
                      </span>
                      <img src={`${A}chevron.svg`} alt="" width={20} height={20} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          {cuentas.length > 0 && !datos.sel && <p className="pf-nota"><i className="fa-solid fa-circle-info" />Aún no eliges dónde recibir tus pagos.</p>}
        </section>
        {/* Solo para el prototipo: alterna entre las dos versiones del flujo de contacto */}
        <p className="demo pf-demo">Versión: {NOMBRE_MODO[modo]} · <b role="button" tabIndex={0} onClick={() => { setHoja(null); setBanner(null); setCambiado({}); onModo(SIGUIENTE[modo]); }}>
          ver {NOMBRE_MODO[SIGUIENTE[modo]]}</b></p>
        </>}
      </main>

      {activo && hoja?.k === 'contacto' && (
        <HojaContacto inicial={borr} actual={datos} campo={hoja.campo} onCerrar={() => setHoja(null)} onGuardar={guardarContacto} />
      )}
      {activo && hoja?.k === 'codigo' && (
        <HojaCodigo canal={hoja.canal} destino={hoja.canal === 'correo' ? borr.correo.trim() : `+56 ${fmtCel(borr.cel)}`}
          onCerrar={() => setHoja(null)} onOk={() => biometria(borr)} onPausa={() => setHoja({ k: 'pausa', canal: hoja.canal })} />
      )}
      {activo && hoja?.k === 'pausa' && (
        <HojaPausa canal={hoja.canal} hayOtros={hoja.canal === 'correo' ? cambioCel : cambioCorreo}
          onCerrar={() => setHoja(null)}
          onVolverAnterior={() => {
            const b = hoja.canal === 'correo' ? { ...borr, correo: datos.correo } : { ...borr, cel: datos.cel };
            setBorr(b); setHoja({ k: 'contacto', campo });
          }} />
      )}
      {activo && hoja?.k === 'bioFallo' && (
        <HojaBioFallo correo={cambioCorreo} cel={cambioCel} onReintentar={() => biometria(borr)} onVolver={() => setHoja({ k: 'contacto', campo })} />
      )}
      {activo && hoja?.k === 'domicilio' && <HojaDomicilio inicial={datos.dom} onCerrar={() => setHoja(null)} onGuardar={guardarDomicilio} />}
    </div>
  );
}

/* ---------- Input (componente «Input» de Figma 898:15990) ---------- */
type EstadoInput = 'Default' | 'Error' | 'Success' | 'Disable';
function Input({ label, value, onChange, onBlur, estado = 'Default', ayuda, placeholder, tipo = 'text', modo, prefijo, max, contador, clase, autoFocus }: {
  label: string; value: string; onChange: (v: string) => void; onBlur?: () => void; estado?: EstadoInput; ayuda?: string; placeholder?: string;
  tipo?: string; modo?: 'email' | 'tel' | 'numeric' | 'text'; prefijo?: string; max?: number; contador?: boolean; clase?: string; autoFocus?: boolean;
}) {
  const id = useMemo(() => 'in-' + Math.random().toString(36).slice(2), []);
  return (
    <div className={`inp is-${estado.toLowerCase()}` + (clase ? ' ' + clase : '')}>
      <label className="inp__label" htmlFor={id}>{label}</label>
      <div className="inp__slot">
        {prefijo && <span className="inp__pre">{prefijo}</span>}
        <input id={id} type={tipo} inputMode={modo} value={value} placeholder={placeholder} disabled={estado === 'Disable'} maxLength={max} autoFocus={autoFocus}
          autoComplete="off" autoCapitalize="off" spellCheck={false}
          aria-invalid={estado === 'Error'} aria-describedby={ayuda ? id + '-h' : undefined}
          onChange={(e) => onChange(e.target.value)} onBlur={onBlur} />
        {contador && max && <span className="inp__cont">{value.length}/{max}</span>}
      </div>
      {ayuda && <p className="inp__help" id={id + '-h'}>{estado === 'Error' && <i className="fa-solid fa-circle-exclamation" />}{ayuda}</p>}
    </div>
  );
}

function Selector({ label, value, opciones, onChange, error, placeholder }: { label: string; value: string; opciones: string[]; onChange: (v: string) => void; error?: string; placeholder: string }) {
  return (
    <div className={'inp inp--sel' + (error ? ' is-error' : '')}>
      <label className="inp__label">{label}</label>
      <div className="inp__slot">
        <select value={value} onChange={(e) => onChange(e.target.value)} className={value ? '' : 'is-vacio'} aria-invalid={!!error}>
          <option value="" disabled>{placeholder}</option>
          {opciones.map((o) => <option key={o}>{o}</option>)}
        </select>
        <i className="fa-solid fa-chevron-down" />
      </div>
      {error && <p className="inp__help"><i className="fa-solid fa-circle-exclamation" />{error}</p>}
    </div>
  );
}

/* Campo que abre una hoja con la lista (banco, tipo de cuenta) */
function CampoLista({ label, value, placeholder, onAbrir, error }: { label: string; value: string; placeholder: string; onAbrir: () => void; error?: string }) {
  return (
    <div className={'inp inp--sel' + (error ? ' is-error' : '')}>
      <span className="inp__label">{label}</span>
      <button type="button" className="inp__slot inp__slot--btn" onClick={onAbrir} aria-haspopup="dialog">
        <span className={value ? '' : 'is-vacio'}>{value || placeholder}</span>
        <i className="fa-solid fa-chevron-down" />
      </button>
      {error && <p className="inp__help"><i className="fa-solid fa-circle-exclamation" />{error}</p>}
    </div>
  );
}

/* Hoja inferior genérica: velo + hoja que sube */
function Hoja({ children, onCerrar, etiqueta, cerrar }: { children: React.ReactNode; onCerrar: () => void; etiqueta: string; cerrar?: boolean }) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') onCerrar(); };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, [onCerrar]);
  return enApp(
    <div className="pf-modal" role="dialog" aria-modal="true" aria-label={etiqueta}>
      <div className="pf-modal__velo" onClick={onCerrar} />
      <div className="pf-modal__hoja">
        <span className="pf-modal__asa" />
        {cerrar && <button className="pf-modal__x" aria-label="Cerrar" onClick={onCerrar}><i className="fa-solid fa-xmark" /></button>}
        {children}
      </div>
    </div>
  );
}

/* ---------- F-02 · Hoja · Datos de contacto (correo + teléfono) ---------- */
function HojaContacto({ inicial, actual, campo, onCerrar, onGuardar }: { inicial: Borrador; actual: DatosPerfil; campo?: Campo; onCerrar: () => void; onGuardar: (b: Borrador) => void }) {
  const [correo, setCorreo] = useState(inicial.correo);
  const [cel, setCel] = useState(fmtCel(inicial.cel));
  const [toc, setToc] = useState({ correo: false, cel: false });
  const errCorreo = toc.correo ? errorCorreo(correo) : '';
  const errCel = errorCel(cel, toc.cel);
  // Si edita de nuevo lo ya verificado, hay que verificar otra vez
  const igualVerificado = inicial.verificado && correo.trim() === inicial.correo.trim() && digitos(cel) === digitos(inicial.cel);
  const hayCambios = correo.trim() !== actual.correo || digitos(cel) !== digitos(actual.cel);
  const titulo = campo === 'correo' ? 'Correo electrónico' : campo === 'cel' ? 'Teléfono celular' : 'Datos de contacto';
  const guardar = () => {
    setToc({ correo: true, cel: true });
    if (!correoOk(correo) || !celOk(cel)) return;
    onGuardar({ correo: correo.trim(), cel: fmtCel(cel), verificado: igualVerificado });
  };
  return (
    <Hoja onCerrar={onCerrar} etiqueta={titulo} cerrar>
      <h2 className="pf-hoja__t">{titulo}</h2>
      {campo !== 'cel' && <CampoCorreo value={correo} onChange={setCorreo} tocado={toc.correo}
        onBlur={() => setToc((t) => ({ ...t, correo: true }))} autoFocus={campo === 'correo'} />}
      {campo !== 'correo' && <Input label="Teléfono celular" value={cel} tipo="tel" modo="tel" prefijo="+56" onChange={(v) => setCel(fmtCel(v))}
        onBlur={() => setToc((t) => ({ ...t, cel: true }))} estado={errCel ? 'Error' : 'Default'} ayuda={errCel || ayudaCel(cel) || undefined} autoFocus={campo === 'cel'} />}
      {hayCambios && (
        <p className="pf-acciones__aviso"><i className="fa-regular fa-id-card" />
          {digitos(cel) !== digitos(actual.cel) && correo.trim() === actual.correo
            ? 'Te enviaremos un código por SMS y luego te pediremos tu huella o rostro una sola vez.'
            : 'Te enviaremos un código a tu correo y luego te pediremos tu huella o rostro una sola vez.'}
        </p>
      )}
      <button className={'btn-primario' + (errCorreo || errCel ? ' is-off' : '')} onClick={guardar}>Guardar cambios</button>
      <button className="pf-sec" onClick={onCerrar}>Cancelar</button>
    </Hoja>
  );
}

/* ---------- F-03 / F-03b · Código único (correo o SMS) · incorrecto · vencido ---------- */
const ESPERA = 45, VIGENCIA = 5 * 60, INTENTOS = 3;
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
  const pegar = async () => {
    let txt = '';
    try { txt = (await navigator.clipboard?.readText?.()) ?? ''; } catch { /* sin permiso: se usa el código del prototipo */ }
    txt = txt.trim();
    setCod(/^[A-Za-z0-9]{10}$/.test(txt) ? txt : CODIGO_OK);
    if (estado === 'mal') setEstado('');
  };
  const verificar = () => {
    if (!listo) return;
    setEstado('verificando');
    setTimeout(() => {
      if (cod === CODIGO_VENCIDO) { setEstado('vencido'); setCod(''); return; }
      if (cod === CODIGO_OK) { onOk(); return; }
      const f = fallos + 1; setFallos(f);
      if (f >= INTENTOS) { onPausa(); return; }
      setEstado('mal');
    }, 700);
  };
  const quedan = INTENTOS - fallos;
  const titulo = tituloP ?? (canal === 'correo' ? 'Revisa tu correo' : 'Revisa tu SMS');
  const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const ayuda = vencido ? 'Este código venció. Pide uno nuevo para continuar.'
    : estado === 'mal' ? `El código no coincide. Revisa mayúsculas y minúsculas. Te ${quedan === 1 ? 'queda 1 intento' : `quedan ${quedan} intentos`}.`
      : undefined;
  return (
    <Hoja onCerrar={onCerrar} etiqueta={titulo} cerrar>
      <div className="pf-hoja__enc">
        <h2 className="pf-hoja__t">{titulo}</h2>
        <p className="pf-hoja__sub">
          {sub ?? <>Enviamos un código de 10 caracteres {canal === 'correo' ? 'a tu correo ' : 'al '}<b className="pf-dest">{destino}</b>. Vence en 5 minutos.</>}
        </p>
      </div>
      {estado === 'reenviado' && <p className="pf-nota" role="status"><i className="fa-solid fa-paper-plane" />Te enviamos un código nuevo.</p>}
      <Input label={etiquetaCod} value={cod} max={10} contador placeholder="Ej.: Ab3kP9xQ2m" clase="inp--cod"
        onChange={(v) => { if (vencido) return; setCod(v.replace(/[^A-Za-z0-9]/g, '')); if (estado === 'mal' || estado === 'reenviado') setEstado(''); }}
        estado={vencido || estado === 'mal' ? 'Error' : 'Default'} ayuda={ayuda} />
      <p className="pf-cod-info"><i className="fa-solid fa-circle-info" />Distingue mayúsculas y minúsculas. Lo más fácil es copiarlo y pegarlo.</p>
      <div className="pf-cod-acc">
        <button className="pf-link" onClick={pegar} disabled={vencido}><i className="fa-regular fa-paste" />Pegar código</button>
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
        <p>No necesitas códigos nuevos. Tus cambios se mantienen por 10 minutos.</p>
      </div>
      <button className="btn-primario" onClick={onReintentar}>Intentar de nuevo</button>
      <button className="pf-sec" onClick={onVolver}>Volver a mis datos</button>
    </Hoja>
  );
}

/* ---------- F-06 · Hoja · Cambia tu domicilio (sin código ni biometría) ---------- */
function HojaDomicilio({ inicial, onCerrar, onGuardar }: { inicial: Domicilio; onCerrar: () => void; onGuardar: (d: Domicilio) => boolean }) {
  const [region, setRegion] = useState(inicial.region);
  const [comuna, setComuna] = useState(inicial.comuna);
  const [calle, setCalle] = useState(inicial.calle);
  const [depto, setDepto] = useState(inicial.depto);
  const [toc, setToc] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const comunas = COMUNAS[region] ?? [];
  const errComuna = toc && !comuna ? 'Elige tu comuna.' : '';
  const errCalle = toc && !calle.trim() ? 'Escribe tu calle y número.' : toc && !/\d/.test(calle) ? 'Agrega el número de tu calle.' : '';
  const sinCambios = region === inicial.region && comuna === inicial.comuna && calle.trim() === inicial.calle && depto.trim() === inicial.depto;
  const guardar = () => {
    setToc(true);
    if (!comuna || !calle.trim() || !/\d/.test(calle)) return;
    if (sinCambios) { onCerrar(); return; }
    setGuardando(true);
    setTimeout(() => { if (!onGuardar({ region, comuna, calle: calle.trim(), depto: depto.trim() })) setGuardando(false); }, 700);
  };
  return (
    <Hoja onCerrar={onCerrar} etiqueta="Cambia tu domicilio" cerrar>
      <h2 className="pf-hoja__t">Cambia tu domicilio</h2>
      <Selector label="Región" value={region} opciones={Object.keys(COMUNAS)} placeholder="Selecciona tu región"
        onChange={(r) => { setRegion(r); setComuna(''); }} />
      <Selector label="Comuna" value={comuna} opciones={comunas} placeholder="Selecciona tu comuna" onChange={setComuna} error={errComuna || undefined} />
      <Input label="Calle y número" value={calle} onChange={setCalle} placeholder="Ej.: Irarrázaval 2450"
        estado={errCalle ? 'Error' : 'Default'} ayuda={errCalle || undefined} />
      <Input label="Depto, casa u oficina (opcional)" value={depto} onChange={setDepto} placeholder="Ej.: Depto 304" />
      <button className={'btn-primario' + (guardando ? ' is-off' : '')} onClick={guardar}>
        {guardando ? <span className="spinner-anillo spinner-anillo--btn" aria-label="Guardando" /> : 'Guardar domicilio'}
      </button>
      <button className="pf-sec" onClick={onCerrar}>Cancelar</button>
    </Hoja>
  );
}

/* ---------- MP-29 · Medio de pago (su propia área, con biometría) ---------- */
type HojaMP =
  | null
  | { k: 'agregar' }
  | { k: 'opciones'; c: Cuenta }
  | { k: 'borrar'; c: Cuenta }
  | { k: 'confirmar'; accion: 'agregar' | 'cambiar'; cuenta: Cuenta }
  | { k: 'clave'; accion: 'agregar' | 'cambiar'; cuenta: Cuenta };

export function MedioPago({ nav, ctx, activo, abrirAgregar }: { nav: Nav; ctx: PerfilCtx; activo: boolean; abrirAgregar?: boolean }) {
  const { datos } = ctx;
  const [sel, setSel] = useState<string | null>(datos.sel);
  const [hoja, setHoja] = useState<HojaMP>(abrirAgregar && datos.cuentas.length < MAX ? { k: 'agregar' } : null);
  useEffect(() => { ctx.setAviso(null); }, []);
  // Si los datos cambian (otra cuenta confirmada o eliminada), la selección visible vuelve a la guardada
  useEffect(() => { setSel(datos.sel); }, [datos.sel, datos.cuentas.length]);

  const cuentas = datos.cuentas;
  const lleno = cuentas.length >= MAX;
  const elegida = cuentas.find((c) => c.id === sel);
  const cambio = sel !== datos.sel && !!elegida;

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
  const borrar = (c: Cuenta, nuevaSel?: string | null) => {
    const resto = cuentas.filter((x) => x.id !== c.id);
    ctx.setDatos({ ...datos, cuentas: resto, sel: c.id === datos.sel ? (nuevaSel ?? null) : datos.sel });
    setHoja(null);
    ctx.setAviso({ tipo: 'ok', t: `Eliminamos ${nombreCuenta(c)}`, d: 'Ya no está en tu lista.' });
  };

  return (
    <div className="screen pf">
      <Encabezado titulo="Medio de pago" onVolver={nav.back} />
      {activo && <AvisoCambio aviso={ctx.aviso} onCerrar={() => ctx.setAviso(null)} />}
      <main className={'pf__cont pf__cont--mp' + (cambio ? ' pf__cont--pie' : '')}>
        <div className="pf-card__enc pf-mp__enc">
          <h2 className="pf-card__h">Tus cuentas</h2>
          <p className="pf-card__sub">Elige en cuál quieres recibir tus pagos.</p>
        </div>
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
        <p className="pf-acciones__aviso"><i className="fa-regular fa-id-card" />Para agregar o cambiar una cuenta te pediremos tu huella o rostro. Te avisaremos por correo.</p>
        {cambio && elegida && (
          <div className="pf-acciones">
            <button className="btn-primario" onClick={() => setHoja({ k: 'confirmar', accion: 'cambiar', cuenta: elegida })}>Recibir mis pagos en {elegida.banco}</button>
          </div>
        )}
      </main>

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
            {hoja.c.id !== datos.sel && (
              <button className="pf-op" onClick={() => setHoja({ k: 'confirmar', accion: 'cambiar', cuenta: hoja.c })}>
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
          onCerrar={() => setHoja(null)} onBorrar={(n) => borrar(hoja.c, n)} />
      )}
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
        <Input label="Clave" value={clave} tipo={ver ? 'text' : 'password'} onChange={setClave} autoFocus />
        <button className="pf-clave__ojo" aria-label={ver ? 'Ocultar clave' : 'Mostrar clave'} onClick={() => setVer(!ver)}>
          <i className={`fa-regular ${ver ? 'fa-eye-slash' : 'fa-eye'}`} />
        </button>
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
          <p className="pf-hoja__sub">Debe estar a tu nombre, con tu RUT 12.345.678-9.</p>
        </div>
        <CampoLista label="Banco" value={banco} placeholder="Selecciona tu banco" onAbrir={() => setLista('banco')} error={errBanco || undefined} />
        <CampoLista label="Tipo de cuenta" value={tipo} placeholder="Selecciona el tipo de cuenta" onAbrir={() => setLista('tipo')} error={errTipo || undefined} />
        <Input label="Número de cuenta" value={num} modo="numeric" placeholder="Ej.: 12345678" max={12} onChange={(v) => setNum(v.replace(/\D/g, ''))}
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

/* Confirmar eliminación de una cuenta */
function HojaBorrar({ cuenta, esSel, otras, onCerrar, onBorrar }: { cuenta: Cuenta; esSel: boolean; otras: Cuenta[]; onCerrar: () => void; onBorrar: (nuevaSel?: string | null) => void }) {
  const [elegida, setElegida] = useState<string | null>(otras[0]?.id ?? null);
  const unica = otras.length === 0;
  return (
    <Hoja onCerrar={onCerrar} etiqueta={`Eliminar ${cuenta.banco}`}>
      <div className="pf-bio">
        <span className="pf-bio__picto pf-bio__picto--borrar"><i className="fa-regular fa-trash-can" /></span>
        <h2 className="pf-hoja__t">¿Eliminar {cuenta.banco}?</h2>
        <p className="pf-hoja__sub">
          {unica ? 'Es tu única cuenta. Si la eliminas, no tendrás dónde recibir tus pagos hasta que agregues otra.'
            : esSel ? 'Aquí recibes tus pagos. Te recomendamos elegir dónde recibirlos desde ahora.'
              : `${cuenta.detalle}. Se quitará de tu lista.`}
        </p>
      </div>
      {esSel && !unica && (
        <div className="pf-elegir" role="radiogroup" aria-label="Dónde recibir tus pagos">
          {[...otras, null].map((c, k) => {
            const id = c ? c.id : null, on = elegida === id;
            return (
              <button key={id ?? 'ninguna'} className={'pf-elegir__op' + (on ? ' is-on' : '')} role="radio" aria-checked={on} onClick={() => setElegida(id)}>
                {on ? <img src={`${A}radio-on.svg`} alt="" width={24} height={24} /> : <span className="pf-cb__radio pf-cb__radio--off" />}
                <span className="pf-cb__txt">
                  <span className="pf-cb__fila"><b>{c ? c.banco : 'Ninguna por ahora'}</b>{c && k === 0 && <span className="pf-elegir__rec">Recomendada</span>}</span>
                  <span className="pf-cb__det">{c ? c.detalle : 'No podremos depositarte hasta que elijas una.'}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
      <button className="btn-primario" onClick={() => onBorrar(esSel ? elegida : undefined)}>Sí, eliminar</button>
      <button className="pf-sec" onClick={onCerrar}>Cancelar</button>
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

  const cambio = (d: DatoV) => NORM_V[d](v[d]) !== NORM_V[d](ini[d]);
  const verificado = (d: DatoV) => cambio(d) && ok[d] === NORM_V[d](v[d]);
  const valido: Record<DatoV, boolean> = { correo: correoOk(v.correo), cel: celOk(v.cel), dir: !errorDir(v.dir) };
  const err: Record<DatoV, string> = {
    correo: toc.correo ? errorCorreo(v.correo) : '',
    cel: errorCel(v.cel, toc.cel),
    dir: toc.dir ? errorDir(v.dir) : '',
  };
  const cambiados = DATOS_V.filter(cambio);
  const pendientes = cambiados.filter((d) => !verificado(d));
  const hayErr = cambiados.some((d) => !valido[d]);
  const listo = cambiados.length > 0 && pendientes.length === 0 && !hayErr;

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
      });
      const l = cambio2.map((d) => LISTA_TXT[d]);
      const txt = l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : l[0];
      ctx.setAviso({ tipo: 'ok', t: '¡Listo! Guardamos tus datos', d: `${txt[0].toUpperCase()}${txt.slice(1)} al día.` });
      onGuardado();
    });
  };

  // Función (no componente) para que el botón no se vuelva a montar al salir del campo y el toque no se pierda
  const estado = (d: DatoV) => {
    // Hasta que el dato esté completo y bien escrito no se ofrece verificar
    if (!cambio(d) || err[d] || !valido[d]) return null;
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
  else if (pendientes.length === 1) pie = <><i className="fa-regular fa-circle-question" />Para guardar, primero verifica {PENDIENTE_TXT[pendientes[0]]}.</>;
  else pie = <><i className="fa-regular fa-id-card" />Si cambias un dato, te enviaremos un código para verificarlo.</>;

  const hd = hoja && (hoja.k === 'codigo' || hoja.k === 'pausa') ? hoja.d : null;
  // Salir con cambios sin guardar: se avisa antes de perderlos
  const volver = () => { if (cambiados.length) { ctx.setAviso(null); setHoja({ k: 'salir' }); } else onVolver(); };
  const nVerif = cambiados.filter(verificado).length;
  return (
    <div className="screen pf">
      <Encabezado titulo="Editar mis datos" onVolver={volver} />
      {activo && <AvisoCambio aviso={ctx.aviso} onCerrar={() => ctx.setAviso(null)} />}
      <main className="pf__cont pf__cont--pie pf__cont--ed">
        <Identidad />
        {cargando ? <SkEdicion /> : <>
        <section className="pf-card">
          <h2 className="pf-card__h pf-card__h--solo">Datos de contacto</h2>
          <p className="pf-card__sub">Cambia lo que necesites y guarda todo de una vez.</p>
          <div className="pf-ed">
            <span className="pf-ed__ico"><i className="fa-regular fa-envelope" /></span>
            <div className="pf-ed__campo">
              <CampoCorreo value={v.correo} onChange={(x) => set('correo', x)} tocado={toc.correo} onBlur={() => setToc((t) => ({ ...t, correo: true }))} />
              {estado('correo')}
            </div>
          </div>
          <div className="pf-ed">
            <span className="pf-ed__ico"><img src={`${A}celular.svg`} alt="" width={24} height={24} /></span>
            <div className="pf-ed__campo">
              <Input label="Teléfono celular" value={v.cel} tipo="tel" modo="tel" prefijo="+56" onChange={(x) => set('cel', x)}
                onBlur={() => setToc((t) => ({ ...t, cel: true }))} estado={err.cel ? 'Error' : 'Default'} ayuda={err.cel || ayudaCel(v.cel) || undefined} />
              {estado('cel')}
            </div>
          </div>
          <div className="pf-ed">
            <span className="pf-ed__ico"><img src={`${A}ubicacion.svg`} alt="" width={22} height={22} /></span>
            <div className="pf-ed__campo">
              <CampoDireccion value={v.dir} onChange={(x) => set('dir', x)} tocado={toc.dir} onBlur={() => setToc((t) => ({ ...t, dir: true }))} />
              {estado('dir')}
            </div>
          </div>
        </section>
        <div className="pf-acciones">
          <p className="pf-acciones__aviso">{pie}</p>
          <button className={'btn-primario' + (listo ? '' : ' is-off')} onClick={guardar} aria-disabled={!listo}>Guardar cambios</button>
        </div>
        </>}
      </main>

      {activo && hoja?.k === 'codigo' && hd && (
        <HojaCodigo key={hd} canal={hd === 'cel' ? 'sms' : 'correo'}
          destino={hd === 'cel' ? `+56 ${v.cel}` : hd === 'correo' ? v.correo.trim() : correoDestino}
          titulo={hd === 'correo' ? 'Verifica tu correo nuevo' : hd === 'cel' ? 'Verifica tu celular nuevo' : 'Confirma tu nueva dirección'}
          sub={hd === 'cel'
            ? <>Te enviamos un código de 10 caracteres por SMS al <b className="pf-dest">+56 {v.cel}</b>. Vence en 5 minutos.</>
            : <>Te enviamos un código de 10 caracteres a <b className="pf-dest">{hd === 'correo' ? v.correo.trim() : correoDestino}</b>. Vence en 5 minutos.</>}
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
              Si sales ahora, perderás los cambios en tu {cambiados.map((d) => LISTA_TXT[d]).join(', ').replace(/, ([^,]*)$/, ' y $1')}
              {nVerif ? ' y tendrás que volver a verificarlos.' : '.'}
            </p>
          </div>
          <button className="btn-primario" onClick={() => setHoja(null)}>Seguir editando</button>
          <button className="pf-sec pf-sec--peligro" onClick={() => { setHoja(null); onVolver(); }}>Salir sin guardar</button>
        </Hoja>
      )}
      {activo && hoja?.k === 'bioFallo' && (
        <HojaBioFallo correo={cambio('correo')} cel={cambio('cel')} dir={cambio('dir')} onReintentar={guardar} onVolver={() => setHoja(null)} />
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
        <Sk h={44} r={22} style={{ marginTop: 10 }} />
      </div>
      <div className="pf-card"><Sk w="45%" h={20} r={6} /><Sk w="70%" h={14} r={6} />
        <div className="pf-sk__fila"><Sk w={24} h={24} r={12} /><div className="pf-sk__txt"><Sk w="35%" h={12} r={6} /><Sk w="60%" h={14} r={6} /></div></div>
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
        </div>
      </div>
      <div className="pf-acciones pf-sk__pie"><Sk w="80%" h={14} r={6} /><Sk h={50} r={25} /></div>
    </>
  );
}
