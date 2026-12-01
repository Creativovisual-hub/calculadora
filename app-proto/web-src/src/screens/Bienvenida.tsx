import { useEffect, useState } from 'react';
import type { Nav } from '../App';
import { reproducir, SONIDO_BIENVENIDA } from '../ui/sonido';

const A = '/a/bien/';

/* Burbuja de beneficio con su pictograma (estático) */
function Burbuja({ x, y, d, children }: { x: number; y: number; d: number; children: React.ReactNode }) {
  return (
    <div className="burbuja" style={{ left: x, top: y, animationDelay: `${d}ms` }}>
      <div className="burbuja__p">{children}</div>
    </div>
  );
}
const Img = ({ src, inset, pad, rot, w, h }: { src: string; inset: string; pad: string; rot?: number; w?: string; h?: string }) => (
  <div className="pz" style={{ inset }}>
    {rot !== undefined ? (
      <div className="pz__rot" style={{ width: w, height: h, transform: `translate(-50%,-50%) rotate(${rot}deg)` }}>
        <div className="pz__pad" style={{ inset: pad }}><img src={`${A}${src}`} alt="" /></div>
      </div>
    ) : <div className="pz__pad" style={{ inset: pad }}><img src={`${A}${src}`} alt="" /></div>}
  </div>
);

const LOGO: [string, string][] = [
  ['v0', '8.86% 62.1% 72.66% 33.88%'], ['v1', '8.86% 56.58% 72.66% 39.05%'], ['v2', '1% 53.71% 65.39% 44.11%'],
  ['v3', '8.86% 48.01% 72.66% 47.62%'], ['v4', '0 42.34% 72.94% 56.68%'], ['v5', '8.86% 36.26% 72.66% 59.27%'],
  ['v6', '8.86% 31.75% 72.66% 64.93%'], ['v7', '45.06% 11.18% -0.09% 75.64%'], ['v8', '43.52% 0 1.45% 89.34%'],
  ['v9', '45.16% 52.96% -0.19% 33.88%'], ['v10', '28.94% 25.69% -0.08% 61.15%'], ['v11', '44.96% 39.97% 1.1% 48.59%'],
];

/* 5.3 · Bienvenida — Switch bienestar (fondo blanco) */
export function Bienvenida({ nav }: { nav: Nav }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    // Logo sonoro calzado con la animación: su clic (0,2 s) cae cuando se enciende el switch (0,9 s)
    // y su acorde principal (0,9 s) cuando aparece «bienvenida» (switch + 0,7 s)
    const s = setTimeout(() => void reproducir(SONIDO_BIENVENIDA, 0.5), 700);
    const a = setTimeout(() => { setOn(true); navigator.vibrate?.(30); }, 900);
    const b = setTimeout(() => nav.reset('privado'), 3900);
    return () => { clearTimeout(s); clearTimeout(a); clearTimeout(b); };
  }, []);
  return (
    <div className="screen bien">
      <div className="bien__stage">
        <img className="bien__isotipo" src={`${A}isotipo.svg`} alt="" />
        <div className="bien__logo" aria-label="Caja Los Andes">
          <div className="pz" style={{ inset: '8.76% 68.38% 1.44% 0' }}><img src={`${A}isotype.svg`} alt="" /></div>
          {LOGO.map(([s, i], k) => <div key={s} className="pz bien__letra" style={{ inset: i, animationDelay: `${1400 + k * 35}ms` }}><img src={`${A}${s}.svg`} alt="" /></div>)}
        </div>

        <Burbuja x={10.62} y={299.93} d={1500}><Img src="salud-a.svg" inset="17.56% 7.97% 9.38% 7.97%" pad="-1.88% -1.62% -1.87% -1.62%" /></Burbuja>
        <Burbuja x={51.95} y={227.52} d={1600}><Img src="avion-a.svg" inset="-8% -8.01% -3.59% -3.59%" pad="-1.79% -1.68%" rot={-45} w="70.6%" h="68.6%" /></Burbuja>
        <Burbuja x={122.14} y={185.89} d={1700}>
          <Img src="grad-r.svg" inset="42.19% 21.88% 25% 21.88%" pad="-4.17% -2.43%" />
          <Img src="grad-t.svg" inset="15.63% 6.25% 46.88% 6.25%" pad="-3.65% -1.56%" />
          <Img src="grad-a.svg" inset="34.38% 11.88% 25.78% 50%" pad="-3.43% -3.59%" />
        </Burbuja>
        <Burbuja x={202.86} y={185.89} d={1800}><Img src="desc-a.svg" inset="9.38% 9.37% 10.64% 10.64%" pad="-1.71%" /></Burbuja>
        <Burbuja x={273.05} y={227.52} d={1900}>
          <Img src="alc-t.svg" inset="29.69% 15.63% 10.94% 16.41%" pad="-2.3% -2.01%" />
          <Img src="alc-a.svg" inset="6.25% 15.63% 65.63% 56.25%" pad="-4.86%" />
        </Burbuja>
        <Burbuja x={314.38} y={299.93} d={2000}>
          <Img src="gas-t.svg" inset="8.28%" pad="-1.75% -6.25%" rot={-45} w="25.9%" h="110.5%" />
          <Img src="gas-a.svg" inset="5.02% 5.02% 7.63% 7.63%" pad="-1.68% -5.83%" rot={45} w="25.9%" h="109.8%" />
        </Burbuja>

        <div className={'bien__switch' + (on ? ' is-on' : '')}>
          <div className="bien__switch-luz" />
          <div className="bien__perilla" />
        </div>
        <p className="bien__estado" aria-live="polite">{on ? 'Tu bienestar está activo' : 'Activando tu bienestar…'}</p>
        <p className={'bien__l1' + (on ? ' is-in' : '')}>Te damos la</p>
        <p className={'bien__l2' + (on ? ' is-in' : '')}>bienvenida</p>
      </div>
    </div>
  );
}
