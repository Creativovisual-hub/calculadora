import { useMemo, useRef, type ReactNode, type Ref } from 'react';

/* ---------- Input · componente de Figma «Input» (1100:24568) ----------
   Etiqueta (+ «*» si es obligatorio) · Campo: ícono izquierdo + texto + ícono derecho (borrar) · Mensaje de ayuda.
   Estados: Default · Hover · Active · Focused (los tres por CSS) · Error · Success · Disabled. */
export type EstadoInput = 'Default' | 'Error' | 'Success' | 'Disable';

export function Input({
  label, value, onChange, onBlur, onFocus, estado = 'Default', ayuda, placeholder, tipo = 'text', modo, prefijo, max, contador, clase, autoFocus,
  icono, obligatorio = true, limpiar = true, derecha, id: idP, inputRef, autoComplete = 'off', autoCapitalize = 'off', describedBy, ayudaViva,
}: {
  label: string; value: string; onChange: (v: string) => void; onBlur?: () => void; onFocus?: () => void; estado?: EstadoInput; ayuda?: ReactNode; placeholder?: string;
  tipo?: string; modo?: 'email' | 'tel' | 'numeric' | 'text'; prefijo?: string; max?: number; contador?: boolean; clase?: string; autoFocus?: boolean;
  /** Ícono izquierdo: nombre de Font Awesome sin «fa-» (regular, ej.: «envelope») o clases completas («fa-solid fa-lock»). */
  icono?: string;
  /** Muestra el «*» rojo junto a la etiqueta. */
  obligatorio?: boolean;
  /** Ícono derecho «xmark» para borrar el texto (se ve cuando hay texto). */
  limpiar?: boolean;
  /** Reemplaza el ícono derecho (ej.: el ojo de la clave). */
  derecha?: ReactNode;
  id?: string; inputRef?: Ref<HTMLInputElement>; autoComplete?: string; autoCapitalize?: string; describedBy?: string;
  /** El mensaje de ayuda se anuncia al cambiar (lectores de pantalla). */
  ayudaViva?: boolean;
}) {
  const auto = useMemo(() => 'in-' + Math.random().toString(36).slice(2), []);
  const id = idP ?? auto;
  const propio = useRef<HTMLInputElement | null>(null);
  const off = estado === 'Disable';
  const setRef = (el: HTMLInputElement | null) => {
    propio.current = el;
    if (typeof inputRef === 'function') inputRef(el); else if (inputRef) (inputRef as { current: HTMLInputElement | null }).current = el;
  };
  return (
    <div className={`inp is-${estado.toLowerCase()}` + (clase ? ' ' + clase : '')}>
      <label className="inp__label" htmlFor={id}>{label}{obligatorio && <span className="inp__req" aria-hidden>*</span>}</label>
      <div className="inp__slot">
        {icono && <span className="inp__ico" aria-hidden><i className={icono.includes(' ') ? icono : `fa-regular fa-${icono}`} /></span>}
        {prefijo && <span className="inp__pre">{prefijo}</span>}
        <input id={id} ref={setRef} type={tipo} inputMode={modo} value={value} placeholder={placeholder} disabled={off} maxLength={max} autoFocus={autoFocus}
          autoComplete={autoComplete} autoCapitalize={autoCapitalize} spellCheck={false} required={obligatorio}
          aria-invalid={estado === 'Error'} aria-describedby={[ayuda ? id + '-h' : '', describedBy ?? ''].filter(Boolean).join(' ') || undefined}
          onChange={(e) => onChange(e.target.value)} onBlur={onBlur} onFocus={onFocus} />
        {contador && max && <span className="inp__cont">{value.length}/{max}</span>}
        {derecha ?? (limpiar && value && !off && (
          <button type="button" className="inp__x" aria-label={`Borrar ${label.toLowerCase()}`}
            onMouseDown={(e) => e.preventDefault()} onClick={() => { onChange(''); propio.current?.focus(); }}>
            <i className="fa-solid fa-xmark" />
          </button>
        ))}
      </div>
      {ayuda && <p className="inp__help" id={id + '-h'} aria-live={ayudaViva ? 'polite' : undefined}>{ayuda}</p>}
    </div>
  );
}
