import { useEffect, useState, type CSSProperties } from 'react';

/* Muestra el skeleton mientras "carga" (simulado). Si cambia `clave`, vuelve a cargar. */
export function useCarga(ms: number, clave: unknown = 0) {
  const [cargando, setCargando] = useState(true);
  useEffect(() => {
    setCargando(true);
    const t = setTimeout(() => setCargando(false), ms);
    return () => clearTimeout(t);
  }, [clave]);
  return cargando;
}
/* Al abrir la app el Home queda tras el splash: su skeleton empieza a contar cuando el splash sale */
export function useCargaTrasSplash(ms: number) {
  const [visible, setVisible] = useState(() => !document.getElementById('splash'));
  useEffect(() => {
    if (visible) return;
    const f = () => setVisible(true);
    addEventListener('splashfin', f);
    return () => removeEventListener('splashfin', f);
  }, [visible]);
  const cargando = useCarga(ms, visible);
  return !visible || cargando;
}

/* Bloque base con brillo */
export function Sk({ w, h, r = 12, style, className = '' }: { w?: number | string; h: number | string; r?: number; style?: CSSProperties; className?: string }) {
  return <span className={'sk ' + className} style={{ width: w ?? '100%', height: h, borderRadius: r, ...style }} />;
}
const Linea = ({ w, h = 12 }: { w: number | string; h?: number }) => <Sk w={w} h={h} r={6} />;

/* Tarjeta vertical de beneficio (150/165 × 262) */
export function SkCard({ ancho }: { ancho?: boolean }) {
  return (
    <div className={'skcard' + (ancho ? ' skcard--grid' : '')}>
      <Sk h={104} r={0} />
      <div className="skcard__c"><Linea w="45%" h={10} /><Linea w="80%" h={16} /><Linea w="95%" /><Linea w="70%" /><span style={{ flex: 1 }} /><Linea w="50%" h={10} /></div>
    </div>
  );
}
export const SkTitulo = () => <div className="sktit"><Sk w={4} h={28} r={2} /><Linea w={180} h={18} /></div>;
export const SkCarrusel = () => <div className="skrow"><SkCard /><SkCard /><SkCard /></div>;
export const SkGrilla = ({ n = 4 }: { n?: number }) => <div className="bgrid">{Array.from({ length: n }, (_, i) => <SkCard key={i} ancho />)}</div>;
const SkCirculos = () => (
  <div className="skrow">{Array.from({ length: 5 }, (_, i) => <div key={i} className="skcirc"><Sk w={64} h={64} r={32} /><Linea w={52} h={10} /></div>)}</div>
);

/* Vitrina de beneficios: banner · categorías · marcas · carruseles */
export function SkVitrina() {
  return (
    <div className="sk-col" aria-busy="true" aria-label="Cargando beneficios">
      <Sk h={200} r={32} />
      <div className="skdots"><Sk w={24} h={8} r={4} /><Sk w={8} h={8} r={4} /><Sk w={8} h={8} r={4} /><Sk w={8} h={8} r={4} /></div>
      <SkCirculos />
      <SkTitulo />
      <div className="skrow">{Array.from({ length: 4 }, (_, i) => <div key={i} className="skcirc"><Sk w={96} h={96} r={18} /><Linea w={70} h={12} /></div>)}</div>
      <SkTitulo />
      <SkCarrusel />
    </div>
  );
}

/* Detalle de beneficio: imagen · títulos · 3 cajas · botón · acordeones */
export function SkDetalle() {
  return (
    <div className="sk-col sk-col--det" aria-busy="true" aria-label="Cargando beneficio">
      <Linea w={60} h={14} />
      <Sk h={148} r={16} />
      <Linea w="55%" h={16} />
      <Linea w="75%" h={30} />
      <Linea w="90%" />
      <div className="sk3"><Sk h={72} /><Sk h={72} /><Sk h={72} /></div>
      <Sk h={48} r={24} />
      <Linea w="45%" h={18} />
      <Sk h={56} /><Sk h={56} /><Sk h={56} />
    </div>
  );
}

/* Home público: banner · accesos · cupón */
export function SkHome() {
  return (
    <div className="sk-col sk-col--home" aria-busy="true" aria-label="Cargando inicio">
      <Sk h={287} r={32} />
      <div className="skdots"><Sk w={24} h={8} r={4} /><Sk w={8} h={8} r={4} /><Sk w={8} h={8} r={4} /><Sk w={8} h={8} r={4} /></div>
      <div className="skfila"><Linea w={150} h={18} /><Linea w={90} h={12} /></div>
      <div className="skrow"><Sk w={156} h={164} r={18} /><Sk w={156} h={164} r={18} /><Sk w={156} h={164} r={18} /></div>
      <Linea w={130} h={12} /><Linea w={200} h={18} />
      <Sk h={197} r={18} />
    </div>
  );
}

/* Home privado: licencia · banner · botonera · beneficios */
export function SkPrivado() {
  return (
    <div className="sk-col sk-col--priv" aria-busy="true" aria-label="Cargando tu espacio">
      <Sk h={170} r={20} />
      <Sk h={110} r={20} />
      <Linea w={90} h={12} />
      <div className="sk4">{Array.from({ length: 8 }, (_, i) => <div key={i} className="skcirc"><Sk w={56} h={56} r={16} /><Linea w={56} h={10} /></div>)}</div>
      <Linea w={150} h={12} />
      <div className="skrow"><Sk w={240} h={180} r={18} /><Sk w={240} h={180} r={18} /></div>
    </div>
  );
}
