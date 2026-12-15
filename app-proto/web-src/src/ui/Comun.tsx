import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

const C = '/a/comun/';
const P = '/a/picto/';

/* Registro/Encabezado: volver + logo azul centrado (104 de alto en Figma, sin la barra 9:41) */
export function HeaderApp({ onBack }: { onBack?: () => void }) {
  return (
    <header className="hdr-app">
      {onBack ? (
        <button className="hdr-app__back" aria-label="Volver" onClick={onBack}><img src={`${C}volver.svg`} alt="" /></button>
      ) : <span className="hdr-app__back" />}
      <img className="hdr-app__logo" src={`${C}logo-azul.svg`} alt="Caja Los Andes" />
      <span className="hdr-app__back" />
    </header>
  );
}

/* Pictograma/Trámites y app/validacion-biometrica con halo (animación: bob) */
export function PictoBiometria() {
  const v = (src: string, inset: string, pad?: string) => (
    <div className="pv" style={{ inset }}>
      {pad ? <div className="pv__pad" style={{ inset: pad }}><img src={`${P}${src}`} alt="" /></div> : <img className="pv__img" src={`${P}${src}`} alt="" />}
    </div>
  );
  return (
    <div className="picto-heroe" aria-hidden>
      <img className="picto-heroe__halo" src={`${P}halo.svg`} alt="" />
      <div className="picto">
        <div className="pv" style={{ left: 11.25, top: 28.13, width: 49.5, height: 0 }}>
          <div className="pv__pad" style={{ inset: '-1.13px -2.27%' }}><img src={`${P}relleno.svg`} alt="" /></div>
        </div>
        <div className="picto__persona">
          {v('v0.svg', '56.25% 26.56% 9.37% 26.56%', '-3.98% -2.92%')}
          {v('v1.svg', '56.25% 34.38% 9.37% 34.38%', '-3.98% -4.38%')}
          {v('v2.svg', '17.97% 35.94% 48.44% 35.94%', '-4.07% -4.86%')}
          {v('v3.svg', '35.16% 33.83% 43.75% 33.83%', '-6.48% -4.23%')}
          {v('v4.svg', '33.91% 53.59% 62.66% 42.97%')}
          {v('v5.svg', '33.91% 42.97% 62.66% 53.59%')}
          {v('v6.svg', '42.5% 45.31% 55.62% 45.31%', '-72.92% -14.58%')}
          {v('v7.svg', '13.75% 36.07% 71.09% 36.24%', '-9.02% -4.94%')}
        </div>
        <div className="pv" style={{ left: 14.63, top: 4.5, width: 42.75, height: 36 }}>
          <div className="pv__pad" style={{ inset: '-2.73% -2.3%' }}><img src={`${P}trazo.svg`} alt="" /></div>
        </div>
        <div className="pv picto__acento" style={{ left: 45, top: 43.88, width: 20.25, height: 20.25 }}>
          <div className="pv__pad" style={{ inset: '-4.86%' }}><img src={`${P}acento.svg`} alt="" /></div>
        </div>
      </div>
    </div>
  );
}

/* Tarjeta "Consejos" (borde #dde1ea, radio 16) */
export function TarjetaConsejos({ titulo, children }: { titulo?: string; children: ReactNode }) {
  return (
    <div className="consejos">
      {titulo && <p className="consejos__t">{titulo}</p>}
      <div className="consejos__lista">{children}</div>
    </div>
  );
}
export function Consejo({ glifo, children, size = 18 }: { glifo: string; children: ReactNode; size?: number }) {
  return (
    <div className="consejo">
      <span className="consejo__ico"><img src={`${C}${glifo}`} alt="" style={{ width: size, height: size }} /></span>
      <p>{children}</p>
    </div>
  );
}

/* Pantalla con contenido arriba y acciones fijas abajo */
export function PantallaBlanca({ onBack, children, acciones }: { onBack?: () => void; children: ReactNode; acciones: ReactNode }) {
  return (
    <div className="screen blanca">
      <HeaderApp onBack={onBack} />
      <div className="blanca__contenido">{children}</div>
      <div className="blanca__acciones">{acciones}</div>
    </div>
  );
}

/* Hojas y diálogos: se montan en .app para quedar por encima de la barra inferior (las pantallas tienen su propio contexto de apilamiento) */
export function EnApp({ children }: { children: ReactNode }) {
  return createPortal(children, document.querySelector('.app') ?? document.body);
}
