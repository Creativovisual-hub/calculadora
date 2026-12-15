import { useEffect, useState } from 'react';
import type { Nav } from '../App';
import { reproducir, SONIDO_BIENVENIDA } from '../ui/sonido';

const S = '/a/splash/';

const LOGO: [string, string][] = [
  ['v0', '8.86% 62.1% 72.66% 33.88%'], ['v1', '8.86% 56.58% 72.66% 39.05%'], ['v2', '1% 53.71% 65.39% 44.11%'],
  ['v3', '8.86% 48.01% 72.66% 47.62%'], ['v4', '0 42.34% 72.94% 56.68%'], ['v5', '8.86% 36.26% 72.66% 59.27%'],
  ['v6', '8.86% 31.75% 72.66% 64.93%'], ['v7', '45.06% 11.18% -0.09% 75.64%'], ['v8', '43.52% 0 1.45% 89.34%'],
  ['v9', '45.16% 52.96% -0.19% 33.88%'], ['v10', '28.94% 25.69% -0.08% 61.15%'], ['v11', '44.96% 39.97% 1.1% 48.59%'],
];

/* 5.3 · Bienvenida — Switch bienestar (fondo blanco) */
export function Bienvenida({ nav }: { nav: Nav }) {
  const [on, setOn] = useState(false);
  // 1) switch + «Te damos la Bienvenida» → 2) eso sale → 3) entra la animación del splash, tal cual
  const [fase, setFase] = useState<'switch' | 'sale' | 'splash'>('switch');
  useEffect(() => {
    // Logo sonoro calzado con la animación: su clic (0,2 s) cae cuando se enciende el switch (0,9 s)
    // y su acorde principal (0,9 s) cuando aparece «bienvenida» (switch + 0,7 s)
    const s = setTimeout(() => void reproducir(SONIDO_BIENVENIDA, 0.5), 700);
    const a = setTimeout(() => { setOn(true); navigator.vibrate?.(30); }, 900);
    const c = setTimeout(() => setFase('sale'), 2900);
    const d = setTimeout(() => setFase('splash'), 3350);
    const b = setTimeout(() => nav.reset('privado'), 3350 + 3000);
    return () => { clearTimeout(s); clearTimeout(a); clearTimeout(c); clearTimeout(d); clearTimeout(b); };
  }, []);
  return (
    <div className="screen bien">
      <div className={'bien__stage' + (on ? ' is-on' : '') + (fase !== 'switch' ? ' is-sale' : '') + (fase === 'splash' ? ' is-splash' : '')}>
        {/* Después del switch y la bienvenida: la animación del splash tal cual (mismas posiciones y tiempos) */}
        <div className="bien__spl" aria-label="Caja Los Andes" role="img">
          <img className="bien__spl-iso" src={`${S}isotipo.svg`} alt="" />
          <div className="bien__spl-logo">
            <div className="bien__spl-pz bien__spl-isotype" style={{ inset: '8.76% 68.38% 1.44% 0' }}><img src={`${S}isotype.svg`} alt="" /></div>
            {LOGO.map(([s, i], k) => <div key={s} className="bien__spl-pz bien__spl-letra" style={{ inset: i, animationDelay: `${1245 + k * 20}ms` }}><img src={`${S}${s}.svg`} alt="" /></div>)}
          </div>
          <img className="bien__spl-somos" src={`${S}somos-cchc.svg`} alt="" />
          <svg className="bien__spl-trazo bien__spl-trazo--azul" viewBox="0 0 167.52 170.955" fill="none"><path pathLength={1} d="M166.52 169.945L81.71 13.405C72.75 -3.135 49.01 -3.135 40.05 13.405L1 85.475C47.65 85.475 85.47 123.305 85.47 169.955L164.09 169.945" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="#094AFF" /></svg>
          <svg className="bien__spl-trazo bien__spl-trazo--celeste" viewBox="0 0 86.48 86.48" fill="none"><path pathLength={1} d="M85.48 1C38.83 1 1 38.82 1 85.48H39.71L84.1 3.54" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="#06C2FA" /></svg>
        </div>

        <div className={'bien__switch' + (on ? ' is-on' : '')}>
          <div className="bien__switch-luz" />
          <div className="bien__perilla" />
        </div>
        <p className="bien__estado" aria-live="polite">{on ? 'Tu Bienestar está activo' : 'Activando tu Bienestar…'}</p>
        <p className={'bien__l1' + (on ? ' is-in' : '')}>Te damos la</p>
        <p className={'bien__l2' + (on ? ' is-in' : '')}>Bienvenida</p>
      </div>
    </div>
  );
}
