import { useEffect, useRef, useState } from 'react';
import { UserCheck, Users, HeartPulse, GraduationCap, Receipt, FileText, Download, FileCheck2, type LucideIcon } from 'lucide-react';
import { EnApp } from '../ui/Comun';
import { useArrastrarCerrar } from '../ui/useArrastrarCerrar';

/* Certificados (privado): 5 tipos, como en el sitio. Al tocar uno se abre una hoja con sus certificados
   y cada uno se descarga ahí mismo, sin salir de la pantalla. */
type Cert = { t: string; d: string };
type Tipo = { t: string; d: string; I: LucideIcon; certs: Cert[] };
const TIPOS: Tipo[] = [
  { t: 'Afiliación', d: 'Tu afiliación vigente', I: UserCheck, certs: [
    { t: 'Afiliación a Caja Los Andes', d: 'Acredita que estás afiliado' }] },
  { t: 'Asignación familiar', d: 'Tramo y cargas', I: Users, certs: [
    { t: 'Asignación familiar', d: 'Tramo y monto vigente' },
    { t: 'Cargas familiares', d: 'Cargas reconocidas a tu nombre' }] },
  { t: 'Licencias médicas', d: 'Pagos y subsidios', I: HeartPulse, certs: [
    { t: 'Licencias pagadas', d: 'Pagos por período' },
    { t: 'Subsidios pagados', d: 'Montos por incapacidad laboral' }] },
  { t: 'Educación', d: 'Becas y bonos', I: GraduationCap, certs: [
    { t: 'Beneficios de educación', d: 'Becas y bonos de los últimos años' }] },
  { t: 'Créditos', d: 'Deuda o pago total', I: Receipt, certs: [
    { t: 'Deuda de tu crédito', d: 'Saldo actual de tu crédito' },
    { t: 'Pago total del crédito', d: 'Acredita que pagaste tu crédito' }] },
];
const ICO = { size: 24, strokeWidth: 1.7, 'aria-hidden': true } as const;

export function Certificados({ onVolver }: { onVolver: () => void }) {
  const [tipo, setTipo] = useState<Tipo | null>(null);
  const [toast, setToast] = useState<{ t: string; k: number } | null>(null);
  const tToast = useRef(0);
  const btn = useRef<HTMLButtonElement | null>(null);
  useEffect(() => () => clearTimeout(tToast.current), []);
  const listo = (t: string) => {
    setToast({ t, k: Date.now() }); clearTimeout(tToast.current);
    tToast.current = window.setTimeout(() => setToast(null), 3200);
  };
  const cerrar = () => { setTipo(null); btn.current?.focus(); };
  return (
    <div className="screen ay ce">
      <header className="suc__hdr nt-hdr">
        <button className="suc__back" aria-label="Volver al inicio" onClick={onVolver}><i className="fa-solid fa-arrow-left" /></button>
        <h1>Certificados</h1>
        <span className="suc__back" />
      </header>
      <main className="ay__cont">
        <h2 className="ay__t">¿Qué necesitas?</h2>
        <p className="ay__d">Elige un tipo y descárgalo al instante.</p>
        <ul className="ce-lista">
          {TIPOS.map((x) => (
            <li key={x.t}>
              <button className="ce-tipo" aria-haspopup="dialog" onClick={(e) => { btn.current = e.currentTarget; setTipo(x); }}>
                <span className="ay-canal__ico"><x.I {...ICO} /></span>
                <span className="ay-canal__tx"><b>{x.t}</b><span>{x.d}</span></span>
                <i className="fa-solid fa-chevron-right ce-chev" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </main>
      {tipo && <HojaTipo tipo={tipo} onCerrar={cerrar} onListo={listo} />}
      {toast && (<EnApp>
        <div key={toast.k} className="nt-toast nt-toast--flota" role="status">
          <span className="nt-toast__ico ce-toast__ico"><FileCheck2 size={20} strokeWidth={1.8} aria-hidden /></span>
          <div className="nt-toast__tx"><b>Certificado descargado</b><span>{toast.t}</span></div>
        </div>
      </EnApp>)}
    </div>
  );
}

function HojaTipo({ tipo, onCerrar, onListo }: { tipo: Tipo; onCerrar: () => void; onListo: (t: string) => void }) {
  const ref = useArrastrarCerrar(onCerrar);
  const [generando, setGenerando] = useState('');
  const t = useRef(0);
  useEffect(() => () => clearTimeout(t.current), []);
  const descargar = (c: Cert) => {
    if (generando) return;
    setGenerando(c.t);
    t.current = window.setTimeout(() => { setGenerando(''); onListo(c.t); onCerrar(); }, 1400);
  };
  return (<EnApp>
    <div className="hf hf--velo" onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }}>
      <div className="hf__hoja ce-hoja" ref={ref} role="dialog" aria-modal="true" aria-labelledby="ce-h-t">
        <span className="hf__asa" />
        <div className="hf__cab">
          <div><h2 id="ce-h-t" className="hf__t">{tipo.t}</h2><p className="hf__s">{tipo.certs.length === 1 ? '1 certificado disponible' : `${tipo.certs.length} certificados disponibles`}</p></div>
          <button className="hf__x" aria-label="Cerrar" onClick={onCerrar}><i className="fa-solid fa-xmark" /></button>
        </div>
        <ul className="hf__cuerpo ce-certs">
          {tipo.certs.map((c) => {
            const gen = generando === c.t;
            return (
              <li key={c.t} className="ce-cert">
                <span className="ce-cert__ico"><FileText size={22} strokeWidth={1.7} aria-hidden /></span>
                <span className="ce-cert__tx"><b>{c.t}</b><span>{c.d}</span></span>
                <button className="ce-desc" aria-label={gen ? `Generando certificado: ${c.t}` : `Descargar certificado: ${c.t}`} aria-busy={gen} disabled={!!generando && !gen} onClick={() => descargar(c)}>
                  {gen ? <span className="ce-gira" aria-hidden /> : <Download size={20} strokeWidth={2} aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="ce-nota">En PDF, con tus datos al día de hoy.</p>
      </div>
    </div>
  </EnApp>);
}
