import { useEffect, useRef, useState } from 'react';
import { UserCheck, Users, HeartPulse, GraduationCap, Receipt, Download, FileCheck2, type LucideIcon } from 'lucide-react';
import { EnApp } from '../ui/Comun';

/* Certificados (privado): lista directa agrupada por tipo. Cada certificado se descarga en un toque,
   sin pasos intermedios (son pocos: verlos todos de una vez es más rápido que abrir cada tipo). */
type Cert = { t: string; d: string };
type Tipo = { t: string; I: LucideIcon; certs: Cert[] };
const TIPOS: Tipo[] = [
  { t: 'Afiliación', I: UserCheck, certs: [
    { t: 'Afiliación vigente', d: 'Acredita que estás afiliado' }] },
  { t: 'Asignación familiar', I: Users, certs: [
    { t: 'Tramo vigente', d: 'Tramo y monto mensual' },
    { t: 'Cargas familiares', d: 'Cargas a tu nombre' }] },
  { t: 'Licencias médicas', I: HeartPulse, certs: [
    { t: 'Licencias pagadas', d: 'Pagos por período' },
    { t: 'Subsidios pagados', d: 'Por incapacidad laboral' }] },
  { t: 'Educación', I: GraduationCap, certs: [
    { t: 'Becas y bonos', d: 'Beneficios recibidos' }] },
  { t: 'Créditos', I: Receipt, certs: [
    { t: 'Deuda vigente', d: 'Saldo de tu crédito' },
    { t: 'Pago total', d: 'Crédito pagado' }] },
];

export function Certificados({ onVolver }: { onVolver: () => void }) {
  const [generando, setGenerando] = useState('');
  const [toast, setToast] = useState<{ t: string; k: number } | null>(null);
  const tToast = useRef(0);
  const tGen = useRef(0);
  useEffect(() => () => { clearTimeout(tToast.current); clearTimeout(tGen.current); }, []);
  const descargar = (c: Cert) => {
    if (generando) return;
    setGenerando(c.t);
    tGen.current = window.setTimeout(() => {
      setGenerando(''); setToast({ t: c.t, k: Date.now() }); clearTimeout(tToast.current);
      tToast.current = window.setTimeout(() => setToast(null), 3200);
    }, 1400);
  };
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
        {TIPOS.map((x) => (
          <section key={x.t} className="ce-grupo" aria-labelledby={`ce-${x.t}`}>
            <h3 id={`ce-${x.t}`} className="ce-grupo__t"><x.I size={18} strokeWidth={1.8} aria-hidden />{x.t}</h3>
            <ul className="ce-certs">
              {x.certs.map((c) => {
                const gen = generando === c.t;
                return (
                  <li key={c.t} className="ce-cert">
                    <span className="ce-cert__tx"><b>{c.t}</b><span>{c.d}</span></span>
                    <button className="ce-desc" aria-label={gen ? `Generando certificado: ${c.t}` : `Descargar certificado: ${c.t}`} aria-busy={gen} disabled={!!generando && !gen} onClick={() => descargar(c)}>
                      {gen ? <span className="ce-gira" aria-hidden /> : <Download size={20} strokeWidth={2} aria-hidden />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </main>
      {toast && (<EnApp>
        <div key={toast.k} className="nt-toast nt-toast--flota" role="status">
          <span className="nt-toast__ico ce-toast__ico"><FileCheck2 size={20} strokeWidth={1.8} aria-hidden /></span>
          <div className="nt-toast__tx"><b>Certificado descargado</b><span>{toast.t}</span></div>
        </div>
      </EnApp>)}
    </div>
  );
}
