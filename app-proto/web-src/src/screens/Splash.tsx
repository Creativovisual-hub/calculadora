import { useEffect, useState } from 'react';

const S = '/a/splash/';
/* Letras del logo: [archivo, inset, inicio (s)] — tiempos tomados de la animación de Figma (2,8 s) */
const LETRAS: [string, string, number][] = [
  ['v0', '8.86% 62.1% 72.66% 33.88%', 0.4446], ['v1', '8.86% 56.58% 72.66% 39.05%', 0.4511], ['v2', '1% 53.71% 65.39% 44.11%', 0.4586],
  ['v3', '8.86% 48.01% 72.66% 47.62%', 0.4654], ['v4', '0 42.34% 72.94% 56.68%', 0.4725], ['v5', '8.86% 36.26% 72.66% 59.27%', 0.48],
  ['v6', '8.86% 31.75% 72.66% 64.93%', 0.4871], ['v7', '45.06% 11.18% -0.09% 75.64%', 0.4946], ['v8', '43.52% 0 1.45% 89.34%', 0.5021],
  ['v9', '45.16% 52.96% -0.19% 33.88%', 0.5089], ['v10', '28.94% 25.69% -0.08% 61.15%', 0.5154], ['v11', '44.96% 39.97% 1.1% 48.59%', 0.5229],
];
const T = 2.8;

/* Splash · Ligth-mode (Figma 849:31167): trazo del isotipo → relleno → se encoge al logo → entran las letras */
export function Splash({ onFin }: { onFin: () => void }) {
  const [saliendo, setSaliendo] = useState(false);
  useEffect(() => {
    const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const a = setTimeout(() => setSaliendo(true), reducido ? 600 : 3300);
    const b = setTimeout(onFin, reducido ? 900 : 3650);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  return (
    <div className={'splash' + (saliendo ? ' is-fuera' : '')} role="img" aria-label="Caja Los Andes">
      <div className="splash__stage">
        <img className="splash__isotipo" src={`${S}isotipo.svg`} alt="" />
        <div className="splash__logo">
          <div className="splash__pz splash__isotype" style={{ inset: '8.76% 68.38% 1.44% 0' }}><img src={`${S}isotype.svg`} alt="" /></div>
          {LETRAS.map(([f, inset, t]) => (
            <div key={f} className="splash__pz splash__letra" style={{ inset, animationDelay: `${(t * T).toFixed(3)}s` }}><img src={`${S}${f}.svg`} alt="" /></div>
          ))}
        </div>
        <svg className="splash__trazo splash__trazo--azul" viewBox="0 0 167.52 170.955" fill="none" aria-hidden>
          <path pathLength={1} d="M166.52 169.945L81.71 13.405C72.75 -3.135 49.01 -3.135 40.05 13.405L1 85.475C47.65 85.475 85.47 123.305 85.47 169.955L164.09 169.945" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="#094AFF" />
        </svg>
        <svg className="splash__trazo splash__trazo--celeste" viewBox="0 0 86.48 86.48" fill="none" aria-hidden>
          <path pathLength={1} d="M85.48 1C38.83 1 1 38.82 1 85.48H39.71L84.1 3.54" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="#06C2FA" />
        </svg>
      </div>
    </div>
  );
}
