import { useEffect, useRef, useState } from 'react';
import { ChevronRight, FileCheck, FilePlus2, Star, Users, HeartPulse, GraduationCap, Receipt, Download, FileCheck2, type LucideIcon } from 'lucide-react';
import { EnApp } from '../ui/Comun';
import { useArrastrarCerrar } from '../ui/useArrastrarCerrar';

/* Certificados (privado): lista directa agrupada por tipo. Cada certificado se descarga en un toque,
   sin pasos intermedios (son pocos: verlos todos de una vez es más rápido que abrir cada tipo). */
type Cert = { t: string; d: string; opc?: 'afiliacion' | 'educacion' };
type Tipo = { t: string; I: LucideIcon; certs: Cert[] };
const TIPOS: Tipo[] = [
  { t: 'Más pedidos', I: Star, certs: [
    { t: 'Afiliación vigente', d: 'Acredita que estás afiliado', opc: 'afiliacion' },
    { t: 'Licencias pagadas', d: 'Pagos por período' }] },
  { t: 'Asignación familiar', I: Users, certs: [
    { t: 'Tramo vigente', d: 'Tramo y monto mensual' },
    { t: 'Cargas familiares', d: 'Cargas a tu nombre' }] },
  { t: 'Licencias médicas', I: HeartPulse, certs: [
    { t: 'Subsidios pagados', d: 'Por incapacidad laboral' }] },
  { t: 'Educación', I: GraduationCap, certs: [
    { t: 'Becas y bonos', d: 'Para tu institución educacional', opc: 'educacion' }] },
  { t: 'Créditos', I: Receipt, certs: [
    { t: 'Deuda vigente', d: 'Saldo de tu crédito' },
    { t: 'Pago total', d: 'Crédito pagado' }] },
];
const norm = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function Certificados({ onVolver }: { onVolver: () => void }) {
  const [generando, setGenerando] = useState('');
  const [q, setQ] = useState('');
  const bus = useRef<HTMLInputElement>(null);
  const [hoja, setHoja] = useState<Cert | null>(null);
  const [foco, setFoco] = useState(false);
  const [toast, setToast] = useState<{ t: string; k: number } | null>(null);
  const tToast = useRef(0);
  const tGen = useRef(0);
  useEffect(() => () => { clearTimeout(tToast.current); clearTimeout(tGen.current); }, []);
  const avisar = (t: string) => {
    setToast({ t, k: Date.now() }); clearTimeout(tToast.current);
    tToast.current = window.setTimeout(() => setToast(null), 3200);
  };
  const descargar = (c: Cert) => {
    if (c.opc) { setHoja(c); return; }
    if (generando) return;
    setGenerando(c.t);
    tGen.current = window.setTimeout(() => {
      setGenerando(''); setToast({ t: c.t, k: Date.now() }); clearTimeout(tToast.current);
      tToast.current = window.setTimeout(() => setToast(null), 3200);
    }, 1400);
  };
  const t = norm(q.trim());
  const grupos = TIPOS.map((x) => ({ ...x, certs: t ? x.certs.filter((c) => norm(`${c.t} ${c.d} ${x.t}`).includes(t)) : x.certs })).filter((x) => x.certs.length);
  return (
    <div className="screen ay ce">
      <header className="suc__hdr nt-hdr">
        <button className="suc__back" aria-label="Volver al inicio" onClick={onVolver}><i className="fa-solid fa-arrow-left" /></button>
        <h1>Certificados</h1>
        <span className="suc__back" />
      </header>
      <main className="ay__cont">
        <h2 className="ay__t">¿Qué necesitas?</h2>
        <p className="ay__d">En PDF, con tus datos al día.</p>
        <p className="sr-only" aria-live="polite">{t ? `${grupos.reduce((n, x) => n + x.certs.length, 0)} resultado(s)` : ''}</p>
        <div className={'bbus ce-bbus' + (foco ? ' is-foco' : '')} role="search">
          <div className="bbus__caja">
            <img src="/a/ben/buscar.svg" alt="" />
            <input ref={bus} type="search" value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setFoco(true)} onBlur={() => setFoco(false)} placeholder="Buscar certificado" aria-label="Buscar certificado" enterKeyHint="search" />
            {q && <button className="bbus__x" aria-label="Limpiar búsqueda" onMouseDown={(e) => e.preventDefault()} onClick={() => { setQ(''); bus.current?.focus(); }}><img src="/a/ben/bus-limpiar.svg" alt="" /></button>}
          </div>
        </div>
        {grupos.length === 0 && (
          <div className="ce-vacio" role="status">
            <b>No encontramos «{q.trim()}»</b>
            <span>Prueba con otra palabra, como «afiliación» o «crédito».</span>
          </div>
        )}
        {grupos.map((x) => (
          <section key={x.t} className="ce-grupo" aria-labelledby={`ce-${x.t}`}>
            <h3 id={`ce-${x.t}`} className="ce-grupo__t"><x.I size={18} strokeWidth={1.8} aria-hidden />{x.t}</h3>
            <ul className="ce-certs">
              {x.certs.map((c) => {
                const gen = generando === c.t;
                return (
                  <li key={c.t} className="ce-cert">
                    <span className="ce-cert__tx"><b>{c.t}</b><span>{c.d}</span></span>
                    <button className={'ce-desc' + (c.opc ? ' ce-desc--opc' : '')} aria-label={c.opc ? `Elegir opciones: ${c.t}` : gen ? `Generando certificado: ${c.t}` : `Descargar certificado: ${c.t}`} aria-haspopup={c.opc ? 'dialog' : undefined} aria-busy={gen} disabled={!!generando && !gen} onClick={() => descargar(c)}>
                      {c.opc ? <ChevronRight size={20} strokeWidth={2} aria-hidden /> : gen ? <span className="ce-gira" aria-hidden /> : <Download size={20} strokeWidth={2} aria-hidden />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </main>
      {hoja && <HojaOpciones cert={hoja} onCerrar={() => setHoja(null)} onListo={(t) => { setHoja(null); avisar(t); }} />}
      {toast && (<EnApp>
        <div key={toast.k} className="nt-toast nt-toast--flota" role="status">
          <span className="nt-toast__ico ce-toast__ico"><FileCheck2 size={20} strokeWidth={1.8} aria-hidden /></span>
          <div className="nt-toast__tx"><b>Certificado descargado</b><span>{toast.t}</span></div>
        </div>
      </EnApp>)}
    </div>
  );
}

/* Hoja de opciones: lo que la web pide en pasos (empleador, beneficiario, uso, institución),
   en una sola hoja y con lo más probable ya elegido: tú como beneficiario y tu empleador actual. */
const PERSONAS = [{ id: 'yo', t: 'Tú' }, { id: 'tomas', t: 'Tomás' }, { id: 'sofia', t: 'Sofía' }];
const EMPLEADORES = ['Constructora Los Robles S.A.', 'Servicios Andinos SpA'];
const USOS = [{ id: 'gen', t: 'Fines generales', d: 'Para descuentos y beneficios', I: FileCheck }, { id: 'med', t: 'Fines médicos', d: 'Para instituciones de salud', I: FilePlus2 }];
const INST: Record<string, string[]> = {
  Universidades: ['Universidad de Chile', 'Pontificia Universidad Católica', 'Universidad de Santiago'],
  'Institutos profesionales': ['Duoc UC', 'Inacap', 'AIEP'],
  Colegios: ['Colegio municipal', 'Colegio subvencionado', 'Colegio particular'],
};
function HojaOpciones({ cert, onCerrar, onListo }: { cert: Cert; onCerrar: () => void; onListo: (t: string) => void }) {
  const ref = useArrastrarCerrar(onCerrar);
  const edu = cert.opc === 'educacion';
  const [persona, setPersona] = useState('yo');
  const [emp, setEmp] = useState(EMPLEADORES[0]);
  const [uso, setUso] = useState('gen');
  const [tipo, setTipo] = useState('Universidades');
  const [inst, setInst] = useState('');
  const [gen, setGen] = useState(false);
  const tGen = useRef(0);
  useEffect(() => () => clearTimeout(tGen.current), []);
  const listo = !edu || !!inst;
  const bajar = () => {
    if (!listo || gen) return; setGen(true);
    const quien = PERSONAS.find((x) => x.id === persona)!.t;
    const det = edu ? inst : USOS.find((x) => x.id === uso)!.t;
    tGen.current = window.setTimeout(() => onListo(`${cert.t} · ${det}${persona === 'yo' ? '' : ` · ${quien}`}`), 1400);
  };
  return (<EnApp>
    <div className="hf hf--velo" onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }}>
      <div className="hf__hoja ce-hoja" ref={ref} role="dialog" aria-modal="true" aria-labelledby="ce-h-t">
        <span className="hf__asa" />
        <div className="hf__cab">
          <div><h2 id="ce-h-t" className="hf__t">{cert.t}</h2><p className="hf__s">Revisa los datos y descárgalo.</p></div>
          <button className="hf__x" aria-label="Cerrar" onClick={onCerrar}><i className="fa-solid fa-xmark" /></button>
        </div>
        <div className="hf__cuerpo">
          <fieldset className="ce-campo">
            <legend className="ce-l">¿Para quién?</legend>
            <div className="ce-chips">
              {PERSONAS.map((x) => (
                <label key={x.id} className={'ce-chip' + (persona === x.id ? ' is-on' : '')}>
                  <input type="radio" name="ce-persona" className="sr-only" checked={persona === x.id} onChange={() => setPersona(x.id)} />{x.t}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="ce-campo">
            <span className="ce-l">Empleador</span>
            <span className="hf__sel is-on"><select value={emp} onChange={(e) => setEmp(e.target.value)}>{EMPLEADORES.map((x) => <option key={x}>{x}</option>)}</select><i className="fa-solid fa-chevron-down" /></span>
          </label>
          {!edu && (
            <fieldset className="ce-campo">
              <legend className="ce-l">¿Para qué lo necesitas?</legend>
              <div className="ce-usos">
                {USOS.map((x) => (
                  <label key={x.id} className={'ce-uso' + (uso === x.id ? ' is-on' : '')}>
                    <input type="radio" name="ce-uso" className="sr-only" checked={uso === x.id} onChange={() => setUso(x.id)} />
                    <x.I size={22} strokeWidth={1.8} aria-hidden />
                    <span className="ce-uso__tx"><b>{x.t}</b><span>{x.d}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {edu && (<>
            <label className="ce-campo">
              <span className="ce-l">Tipo de institución</span>
              <span className="hf__sel is-on"><select value={tipo} onChange={(e) => { setTipo(e.target.value); setInst(''); }}>{Object.keys(INST).map((x) => <option key={x}>{x}</option>)}</select><i className="fa-solid fa-chevron-down" /></span>
            </label>
            <label className="ce-campo">
              <span className="ce-l">¿Dónde lo vas a presentar?</span>
              <span className={'hf__sel' + (inst ? ' is-on' : '')}><select value={inst} onChange={(e) => setInst(e.target.value)} aria-required="true"><option value="" disabled>Elige una institución</option>{INST[tipo].map((x) => <option key={x}>{x}</option>)}</select><i className="fa-solid fa-chevron-down" /></span>
            </label>
          </>)}
        </div>
        <div className="hf__acc">
          <button className="btn-primario ce-hoja__btn" disabled={!listo} aria-busy={gen} onClick={bajar}>
            {gen ? <><span className="ce-gira ce-gira--b" aria-hidden />Generando…</> : <><Download size={20} strokeWidth={2} aria-hidden />Descargar PDF</>}
          </button>
        </div>
      </div>
    </div>
  </EnApp>);
}
