import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Nav } from '../App';

/* Mi Perfil v3 (Figma sección 870:14458): ver datos, editar contacto + cuentas en una sola pantalla,
   agregar cuenta (hoja), revisar cambios, biometría una sola vez y aviso de resultado. */
const A = '/a/perfil/';

export type Cuenta = { id: string; banco: string; detalle: string; nueva?: boolean };
export type DatosPerfil = { correo: string; cel: string; dir: string; cuentas: Cuenta[]; sel: string | null };
export type Aviso = { tipo: 'ok' | 'error'; t: string; d: string } | null;

export const PERFIL_INICIAL: DatosPerfil = {
  correo: 'maria.valdes@correo.cl',
  cel: '9 8765 4321',
  dir: 'Av. Los Andes 1234, Providencia',
  cuentas: [
    { id: 'tapp', banco: 'TAPP', detalle: 'Cuenta TAPP · termina en 4521' },
    { id: 'chile', banco: 'Banco de Chile', detalle: 'Cuenta corriente · termina en 5678' },
  ],
  sel: 'tapp',
};

export type PerfilCtx = {
  datos: DatosPerfil; setDatos: (d: DatosPerfil) => void; aviso: Aviso; setAviso: (a: Aviso) => void;
  avisoEditar: Aviso; setAvisoEditar: (a: Aviso) => void; confirmar: (d: DatosPerfil) => void;
};

const MAX = 3;
const BANCOS = ['Banco de Chile', 'BancoEstado', 'Banco Santander', 'Banco BCI', 'Scotiabank', 'Banco Itaú', 'Banco Falabella', 'Banco Ripley', 'TAPP'];
const TIPOS = ['Cuenta corriente', 'Cuenta vista', 'Cuenta RUT', 'Cuenta de ahorro'];
const correoOk = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
const digitos = (s: string) => s.replace(/\D/g, '');
const celOk = (s: string) => digitos(s).length === 9;
const fmtCel = (s: string) => { const d = digitos(s).slice(0, 9); return [d.slice(0, 1), d.slice(1, 5), d.slice(5)].filter(Boolean).join(' '); };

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

function IcoDato({ k }: { k: 'correo' | 'cel' | 'dir' | 'cuenta' }) {
  if (k === 'cel') return <img src={`${A}celular.svg`} alt="" width={24} height={24} />;
  if (k === 'dir') return <img src={`${A}ubicacion.svg`} alt="" width={22} height={22} />;
  return <i className={`fa-regular ${k === 'correo' ? 'fa-envelope' : 'fa-credit-card'}`} />;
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

/* ---------- U-01 / U-08 / U-10 / U-15 · Mi Perfil ---------- */
export function MiPerfil({ nav, ctx }: { nav: Nav; ctx: PerfilCtx }) {
  const { datos } = ctx;
  const cuenta = datos.cuentas.find((c) => c.id === datos.sel);
  return (
    <div className="screen pf">
      <Encabezado titulo="Mi perfil" onVolver={nav.back} />
      <AvisoCambio aviso={ctx.aviso} onCerrar={() => ctx.setAviso(null)} />
      <main className="pf__cont">
        <Identidad />
        <section className="pf-card">
          <h2 className="pf-card__h">Datos de contacto</h2>
          <ul className="pf-lista">
            {([['correo', 'Correo electrónico', datos.correo], ['cel', 'Teléfono celular', `+56 ${datos.cel}`], ['dir', 'Dirección', datos.dir]] as const).map(([k, l, v]) => (
              <li key={k} className="pf-dato">
                <span className="pf-dato__ico"><IcoDato k={k} /></span>
                <span className="pf-dato__txt"><span className="pf-dato__l">{l}</span><span className="pf-dato__v">{v || 'Sin dirección'}</span></span>
              </li>
            ))}
          </ul>
          <hr className="pf-sep" />
          <div className="pf-card__enc">
            <h2 className="pf-card__h">Medio de pago</h2>
            <p className="pf-card__sub">Aquí te depositamos tus beneficios y pagos.</p>
          </div>
          {cuenta ? (
            <button className="pf-cuenta" onClick={() => nav.push('editarPerfil')}>
              <span className="pf-dato__ico"><IcoDato k="cuenta" /></span>
              <span className="pf-cuenta__txt"><b>{cuenta.banco === 'TAPP' ? 'Cuenta TAPP' : cuenta.banco}</b><span>{cuenta.detalle.replace(/^Nueva · /, '')}</span></span>
              <img src={`${A}chevron.svg`} alt="" width={20} height={20} />
            </button>
          ) : datos.cuentas.length
            ? <Vacio titulo="Aún no eliges dónde recibir tus pagos" texto="Elige una de tus cuentas para que podamos depositarte." enlace="Elegir cuenta" onAgregar={() => nav.push('editarPerfil')} />
            : <Vacio onAgregar={() => nav.push('editarPerfil', 'agregar')} />}
          <button className="pf-editar" onClick={() => nav.push('editarPerfil')}><i className="fa-regular fa-pen-to-square" />Editar datos</button>
        </section>
      </main>
    </div>
  );
}

/* ---------- Input (componente «Input» de Figma 898:15990) ---------- */
type EstadoInput = 'Default' | 'Error' | 'Success' | 'Disable';
function Input({ label, value, onChange, onBlur, estado = 'Default', ayuda, placeholder, tipo = 'text', modo, prefijo }: {
  label: string; value: string; onChange: (v: string) => void; onBlur?: () => void; estado?: EstadoInput; ayuda?: string; placeholder?: string;
  tipo?: string; modo?: 'email' | 'tel' | 'numeric' | 'text'; prefijo?: string;
}) {
  const id = useMemo(() => 'in-' + Math.random().toString(36).slice(2), []);
  return (
    <div className={`inp is-${estado.toLowerCase()}`}>
      <label className="inp__label" htmlFor={id}>{label}</label>
      <div className="inp__slot">
        {prefijo && <span className="inp__pre">{prefijo}</span>}
        <input id={id} type={tipo} inputMode={modo} value={value} placeholder={placeholder} disabled={estado === 'Disable'}
          aria-invalid={estado === 'Error'} aria-describedby={ayuda ? id + '-h' : undefined}
          onChange={(e) => onChange(e.target.value)} onBlur={onBlur} />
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

/* ---------- U-02 … U-07, U-09, U-11 … U-14, U-16 · Editar mis datos ---------- */
type Hoja = null | 'agregar' | 'revisar' | { borrar: Cuenta };

export function EditarPerfil({ nav, ctx, abrirAgregar }: { nav: Nav; ctx: PerfilCtx; abrirAgregar?: boolean }) {
  const orig = ctx.datos;
  const [correo, setCorreo] = useState(orig.correo);
  const [cel, setCel] = useState(orig.cel);
  const [dir, setDir] = useState(orig.dir);
  const [cuentas, setCuentas] = useState<Cuenta[]>(orig.cuentas);
  const [sel, setSel] = useState<string | null>(orig.sel);
  const [borrar, setBorrar] = useState<string[]>([]);
  const [tocado, setTocado] = useState({ correo: false, cel: false });
  const [hoja, setHoja] = useState<Hoja>(abrirAgregar ? 'agregar' : null);
  const aviso = ctx.avisoEditar, setAviso = ctx.setAvisoEditar;
  useEffect(() => { ctx.setAvisoEditar(null); }, []);
  const [guardando, setGuardando] = useState(false);

  const errCorreo = tocado.correo && !correoOk(correo) ? 'Falta el final del correo. Ej.: nombre@correo.cl' : '';
  const errCel = tocado.cel && !celOk(cel) ? 'Faltan dígitos. Tu celular tiene 9 números.' : '';
  const vivas = cuentas.filter((c) => !borrar.includes(c.id));
  const selFinal = sel && !borrar.includes(sel) ? sel : null;
  const cambioCorreo = correo.trim() !== orig.correo, cambioCel = digitos(cel) !== digitos(orig.cel), cambioDir = dir.trim() !== orig.dir;
  const nuevas = cuentas.filter((c) => c.nueva && !borrar.includes(c.id));
  const cambioCuentas = borrar.length > 0 || nuevas.length > 0 || selFinal !== orig.sel;
  const hayCambios = cambioCorreo || cambioCel || cambioDir || cambioCuentas;
  const hayError = !correoOk(correo) || !celOk(cel);

  // Borrar siempre pide confirmación; si es la seleccionada, recomienda elegir otra o «ninguna por ahora»
  const tocarBorrar = (c: Cuenta) => { if (!borrar.includes(c.id)) setHoja({ borrar: c }); };
  const confirmarBorrar = (c: Cuenta, nuevaSel?: string | null) => {
    setBorrar([...borrar, c.id]);
    if (c.id === sel) setSel(nuevaSel ?? null);
    setHoja(null);
  };
  const deshacer = (id: string) => { setBorrar(borrar.filter((x) => x !== id)); if (!selFinal && orig.sel === id) setSel(id); };
  const elegir = (c: Cuenta) => { if (borrar.includes(c.id)) return; setSel(c.id); };

  const agregar = (c: Cuenta) => {
    setCuentas([...cuentas, c]);
    if (!selFinal) setSel(c.id);
    setHoja(null);
  };

  const guardar = (directo: boolean) => {
    const nuevo: DatosPerfil = {
      correo: correo.trim(), cel: fmtCel(cel), dir: dir.trim(),
      cuentas: cuentas.filter((c) => !borrar.includes(c.id)).map((c) => ({ ...c, nueva: false })),
      sel: selFinal,
    };
    // Correo, celular o cuentas: se confirma con la biometría real (rostro)
    if (!directo) { setHoja(null); ctx.confirmar(nuevo); return; }
    // Para probar el error al guardar (U-11): escribe «error» en la dirección
    if (/error/i.test(dir)) { setAviso({ tipo: 'error', t: 'Ups, no pudimos guardar tus cambios', d: 'Siguen aquí. Inténtalo de nuevo.' }); return; }
    ctx.setDatos(nuevo);
    ctx.setAviso({ tipo: 'ok', t: '¡Listo! Guardamos tu dirección', d: 'Ya está al día.' });
    nav.back();
  };

  const alGuardar = () => {
    setTocado({ correo: true, cel: true });
    if (hayError || !hayCambios) return;
    setAviso(null);
    // Si solo cambiaste la dirección, se guarda directo (U-10)
    if (cambioDir && !cambioCorreo && !cambioCel && !cambioCuentas) { setGuardando(true); setTimeout(() => { setGuardando(false); guardar(true); }, 700); return; }
    setHoja('revisar');
  };

  const nombre = (id: string | null) => cuentas.find((c) => c.id === id);
  const lleno = vivas.length >= MAX;

  return (
    <div className="screen pf">
      <Encabezado titulo="Editar mis datos" onVolver={nav.back} />
      <AvisoCambio aviso={aviso} onCerrar={() => setAviso(null)} />
      <main className="pf__cont">
        <Identidad />
        <section className="pf-card pf-card--form">
          <div className="pf-card__enc">
            <h2 className="pf-card__h">Datos de contacto</h2>
            <p className="pf-card__sub">Cambia lo que necesites y guarda todo de una vez.</p>
          </div>
          <div className="pf-campo">
            <span className="pf-campo__ico"><IcoDato k="correo" /></span>
            <Input label="Correo electrónico" value={correo} tipo="email" modo="email" onChange={setCorreo}
              onBlur={() => setTocado({ ...tocado, correo: true })} estado={errCorreo ? 'Error' : 'Default'} ayuda={errCorreo || undefined} />
          </div>
          <div className="pf-campo">
            <span className="pf-campo__ico"><IcoDato k="cel" /></span>
            <Input label="Teléfono celular" value={cel} tipo="tel" modo="tel" prefijo="+56" onChange={(v) => setCel(fmtCel(v))}
              onBlur={() => setTocado({ ...tocado, cel: true })} estado={errCel ? 'Error' : 'Default'} ayuda={errCel || undefined} />
          </div>
          <div className="pf-campo">
            <span className="pf-campo__ico"><IcoDato k="dir" /></span>
            <Input label="Dirección" value={dir} onChange={setDir} placeholder="Ej.: Av. Los Andes 1234, Providencia" />
          </div>
          <hr className="pf-sep" />
          <div className="pf-card__enc">
            <h2 className="pf-card__h">Medios de pago</h2>
            <p className="pf-card__sub">Elige dónde recibes tus pagos. Puedes tener hasta 3 cuentas.</p>
          </div>
          {cuentas.length === 0 && <Vacio />}
          {cuentas.length > 0 && vivas.length > 0 && !selFinal && <p className="pf-nota" role="status"><i className="fa-solid fa-circle-info" />Aún no eliges dónde recibir tus pagos. Toca una cuenta para elegirla.</p>}
          {cuentas.map((c) => {
            const marcada = borrar.includes(c.id), elegida = c.id === sel && !marcada;
            return (
              <div key={c.id} className="pf-cb-wrap">
                <div className={'pf-cb' + (elegida ? ' is-sel' : '') + (marcada ? ' is-borrar' : '')} role="radio" aria-checked={elegida} tabIndex={marcada ? -1 : 0}
                  onClick={() => elegir(c)} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); elegir(c); } }}>
                  {elegida ? <img className="pf-cb__radio" src={`${A}radio-on.svg`} alt="" width={24} height={24} /> : <span className="pf-cb__radio pf-cb__radio--off" />}
                  <span className="pf-cb__txt">
                    <span className="pf-cb__fila"><b>{c.banco}</b>{elegida && <span className="pf-cb__chip">Seleccionada</span>}</span>
                    <span className="pf-cb__det">{marcada ? 'Se eliminará al guardar' : c.detalle}</span>
                  </span>
                  {marcada
                    ? <button className="pf-cb__deshacer" onClick={(e) => { e.stopPropagation(); deshacer(c.id); }}>Deshacer</button>
                    : <button className="pf-cb__borrar" aria-label={`Eliminar ${c.banco}`} onClick={(e) => { e.stopPropagation(); tocarBorrar(c); }}><i className="fa-regular fa-trash-can" /></button>}
                </div>
                {marcada && vivas.length === 0 && <p className="pf-nota" role="status"><i className="fa-solid fa-circle-info" />Si la eliminas, no tendrás una cuenta para recibir tus pagos hasta que agregues otra.</p>}
              </div>
            );
          })}
          <button className="pf-agregar" disabled={lleno} onClick={() => setHoja('agregar')}><i className="fa-regular fa-square-plus" />{cuentas.length === 0 ? 'Agregar cuenta' : 'Agregar otra cuenta'}</button>
          {lleno && <p className="pf-card__nota">Llegaste al máximo de 3 cuentas. Para agregar otra, primero elimina una.</p>}
        </section>
        <div className="pf-acciones">
          <p className="pf-acciones__aviso"><i className="fa-regular fa-id-card" />Si cambias tu correo, celular o tus cuentas, te pediremos tu huella o rostro una sola vez.</p>
          <button className={'btn-primario' + (!hayCambios || (hayError && (tocado.correo || tocado.cel)) || guardando ? ' is-off' : '')} onClick={alGuardar}>
            {guardando ? <span className="spinner-anillo" aria-label="Guardando" /> : 'Guardar cambios'}
          </button>
        </div>
      </main>

      {hoja === 'agregar' && <HojaAgregar onCerrar={() => setHoja(null)} onAgregar={agregar} />}
      {hoja === 'revisar' && (
        <HojaRevisar onCerrar={() => setHoja(null)} onConfirmar={() => guardar(false)}
          correo={cambioCorreo ? correo.trim() : null} cel={cambioCel ? `+56 ${fmtCel(cel)}` : null} dir={cambioDir ? dir.trim() : null}
          cambioSel={selFinal !== orig.sel} sel={nombre(selFinal) ?? null} antes={nombre(orig.sel) ?? null}
          nuevas={nuevas} borradas={cuentas.filter((c) => borrar.includes(c.id))} />
      )}
      {hoja && typeof hoja === 'object' && (
        <HojaBorrar cuenta={hoja.borrar} esSel={hoja.borrar.id === selFinal} otras={vivas.filter((c) => c.id !== hoja.borrar.id)}
          onCerrar={() => setHoja(null)} onBorrar={(nuevaSel) => confirmarBorrar(hoja.borrar, nuevaSel)} />
      )}
    </div>
  );
}

/* Hoja inferior genérica: velo + hoja que sube */
function Hoja({ children, onCerrar, etiqueta }: { children: React.ReactNode; onCerrar: () => void; etiqueta: string }) {
  return enApp(
    <div className="pf-modal" role="dialog" aria-modal="true" aria-label={etiqueta}>
      <div className="pf-modal__velo" onClick={onCerrar} />
      <div className="pf-modal__hoja"><span className="pf-modal__asa" />{children}</div>
    </div>
  );
}

/* U-04 / U-14 · Agregar cuenta */
function HojaAgregar({ onCerrar, onAgregar }: { onCerrar: () => void; onAgregar: (c: Cuenta) => void }) {
  const [banco, setBanco] = useState('');
  const [tipo, setTipo] = useState('');
  const [num, setNum] = useState('');
  const [tocNum, setTocNum] = useState(false);
  const numOk = /^\d{8,12}$/.test(num);
  const errNum = tocNum && num && !numOk ? 'Ingresa solo números, entre 8 y 12 dígitos.' : '';
  const errTipo = tocNum && !tipo ? 'Elige el tipo de cuenta.' : '';
  const listo = banco && tipo && numOk;
  return (
    <Hoja onCerrar={onCerrar} etiqueta="Agregar cuenta">
      <div className="pf-hoja__enc">
        <h2 className="pf-hoja__t">Agregar cuenta</h2>
        <p className="pf-hoja__sub">Debe estar a tu nombre, con tu RUT 12.345.678-9.</p>
      </div>
      <Selector label="Banco" value={banco} opciones={BANCOS} onChange={setBanco} placeholder="Selecciona tu banco" />
      <Selector label="Tipo de cuenta" value={tipo} opciones={TIPOS} onChange={setTipo} placeholder="Selecciona el tipo de cuenta" error={errTipo || undefined} />
      <Input label="Número de cuenta" value={num} modo="numeric" placeholder="Ej.: 12345678" onChange={(v) => setNum(v.replace(/\s/g, ''))}
        onBlur={() => setTocNum(true)} estado={errNum ? 'Error' : 'Default'} ayuda={errNum || undefined} />
      <p className="pf-acciones__aviso"><i className="fa-regular fa-id-card" />La cuenta se suma a tu lista. La confirmas al guardar todos tus cambios.</p>
      <button className={'btn-primario' + (listo ? '' : ' is-off')} onClick={() => { setTocNum(true); if (listo) onAgregar({ id: 'n' + Date.now(), banco, detalle: `Nueva · ${tipo} · termina en ${num.slice(-4)}`, nueva: true }); }}>Agregar a mi lista</button>
      <button className="pf-sec" onClick={onCerrar}>Cancelar</button>
    </Hoja>
  );
}

/* U-06 · Revisa tus cambios */
function HojaRevisar({ onCerrar, onConfirmar, correo, cel, dir, cambioSel, sel, antes, nuevas, borradas }: {
  onCerrar: () => void; onConfirmar: () => void; correo: string | null; cel: string | null; dir: string | null;
  cambioSel: boolean; sel: Cuenta | null; antes: Cuenta | null; nuevas: Cuenta[]; borradas: Cuenta[];
}) {
  type Fila = { k: string; ico: string; l: string; v: string; subs: string[]; navy?: boolean };
  const filas: Fila[] = [];
  if (correo) filas.push({ k: 'correo', ico: 'fa-envelope', l: 'Correo electrónico', v: correo, subs: [] });
  if (cel) filas.push({ k: 'cel', ico: 'fa-mobile-screen', l: 'Teléfono celular', v: cel, subs: [] });
  if (dir) filas.push({ k: 'dir', ico: 'fa-map', l: 'Dirección', v: dir, subs: [] });
  const antesTxt = antes ? [`Antes: ${antes.banco} · ${antes.detalle.split('· ').pop()}`] : [];
  if (cambioSel && sel) filas.push({ k: 'sel', ico: 'fa-credit-card', l: 'Recibirás tus pagos en', v: sel.banco, subs: [sel.detalle.replace(/^Nueva · /, ''), ...antesTxt] });
  if (cambioSel && !sel) filas.push({ k: 'sel', ico: 'fa-credit-card', l: 'Recibirás tus pagos en', v: 'Ninguna por ahora', subs: ['Elige una cuenta cuando quieras.', ...antesTxt] });
  nuevas.filter((n) => !cambioSel || n.id !== sel?.id).forEach((n) => filas.push({ k: n.id, ico: 'fa-square-plus', l: 'Agregarás', v: n.banco, subs: [n.detalle.replace(/^Nueva · /, '')] }));
  borradas.forEach((b) => filas.push({ k: b.id, ico: 'fa-trash-can', l: 'Eliminarás', v: b.banco, subs: [b.detalle], navy: true }));
  return (
    <Hoja onCerrar={onCerrar} etiqueta="Revisa tus cambios">
      <div className="pf-hoja__enc pf-hoja__enc--centro">
        <h2 className="pf-hoja__t">Revisa tus cambios</h2>
        <p className="pf-hoja__sub">Esto es lo que vas a guardar.</p>
      </div>
      <ul className="pf-resumen">
        {filas.map((f) => (
          <li key={f.k}>
            <i className={`fa-regular ${f.ico}` + (f.navy ? ' is-navy' : '')} />
            <span><small>{f.l}</small><b>{f.v}</b>{f.subs.map((s) => <em key={s}>{s}</em>)}</span>
          </li>
        ))}
      </ul>
      <button className="btn-primario" onClick={onConfirmar}>Confirmar datos</button>
      <button className="pf-sec" onClick={onCerrar}>Seguir editando</button>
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
              : `${cuenta.detalle.replace(/^Nueva · /, '')}. Se quitará de tu lista al guardar tus cambios.`}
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
                  <span className="pf-cb__det">{c ? c.detalle.replace(/^Nueva · /, '') : 'No podremos depositarte hasta que elijas una.'}</span>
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
