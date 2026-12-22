import { useRef, useState } from 'react';
import type { Nav } from '../App';
import { AvisoCambio, Hoja, type Aviso } from './Perfil';

/* Mis solicitudes (Figma · Userflow · Solicitudes).
   Para probar los casos en el prototipo:
   · Mantén presionado el título «Mis solicitudes» para cambiar entre «primera vez» (sin solicitudes) y «con solicitudes en curso».
   · Si en «¿Qué pasó?» escribes «error», el primer envío falla y aparece «No se pudo enviar». */

export type EstadoSol = 'recibida' | 'evaluacion' | 'pausa' | 'respondida' | 'cerrada';
export type TipoSol = 'Reclamo' | 'Consulta' | 'Sugerencia';
export type Sol = {
  id: string; tipo: TipoSol; area: string; titulo: string; tema: string; folio: string; estado: EstadoSol;
  ingresada: string; corta: string; plazo: string; texto: string; adjuntos: string[];
  demora?: string; respuesta?: { fecha: string; txt: string }; motivo?: string; evaluada?: string;
  faltan?: { n: string; archivo?: string }[]; temaId: string;
};
export type SolCtx = {
  sols: Sol[]; setSols: (f: (s: Sol[]) => Sol[]) => void;
  aviso: Aviso; setAviso: (a: Aviso) => void;
  alEnviar: (id: string) => void; verSolicitud: (id: string) => void;
};

const ABIERTAS: EstadoSol[] = ['recibida', 'evaluacion', 'pausa'];
export const enCurso = (s: Sol[]) => s.filter((x) => ABIERTAS.includes(x.estado));

/* Ejemplo «con solicitudes en curso» (carril 2 del Figma) */
export const DEMO_SOLS: Sol[] = [
  { id: 'd0', tipo: 'Reclamo', area: 'Créditos', titulo: 'Estado de mi crédito', tema: 'Estado de solicitud o de crédito vigente', folio: '0273948', estado: 'pausa',
    ingresada: '30 nov 2026 · 11:35', corta: '30 nov · 11:35', plazo: '5 días hábiles tras recibirlos', texto: 'Pedí un crédito hace una semana y quiero saber su estado.',
    adjuntos: ['liquidacion.pdf', 'carnet.jpg', 'cotizaciones.pdf'], temaId: 'creditos',
    faltan: [{ n: 'Liquidación de sueldo (último mes)', archivo: 'liquidacion_nov.pdf · 1,2 MB' }, { n: 'Carnet por ambos lados' }] },
  { id: 'd1', tipo: 'Reclamo', area: 'Créditos', titulo: 'Cuota de octubre en mora', tema: 'Revisar cuotas pagadas o en mora', folio: '0273951', estado: 'evaluacion',
    ingresada: '28 nov 2026 · 09:10', corta: '28 nov · 09:10', plazo: 'Antes del 12 dic', demora: 'respuesta antes del 12 dic',
    texto: 'Pagué la cuota de octubre y sigue apareciendo en mora.', adjuntos: ['comprobante.pdf'], temaId: 'creditos' },
  { id: 'd2', tipo: 'Sugerencia', area: 'Sucursales', titulo: 'Más horarios de atención', tema: 'Horarios y atención', folio: '0756456', estado: 'recibida',
    ingresada: '5 dic 2026 · 16:40', corta: '5 dic · 16:40', plazo: 'Antes del 12 dic', texto: 'Sería ideal atender los sábados en la mañana.', adjuntos: [], temaId: 'datos' },
  { id: 'd3', tipo: 'Reclamo', area: 'Créditos', titulo: 'Aprobación de mi crédito', tema: 'Estado de solicitud o de crédito vigente', folio: '0261170', estado: 'respondida',
    ingresada: '30 oct 2026 · 11:35', corta: '30 oct · 11:35', plazo: '', evaluada: '5 nov', respuesta: { fecha: '8 nov', txt: 'Tu crédito fue aprobado. El dinero llega a tu cuenta TAPP en 48 h hábiles. Si no lo ves reflejado en ese plazo, escríbenos indicando tu folio y lo revisamos de inmediato.' },
    texto: 'Pedí un crédito y quiero saber si fue aprobado.', adjuntos: ['liquidacion.pdf'], temaId: 'creditos' },
  { id: 'd4', tipo: 'Reclamo', area: 'Créditos', titulo: 'Revisión de cuota de septiembre', tema: 'Revisar cuotas pagadas o en mora', folio: '0258832', estado: 'cerrada',
    ingresada: '12 oct 2026 · 10:02', corta: '12 oct · 10:02', plazo: '', motivo: 'No recibimos los documentos a tiempo.',
    texto: 'Me cobraron dos veces la cuota de septiembre.', adjuntos: [], temaId: 'creditos' },
  { id: 'd5', tipo: 'Consulta', area: 'Licencias médicas', titulo: 'Pago de licencia de agosto', tema: 'Estado de pago de mi licencia', folio: '0249915', estado: 'respondida',
    ingresada: '2 sept 2026 · 15:20', corta: '2 sept · 15:20', plazo: '', evaluada: '4 sept', respuesta: { fecha: '6 sept', txt: 'Tu licencia fue pagada el 5 de septiembre en tu cuenta registrada.' },
    texto: '¿Cuándo me pagan la licencia de agosto?', adjuntos: [], temaId: 'licencias' },
  { id: 'd6', tipo: 'Sugerencia', area: 'Beneficios', titulo: 'Más convenios en regiones', tema: 'Sugerir un convenio', folio: '0240077', estado: 'respondida',
    ingresada: '10 ago 2026 · 12:00', corta: '10 ago · 12:00', plazo: '', evaluada: '14 ago', respuesta: { fecha: '20 ago', txt: 'Gracias por tu idea. La compartimos con el equipo de convenios.' },
    texto: 'Me gustaría tener más convenios en la región del Biobío.', adjuntos: [], temaId: 'beneficios' },
];

/* Temas y subtemas (Explorar por tema) */
type Tema = { id: string; t: string; i: string; grupos: { t: string; items: string[] }[]; top: string[] };
export const TEMAS: Tema[] = [
  { id: 'creditos', t: 'Créditos', i: 'fa-solid fa-money-bill-wave', top: ['Pagué y no se refleja', 'Estado de solicitud o de crédito vigente', 'Repactar o reprogramar mi crédito'], grupos: [
    { t: 'Mi crédito', items: ['Estado de solicitud o de crédito vigente', 'Simular o pedir un crédito nuevo', 'Saldo para prepagar mi crédito'] },
    { t: 'Pagos y cuotas', items: ['Pagué y no se refleja', 'Pagué de más o me corresponde una devolución', 'Revisar cuotas pagadas o en mora', 'Repactar o reprogramar mi crédito', 'Postergar cuotas por licencia o desempleo', 'Me descuentan de la pensión sin aviso'] },
    { t: 'Cobranza', items: ['Me llegó una cobranza que no reconozco', 'Quiero un acuerdo de pago'] },
    { t: 'Certificados', items: ['Certificado de deuda', 'Certificado de pago total'] },
    { t: 'Crédito de salud', items: ['Estado de mi crédito de salud', 'Cómo usar mi crédito de salud'] },
  ] },
  { id: 'licencias', t: 'Licencias médicas', i: 'fa-solid fa-house-medical', top: ['Estado de pago de mi licencia', 'Mi licencia fue rechazada'], grupos: [
    { t: 'Pago de licencias', items: ['Estado de pago de mi licencia', 'Me pagaron un monto distinto'] },
    { t: 'Trámite', items: ['Mi licencia fue rechazada', 'Cómo presentar una licencia'] },
  ] },
  { id: 'beneficios', t: 'Beneficios', i: 'fa-regular fa-gem', top: ['No me aplicaron un descuento', 'Estado de mi bono'], grupos: [
    { t: 'Convenios y descuentos', items: ['No me aplicaron un descuento', 'Sugerir un convenio'] },
    { t: 'Bonos', items: ['Estado de mi bono', 'Requisitos de un bono'] },
  ] },
  { id: 'asignacion', t: 'Asignación familiar', i: 'fa-solid fa-heart', top: ['No me han pagado la asignación', 'Agregar o quitar una carga'], grupos: [
    { t: 'Cargas', items: ['Agregar o quitar una carga', 'Estado de mi asignación'] },
    { t: 'Pagos', items: ['No me han pagado la asignación', 'Monto incorrecto'] },
  ] },
  { id: 'cotizaciones', t: 'Cotizaciones', i: 'fa-solid fa-file-lines', top: ['Faltan cotizaciones en mi historial'], grupos: [
    { t: 'Mis cotizaciones', items: ['Faltan cotizaciones en mi historial', 'Certificado de cotizaciones'] },
  ] },
  { id: 'datos', t: 'Mis datos y afiliación', i: 'fa-regular fa-address-card', top: ['Actualizar mis datos', 'Estado de mi afiliación'], grupos: [
    { t: 'Afiliación', items: ['Estado de mi afiliación', 'Desafiliarme'] },
    { t: 'Atención', items: ['Horarios y atención', 'Actualizar mis datos'] },
  ] },
];
const temaDe = (id: string) => TEMAS.find((t) => t.id === id) ?? TEMAS[0];
const grupoDe = (tema: Tema, item: string) => tema.grupos.find((g) => g.items.includes(item))?.t ?? '';
// Documentos que se piden según el tema específico
const docsPara = (grupo: string): { n: string; oblig: boolean }[] =>
  grupo === 'Pagos y cuotas' ? [{ n: 'Comprobante de pago', oblig: true }, { n: 'Otro documento', oblig: false }] : [{ n: 'Documento de respaldo', oblig: false }];

const ICONO: Record<TipoSol, string> = { Reclamo: 'fa-regular fa-flag', Consulta: 'fa-regular fa-circle-question', Sugerencia: 'fa-regular fa-lightbulb' };
const TIPOS: { t: TipoSol; d: string; h: string; ph: string }[] = [
  { t: 'Consulta', d: 'Tengo una duda', h: 'Cuéntanos tu duda', ph: 'Ej: ¿Cuándo se refleja mi pago?' },
  { t: 'Sugerencia', d: 'Tengo una idea para mejorar', h: 'Cuéntanos tu idea', ph: 'Ej: Que me avisen antes del vencimiento.' },
  { t: 'Reclamo', d: 'Algo no salió como esperaba', h: 'Cuéntanos qué pasó', ph: 'Ej: Pagué la cuota el 5/11 y sigue apareciendo en mora.' },
];
const ESTADO_TXT: Record<EstadoSol, string> = { recibida: 'Recibida', evaluacion: 'En evaluación', pausa: 'Requiere tu acción', respondida: 'Respondida', cerrada: 'Cerrada sin resolución' };
const PASO: Record<EstadoSol, number> = { recibida: 1, evaluacion: 2, pausa: 2, respondida: 3, cerrada: 3 };
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
const fechaCorta = (d: Date) => `${d.getDate()} ${MESES[d.getMonth()]}`;
const hora = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const masHabiles = (d: Date, n: number) => { const x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (x.getDay() % 6) n--; } return x; };

function Cabecera({ titulo, onVolver, onMantener }: { titulo: string; onVolver: () => void; onMantener?: () => void }) {
  const t = useRef(0);
  const ini = () => { if (!onMantener) return; clearTimeout(t.current); t.current = window.setTimeout(onMantener, 700); };
  const fin = () => clearTimeout(t.current);
  return (
    <header className="pf-hdr">
      <button className="pf-hdr__volver" aria-label="Volver" onClick={onVolver}><img src="/a/perfil/flecha.svg" alt="" /></button>
      <h1 className="pf-hdr__t sl-sinsel" onPointerDown={ini} onPointerUp={fin} onPointerLeave={fin} onPointerCancel={fin} onContextMenu={(e) => onMantener && e.preventDefault()}>{titulo}</h1>
    </header>
  );
}

function Folio({ folio, onCopiar }: { folio: string; onCopiar: () => void }) {
  return (
    <button className="sl-folio" onClick={() => { navigator.clipboard?.writeText(folio).catch(() => {}); onCopiar(); }} aria-label={`Folio ${folio}. Copiar`}>
      Folio {folio}<i className="fa-regular fa-copy" aria-hidden />
    </button>
  );
}

function Progreso({ s }: { s: Sol }) {
  const n = PASO[s.estado];
  return <div className={'sl-prog is-' + s.estado} aria-hidden>{[1, 2, 3].map((k) => <span key={k} className={k <= n ? 'on' : ''} />)}</div>;
}

/* ---------- Mis solicitudes ---------- */
export function MisSolicitudes({ nav, ctx, activo }: { nav: Nav; ctx: SolCtx; activo: boolean }) {
  const [tab, setTab] = useState<'curso' | 'cerradas'>('curso');
  const curso = enCurso(ctx.sols);
  const cerradas = ctx.sols.filter((x) => !ABIERTAS.includes(x.estado));
  const alternar = () => {
    navigator.vibrate?.(10);
    const conDemo = ctx.sols.some((x) => x.id.startsWith('d'));
    ctx.setSols((s) => (conDemo ? s.filter((x) => !x.id.startsWith('d')) : [...s, ...DEMO_SOLS]));
    ctx.setAviso({ tipo: 'ok', t: conDemo ? 'Modo primera vez' : 'Modo con solicitudes en curso', d: 'Cambio de ejemplo del prototipo.' });
    setTab('curso');
  };
  const lista = tab === 'curso' ? curso : cerradas;
  return (
    <div className="screen pf sl">
      <Cabecera titulo="Mis solicitudes" onVolver={nav.back} onMantener={alternar} />
      {activo && <AvisoCambio aviso={ctx.aviso} onCerrar={() => ctx.setAviso(null)} />}
      <main className="sl__cont">
        {ctx.sols.length === 0 ? (
          <div className="sl-vacio">
            <span className="sl-vacio__picto" aria-hidden>
              <svg viewBox="0 0 120 120" className="sl-picto">
                <g className="sl-picto__hoja">
                  <rect x="33" y="24" width="54" height="72" rx="9" fill="#fff" stroke="#094aff" strokeWidth="3.5" />
                  <rect x="47" y="17" width="26" height="14" rx="5" fill="#e6edff" stroke="#094aff" strokeWidth="3.5" />
                  <path className="sl-picto__l sl-picto__l1" d="M45 46h30" /><path className="sl-picto__l sl-picto__l2" d="M45 58h22" /><path className="sl-picto__l sl-picto__l3" d="M45 70h26" />
                  <rect className="sl-picto__sello" x="45" y="78" width="30" height="8" rx="4" fill="#094aff" />
                </g>
                <g className="sl-picto__lupa"><circle cx="86" cy="80" r="11" fill="#e6edff" stroke="#131252" strokeWidth="3.5" /><path d="M94 88l8 8" stroke="#131252" strokeWidth="4" strokeLinecap="round" /></g>
                <path className="sl-picto__chispa sl-picto__c1" d="M24 36l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#3ec5f5" />
                <path className="sl-picto__chispa sl-picto__c2" d="M96 26l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#094aff" />
              </svg>
            </span>
            <h2 className="sl-vacio__t">Aún no tienes solicitudes</h2>
            <p className="sl-vacio__d">Aquí podrás revisar el estado y hacer seguimiento a todas tus solicitudes.</p>
          </div>
        ) : <>
          <div className="sl-seg" role="tablist" aria-label="Solicitudes">
            <button role="tab" aria-selected={tab === 'curso'} className={tab === 'curso' ? 'on' : ''} onClick={() => setTab('curso')}>En curso · {curso.length}</button>
            <button role="tab" aria-selected={tab === 'cerradas'} className={tab === 'cerradas' ? 'on' : ''} onClick={() => setTab('cerradas')}>Cerradas · {cerradas.length}</button>
          </div>
          <h2 className="sl-sec">{tab === 'curso' ? 'En curso' : 'Cerradas'} <span>{lista.length}</span></h2>
          {lista.length === 0 && <p className="sl-nada">{tab === 'curso' ? 'No tienes solicitudes en curso.' : 'Aún no tienes solicitudes cerradas.'}</p>}
          <ul className="sl-lista">
            {lista.map((s) => (
              <li key={s.id}>
                <button className={'sl-card is-' + s.estado} onClick={() => nav.push('solDetalle', s.id)}>
                  <span className="sl-card__top">
                    <span className={'sl-ico' + (s.estado === 'cerrada' ? ' is-gris' : '')}><i className={ICONO[s.tipo]} aria-hidden /></span>
                    <span className="sl-card__txt"><span className="sl-card__k">{s.tipo} · {s.area}</span><b>{s.titulo}</b></span>
                    <i className="fa-solid fa-chevron-right sl-card__chev" aria-hidden />
                  </span>
                  <span className="sl-card__est"><span className={'sl-est is-' + s.estado}>{ESTADO_TXT[s.estado]}</span><span className="sl-card__folio">Folio {s.folio}</span></span>
                  <Progreso s={s} />
                  <span className={'sl-card__nota' + (s.demora || s.estado === 'pausa' ? ' is-alerta' : '')}>
                    {s.estado === 'pausa' ? <><i className="fa-solid fa-circle-exclamation" aria-hidden />Sube {(s.faltan ?? []).filter((f) => !f.archivo).length === 1 ? '1 documento' : 'los documentos'} para continuar</>
                      : s.demora ? <><i className="fa-regular fa-clock" aria-hidden />Con demora · {s.demora}</>
                      : s.estado === 'recibida' ? <><i className="fa-regular fa-clock" aria-hidden />Respuesta en 5 días hábiles</>
                      : s.estado === 'evaluacion' ? <><i className="fa-regular fa-clock" aria-hidden />Respuesta {s.plazo.toLowerCase()}</>
                      : s.estado === 'respondida' ? <><i className="fa-regular fa-circle-check" aria-hidden />Respondida el {s.respuesta?.fecha}</>
                      : <><i className="fa-regular fa-circle-xmark" aria-hidden />{s.motivo}</>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>}
      </main>
      <div className="sl-pie"><button className="btn-primario" onClick={() => nav.push('solNueva')}>Nueva solicitud</button></div>
    </div>
  );
}

/* ---------- Nueva solicitud · Explorar por tema ---------- */
export function NuevaSolicitud({ nav }: { nav: Nav }) {
  return (
    <div className="screen pf sl">
      <Cabecera titulo="Nueva solicitud" onVolver={nav.back} />
      <main className="sl__cont">
        <h2 className="sl-h">Explorar por tema</h2>
        <ul className="sl-temas">
          {TEMAS.map((t) => (
            <li key={t.id}>
              <button className="sl-tema" onClick={() => nav.push('solTema', t.id)}>
                <span className="sl-tema__ico" aria-hidden><i className={t.i} /></span>
                <span>{t.t}</span>
              </button>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

/* ---------- Subtemas (acordeón) ---------- */
export function TemaSolicitud({ nav, id }: { nav: Nav; id: string }) {
  const tema = temaDe(id);
  const [abierto, setAbierto] = useState<number | null>(null);
  return (
    <div className="screen pf sl">
      <Cabecera titulo={tema.t} onVolver={nav.back} />
      <main className="sl__cont">
        <h2 className="sl-l sl-l--sec">Lo más consultado</h2>
        <ul className="sl-top">
          {tema.top.map((it) => (
            <li key={it}><button onClick={() => nav.push('solForm', `${tema.id}|${it}`)}>
              <i className="fa-solid fa-arrow-trend-up" aria-hidden /><span>{it}</span><i className="fa-solid fa-chevron-right sl-top__chev" aria-hidden />
            </button></li>
          ))}
        </ul>
        <h2 className="sl-l sl-l--sec">Todos los temas de {tema.t.toLowerCase()}</h2>
        <div className="sl-acord">
          {tema.grupos.map((g, k) => {
            const on = abierto === k;
            return (
              <div key={g.t} className={'sl-acord__g' + (on ? ' is-on' : '')}>
                <button className="sl-acord__h" aria-expanded={on} aria-controls={`sl-g-${k}`} onClick={() => setAbierto(on ? null : k)}>
                  {g.t}<i className="fa-solid fa-chevron-down" aria-hidden />
                </button>
                {on && (
                  <ul id={`sl-g-${k}`} className="sl-acord__lista">
                    {g.items.map((it) => (
                      <li key={it}><button onClick={() => nav.push('solForm', `${tema.id}|${it}`)}>{it}<i className="fa-solid fa-chevron-right" aria-hidden /></button></li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

/* ---------- Cuéntanos más (paso 3 de 3) ---------- */
export function FormSolicitud({ nav, ctx, p, activo }: { nav: Nav; ctx: SolCtx; p: string; activo: boolean }) {
  const previa = p.startsWith('reenviar:') ? ctx.sols.find((x) => x.id === p.slice(9)) : undefined;
  const [temaId, item] = previa ? [previa.temaId, previa.tema] : p.split('|');
  const tema = temaDe(temaId);
  const grupo = grupoDe(tema, item) || tema.t;
  // En dos pasos: 1) qué quieres hacer  2) contarlo. Al reenviar se parte en el paso 2 con todo listo.
  const [paso, setPaso] = useState<1 | 2>(previa ? 2 : 1);
  const [tipo, setTipo] = useState<TipoSol | ''>(previa?.tipo ?? '');
  const [texto, setTexto] = useState(previa?.texto ?? '');
  const [archivos, setArchivos] = useState<Record<string, string>>({});
  const [tocado, setTocado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(false);
  const fallas = useRef(0);
  const titulo2 = useRef<HTMLHeadingElement>(null);
  const titulo1 = useRef<HTMLHeadingElement>(null);
  // Los documentos solo son obligatorios en un reclamo; en una consulta o sugerencia son opcionales
  const docs = docsPara(grupo).map((d) => ({ ...d, oblig: d.oblig && tipo === 'Reclamo' }));
  const faltaTexto = texto.trim().length < 10;
  const faltaDoc = docs.filter((d) => d.oblig && !archivos[d.n]);
  const ok = !!tipo && !faltaTexto && faltaDoc.length === 0;
  const tipoSel = TIPOS.find((t) => t.t === tipo);

  const elegir = (t: TipoSol) => {
    setTipo(t);
    // Avanza solo, con una pausa breve para ver la selección
    window.setTimeout(() => { setPaso(2); setTocado(false); requestAnimationFrame(() => titulo2.current?.focus({ preventScroll: true })); }, 260);
  };
  const volver = () => {
    if (paso === 2 && !previa) { setPaso(1); requestAnimationFrame(() => titulo1.current?.focus({ preventScroll: true })); }
    else nav.back();
  };

  const enviar = () => {
    setTocado(true);
    if (!ok || enviando) return;
    setEnviando(true); setError(false);
    window.setTimeout(() => {
      setEnviando(false);
      if (/error/i.test(texto) && fallas.current === 0) { fallas.current++; setError(true); return; }
      const ahora = new Date();
      const s: Sol = {
        id: 'n' + Date.now(), tipo: tipo as TipoSol, area: tema.t, titulo: item, tema: item, folio: String(Math.floor(200000 + Math.random() * 799999)).padStart(7, '0'),
        estado: 'recibida', ingresada: `${fechaCorta(ahora)} ${ahora.getFullYear()} · ${hora(ahora)}`, corta: `Hoy · ${hora(ahora)}`,
        plazo: `Antes del ${fechaCorta(masHabiles(ahora, 5))}`, texto: texto.trim(), adjuntos: Object.values(archivos), temaId: tema.id,
      };
      ctx.setSols((l) => [s, ...l]);
      ctx.alEnviar(s.id);
    }, 1100);
  };

  return (
    <div className="screen pf sl">
      <Cabecera titulo="Nueva solicitud" onVolver={volver} />
      <div className="sl-avance" aria-hidden>
        <span className="on" /><span className={paso === 2 ? 'on' : ''} />
      </div>
      {paso === 1 ? (
        <main key="p1" className="sl__cont sl__cont--form sl-paso-anim">
          <div className="sl-intro">
            <h2 ref={titulo1} tabIndex={-1} className="sl-h sl-h--s"><span className="sr-only">Paso 1 de 2. </span>¿Cómo te podemos ayudar?</h2>
            <p>Elige la opción que mejor te represente.</p>
          </div>
          <div className="sl-elegido">
            <span className="sl-tipo__ico is-on" aria-hidden><i className={tema.i} /></span>
            <span><small>{tema.t} · {grupo}</small><b>{item}</b></span>
            <button className="sl-link" onClick={nav.back} aria-label={`Cambiar tema: ${item}`}>Cambiar</button>
          </div>
          <fieldset className="sl-campo">
            <legend className="sr-only">Elige una opción</legend>
            <div className="sl-tipos">
              {TIPOS.map((t) => (
                <label key={t.t} className={'sl-tipo' + (tipo === t.t ? ' on' : '')}>
                  <input type="radio" name="sl-tipo" className="sr-only" checked={tipo === t.t} onChange={() => elegir(t.t)} onClick={() => tipo === t.t && elegir(t.t)} />
                  <span className="sl-tipo__ico" aria-hidden><i className={ICONO[t.t]} /></span>
                  <span className="sl-tipo__txt"><b>{t.d}</b><small>{t.t}</small></span>
                  <i className="fa-solid fa-chevron-right sl-tipo__chev" aria-hidden />
                </label>
              ))}
            </div>
          </fieldset>
          <p className="sl-tranqui"><i className="fa-regular fa-clock" aria-hidden />Toma menos de 2 minutos. Te respondemos en 5 días hábiles.</p>
        </main>
      ) : (
        <main key="p2" className="sl__cont sl__cont--form sl-paso-anim">
          <div className="sl-intro">
            <h2 ref={titulo2} tabIndex={-1} className="sl-h sl-h--s"><span className="sr-only">Paso 2 de 2. </span>{tipoSel?.h ?? 'Cuéntanos más'}</h2>
            <p>Con tus palabras, sin apuro.</p>
          </div>
          <div className="sl-resumen">
            <span className="sl-tipo__ico is-on" aria-hidden><i className={ICONO[(tipo || 'Consulta') as TipoSol]} /></span>
            <span><small>{tipo} · {tema.t}</small><b>{item}</b></span>
            {!previa && <button className="sl-link" onClick={volver} aria-label="Cambiar tipo de solicitud">Cambiar</button>}
          </div>
          <label className="sl-campo">
            <span className="sl-l">Tu mensaje</span>
            <span className={'sl-area' + (tocado && faltaTexto ? ' is-error' : '')}>
              <textarea value={texto} maxLength={500} rows={4} placeholder={tipoSel?.ph} aria-invalid={tocado && faltaTexto}
                onChange={(e) => setTexto(e.target.value)} onBlur={() => texto && setTocado(true)} />
              <small aria-hidden>{texto.length}/500</small>
            </span>
            {tocado && faltaTexto && <span className="sl-err" role="alert">Cuéntanos un poco más (mínimo 10 caracteres).</span>}
          </label>
          <div className="sl-campo">
            <span className="sl-l">{faltaDoc.length || docs.some((d) => d.oblig) ? 'Documentos' : <>¿Quieres adjuntar algo? <span className="sl-opc">Opcional</span></>}</span>
            <ul className="sl-docs">
              {docs.map((d) => {
                const f = archivos[d.n];
                return (
                  <li key={d.n} className={tocado && d.oblig && !f ? 'is-error' : ''}>
                    <i className={(f ? 'fa-solid fa-file-circle-check' : 'fa-regular fa-file-lines') + ' sl-docs__ico' + (d.oblig && !f ? ' is-oblig' : '')} aria-hidden />
                    <span className="sl-docs__txt"><b>{d.n}</b><small className={d.oblig && !f ? 'is-oblig' : ''}>{f ?? (d.oblig ? 'Lo necesitamos para revisar tu caso' : 'Opcional')}</small></span>
                    {f
                      ? <button className="sl-docs__quitar" aria-label={`Quitar ${d.n}`} onClick={() => setArchivos((a) => { const b = { ...a }; delete b[d.n]; return b; })}><i className="fa-regular fa-trash-can" /></button>
                      : <label className="sl-adjuntar"><i className="fa-solid fa-paperclip" aria-hidden />Adjuntar
                          <input type="file" accept=".pdf,image/png,image/jpeg" className="sr-only" aria-label={`Adjuntar ${d.n}`}
                            onChange={(e) => { const x = e.target.files?.[0]; if (x) setArchivos((a) => ({ ...a, [d.n]: x.name })); e.target.value = ''; }} />
                        </label>}
                  </li>
                );
              })}
            </ul>
            {tocado && faltaDoc.length > 0 && <span className="sl-err" role="alert">Adjunta {faltaDoc.map((d) => d.n.toLowerCase()).join(' y ')} para enviar.</span>}
            <span className="sl-ayuda"><i className="fa-regular fa-circle-question" aria-hidden />PDF, PNG o JPG · máx. 5 MB</span>
          </div>
        </main>
      )}
      {paso === 2 && (
        <div className="sl-pie">
          <button className={'btn-primario' + (ok ? '' : ' is-off')} aria-disabled={!ok} onClick={enviar}>
            {enviando ? <span className="spinner-anillo spinner-anillo--btn" aria-label="Enviando" /> : 'Enviar solicitud'}
          </button>
        </div>
      )}
      {activo && error && (
        <Hoja onCerrar={() => setError(false)} etiqueta="No se pudo enviar">
          <div className="pf-bio">
            <span className="pf-bio__picto pf-bio__picto--error"><i className="fa-solid fa-triangle-exclamation" /></span>
            <h2 className="pf-hoja__t">No se pudo enviar</h2>
            <p className="pf-hoja__sub">Intenta de nuevo. Lo que escribiste sigue aquí.</p>
          </div>
          <button className="btn-primario" onClick={enviar}>Reintentar</button>
          <button className="pf-sec" onClick={() => setError(false)}>Ahora no</button>
        </Hoja>
      )}
    </div>
  );
}

/* ---------- Solicitud enviada ---------- */
export function SolicitudEnviada({ nav, ctx, id, activo }: { nav: Nav; ctx: SolCtx; id: string; activo: boolean }) {
  const s = ctx.sols.find((x) => x.id === id);
  if (!s) return null;
  return (
    <div className="screen pf sl">
      <Cabecera titulo="Solicitud enviada" onVolver={nav.back} />
      {activo && <AvisoCambio aviso={ctx.aviso} onCerrar={() => ctx.setAviso(null)} />}
      <main className="sl__cont sl-ok">
        <span className="sl-ok__check" aria-hidden><i className="fa-solid fa-check" /></span>
        <h2 className="sl-ok__t">¡Solicitud enviada!</h2>
        <p className="sl-ok__d">Respuesta en 5 días hábiles.</p>
        <div className="sl-ok__folio"><span>Folio</span><b>{s.folio}</b>
          <button aria-label="Copiar folio" onClick={() => { navigator.clipboard?.writeText(s.folio).catch(() => {}); ctx.setAviso({ tipo: 'ok', t: 'Folio copiado', d: '' }); }}><i className="fa-regular fa-copy" /></button>
        </div>
        <p className="sl-ok__nota"><i className="fa-regular fa-bell" aria-hidden />Te avisaremos cada avance.</p>
        <button className="sl-link sl-ok__ver" onClick={() => ctx.verSolicitud(s.id)}>Ver mi solicitud</button>
      </main>
      <div className="sl-pie"><button className="btn-primario" onClick={nav.back}>Volver a mis solicitudes</button></div>
    </div>
  );
}

/* ---------- Detalle / estado de la solicitud ---------- */
type Hito = { t: string; d: string; e: 'ok' | 'actual' | 'pausa' | 'siguiente' | 'pend' };
const hitos = (s: Sol): Hito[] => {
  switch (s.estado) {
    case 'recibida': return [{ t: 'Recibida', d: s.corta, e: 'ok' }, { t: 'En evaluación', d: 'Siguiente paso', e: 'siguiente' }, { t: 'Respuesta', d: s.plazo, e: 'pend' }];
    case 'evaluacion': return [{ t: 'Recibida', d: s.corta, e: 'ok' }, { t: 'En evaluación', d: 'Revisando tu caso', e: 'actual' }, { t: 'Respuesta', d: s.plazo, e: 'pend' }];
    case 'pausa': return [{ t: 'Recibida', d: s.corta, e: 'ok' }, { t: 'En pausa', d: 'Esperando tus documentos', e: 'pausa' }, { t: 'Respuesta', d: s.plazo, e: 'pend' }];
    default: return [{ t: 'Recibida', d: s.corta, e: 'ok' }, { t: 'Evaluada', d: s.evaluada ?? '', e: 'ok' }, { t: 'Respondida', d: `${s.respuesta?.fecha ?? ''} · también en tu correo`, e: 'ok' }];
  }
};

export function DetalleSolicitud({ nav, ctx, id, activo }: { nav: Nav; ctx: SolCtx; id: string; activo: boolean }) {
  const s = ctx.sols.find((x) => x.id === id);
  const [contaste, setContaste] = useState(true);
  const [completa, setCompleta] = useState(false);
  const [util, setUtil] = useState<'' | 'si' | 'no'>('');
  const [enviandoDocs, setEnviandoDocs] = useState(false);
  if (!s) return null;
  const copiar = () => ctx.setAviso({ tipo: 'ok', t: 'Folio copiado', d: '' });
  const dudas = () => ctx.setAviso({ tipo: 'ok', t: 'Pronto podrás escribirnos desde aquí', d: 'Mientras tanto, llámanos al 600 510 0000.' });
  const actualizar = (f: (x: Sol) => Sol) => ctx.setSols((l) => l.map((x) => (x.id === s.id ? f(x) : x)));
  const faltan = s.faltan ?? [];
  const subidos = faltan.filter((f) => f.archivo).length;
  const enviarDocs = () => {
    if (subidos < faltan.length || enviandoDocs) return;
    setEnviandoDocs(true);
    window.setTimeout(() => {
      setEnviandoDocs(false);
      actualizar((x) => ({ ...x, estado: 'evaluacion', plazo: `Antes del ${fechaCorta(masHabiles(new Date(), 5))}`, adjuntos: [...x.adjuntos, ...faltan.map((f) => (f.archivo ?? '').split(' · ')[0])], faltan: undefined }));
      ctx.setAviso({ tipo: 'ok', t: '¡Listo! Recibimos tus documentos', d: 'Seguimos con la evaluación de tu solicitud.' });
    }, 1000);
  };
  const cerrada = s.estado === 'cerrada';

  return (
    <div className="screen pf sl">
      <Cabecera titulo="Solicitud" onVolver={nav.back} />
      {activo && <AvisoCambio aviso={ctx.aviso} onCerrar={() => ctx.setAviso(null)} />}
      <main className="sl__cont">
        <section className="sl-box sl-cab">
          <div className="sl-card__top">
            <span className={'sl-ico' + (cerrada ? ' is-gris' : '')}><i className={ICONO[s.tipo]} aria-hidden /></span>
            <span className="sl-card__txt"><span className="sl-card__k">{s.tipo} · {s.area}</span><h2>{s.titulo}</h2></span>
          </div>
          <div className="sl-card__est"><span className={'sl-est is-' + s.estado}>{ESTADO_TXT[s.estado]}</span><Folio folio={s.folio} onCopiar={copiar} /></div>
        </section>

        {s.estado === 'recibida' && (
          <div className="sl-banner"><i className="fa-solid fa-clock" aria-hidden /><div><b>Respuesta en 5 días hábiles</b><span>Te avisaremos cada avance.</span></div></div>
        )}
        {s.estado === 'evaluacion' && (s.demora
          ? <div className="sl-banner is-demora"><i className="fa-solid fa-clock" aria-hidden /><div><b>Con demora</b><span>Te respondemos {s.demora.replace('respuesta ', '')}.</span></div></div>
          : <div className="sl-banner"><i className="fa-solid fa-clock" aria-hidden /><div><b>Estamos revisando tu caso</b><span>Te respondemos {s.plazo.toLowerCase()}.</span></div></div>)}

        {s.estado === 'pausa' && (
          <section className="sl-box">
            <div className="sl-box__h"><h3>Nos faltan documentos</h3><span className="sl-cuenta">{subidos} de {faltan.length}</span></div>
            <p className="sl-box__sub">Antes del 10 dic</p>
            <ul className="sl-faltan">
              {faltan.map((f, k) => (
                <li key={f.n} className={f.archivo ? 'is-ok' : ''}>
                  {f.archivo ? <>
                    <i className="fa-regular fa-circle-check sl-faltan__ico" aria-hidden />
                    <span className="sl-faltan__txt"><b>{f.n}</b><small>{f.archivo}</small></span>
                    <button className="sl-docs__quitar" aria-label={`Quitar ${f.n}`} onClick={() => actualizar((x) => ({ ...x, faltan: x.faltan?.map((y, j) => (j === k ? { n: y.n } : y)) }))}><i className="fa-regular fa-trash-can" /></button>
                  </> : <label className="sl-faltan__subir">
                    <i className="fa-solid fa-file-arrow-up sl-faltan__ico is-azul" aria-hidden />
                    <span className="sl-faltan__txt"><b>{f.n}</b><small>Toca para subir</small></span>
                    <i className="fa-solid fa-chevron-right sl-faltan__chev" aria-hidden />
                    <input type="file" accept=".pdf,image/png,image/jpeg" className="sr-only" aria-label={`Subir ${f.n}`}
                      onChange={(e) => { const x = e.target.files?.[0]; if (x) actualizar((y) => ({ ...y, faltan: y.faltan?.map((z, j) => (j === k ? { ...z, archivo: `${x.name} · ${(x.size / 1048576).toFixed(1).replace('.', ',')} MB` } : z)) })); e.target.value = ''; }} />
                  </label>}
                </li>
              ))}
            </ul>
            <span className="sl-ayuda"><i className="fa-regular fa-circle-question" aria-hidden />PDF, PNG o JPG · máx. 5 MB</span>
          </section>
        )}

        {s.estado === 'respondida' && s.respuesta && <>
          <section className="sl-box">
            <div className="sl-box__h"><h3><i className="fa-regular fa-envelope-open" aria-hidden />Nuestra respuesta</h3><span className="sl-box__fecha">{s.respuesta.fecha}</span></div>
            <p className={'sl-resp' + (completa ? ' is-completa' : '')}>{s.respuesta.txt}</p>
            <div className="sl-resp__acc">
              <button className="sl-pill" aria-expanded={completa} onClick={() => setCompleta(!completa)}>{completa ? 'Leer menos' : 'Leer completa'}</button>
              <button className="sl-pill" onClick={() => ctx.setAviso({ tipo: 'ok', t: 'Descargando PDF', d: `Respuesta folio ${s.folio}.` })}>PDF</button>
            </div>
          </section>
          <section className="sl-box">
            <h3 className="sl-box__t">¿Te sirvió?</h3>
            {util ? <p className="sl-gracias" role="status"><i className="fa-regular fa-heart" aria-hidden />¡Gracias! {util === 'si' ? 'Nos alegra haberte ayudado.' : 'Usaremos tu opinión para mejorar.'}</p> : (
              <div className="sl-util">
                <button onClick={() => setUtil('si')}><i className="fa-regular fa-thumbs-up" aria-hidden />Sí</button>
                <button onClick={() => setUtil('no')}><i className="fa-regular fa-thumbs-down" aria-hidden />No</button>
              </div>
            )}
          </section>
        </>}

        {cerrada && (
          <section className="sl-box">
            <h3 className="sl-box__t">¿Por qué se cerró?</h3>
            <p className="sl-box__p">{s.motivo}</p>
            <p className="sl-nota-azul">La dejamos lista: solo adjunta los documentos.</p>
          </section>
        )}

        {!cerrada && (
          <section className="sl-box">
            <h3 className="sl-box__t">Seguimiento</h3>
            <ol className="sl-hitos">
              {hitos(s).map((h) => (
                <li key={h.t} className={'is-' + h.e}>
                  <span className="sl-hitos__p" aria-hidden>{h.e === 'ok' && <i className="fa-solid fa-check" />}</span>
                  <span className="sl-hitos__txt"><b>{h.t}</b><small>{h.d}</small></span>
                  <span className="sr-only">{h.e === 'ok' ? 'Listo' : h.e === 'actual' || h.e === 'pausa' ? 'Paso actual' : 'Pendiente'}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {(s.estado === 'recibida' || s.estado === 'evaluacion') && (
          <section className="sl-box">
            <button className="sl-box__h sl-plegar" aria-expanded={contaste} onClick={() => setContaste(!contaste)}>
              <h3>Lo que nos contaste</h3><i className="fa-solid fa-chevron-up" aria-hidden />
            </button>
            {contaste && <>
              <dl className="sl-dl">
                <div><dt>Ingresada</dt><dd>{s.ingresada}</dd></div>
                <div><dt>Canal</dt><dd>App</dd></div>
                <div><dt>Tema específico</dt><dd>{s.tema}</dd></div>
              </dl>
              <p className="sl-cita">“{s.texto}”</p>
              {s.adjuntos.length > 0 && (
                <ul className="sl-adj">
                  {s.adjuntos.slice(0, 2).map((a) => <li key={a}><i className="fa-solid fa-paperclip" aria-hidden />{a}</li>)}
                  {s.adjuntos.length > 2 && <li aria-label={`y ${s.adjuntos.length - 2} más`}>+{s.adjuntos.length - 2}</li>}
                </ul>
              )}
            </>}
          </section>
        )}

        {!cerrada && <button className="sl-dudas" onClick={dudas}><i className="fa-regular fa-comments" aria-hidden />¿Tienes dudas? Escríbenos</button>}
      </main>
      {s.estado === 'pausa' && (
        <div className="sl-pie">
          <button className={'btn-primario' + (subidos === faltan.length ? '' : ' is-off')} aria-disabled={subidos < faltan.length} onClick={enviarDocs}>
            {enviandoDocs ? <span className="spinner-anillo spinner-anillo--btn" aria-label="Enviando" /> : `Enviar documentos (${subidos} de ${faltan.length})`}
          </button>
        </div>
      )}
      {cerrada && <div className="sl-pie"><button className="btn-primario" onClick={() => nav.push('solForm', 'reenviar:' + s.id)}>Enviar de nuevo esta solicitud</button></div>}
    </div>
  );
}
