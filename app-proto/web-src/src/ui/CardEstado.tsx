import type { ReactNode } from 'react';

/* Card de estado (Figma · «Card» 335 × 122): ícono, título + dato, badge y pie con aviso + «Ver detalle →». */
export function EscudoCorazon() {
  return (
    <svg viewBox="0 0 40 44" width="32" height="35" fill="none" aria-hidden>
      <path d="M20 3 5 8.6v11.6c0 9.8 6.4 17.6 15 20.8 8.6-3.2 15-11 15-20.8V8.6L20 3Z" stroke="currentColor" strokeWidth="3.2" strokeLinejoin="round" />
      <path d="M20 30.5s-8-4.9-8-10.6a4.4 4.4 0 0 1 8-2.6 4.4 4.4 0 0 1 8 2.6c0 5.7-8 10.6-8 10.6Z" fill="currentColor" />
    </svg>
  );
}

export function CardEstado({ icono = <EscudoCorazon />, titulo, dato, badge, aviso, accion = 'Ver detalle', onVer, className = '' }:
  { icono?: ReactNode; titulo: string; dato: string; badge: string; aviso: string; accion?: string; onVer: () => void; className?: string }) {
  return (
    <button className={'fc ' + className} onClick={onVer} aria-label={`${titulo}: ${dato}. ${badge}. ${aviso}. ${accion}`}>
      <span className="fc__cab" aria-hidden>
        <span className="fc__ico">{icono}</span>
        <span className="fc__id"><b>{titulo}</b><span>{dato}</span></span>
        <span className="fc__badge">{badge}</span>
      </span>
      <span className="fc__pie" aria-hidden>
        <span className="fc__aviso"><i className="fa-solid fa-circle-info" />{aviso}</span>
        <span className="fc__ver">{accion}<i className="fa-solid fa-arrow-right" /></span>
      </span>
    </button>
  );
}
