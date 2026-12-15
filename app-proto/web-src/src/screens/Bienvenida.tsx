import { useEffect, useState } from 'react';
import type { Nav } from '../App';
import { reproducir, SONIDO_BIENVENIDA } from '../ui/sonido';

const A = '/a/bien/';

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
      <div className={'bien__stage' + (on ? ' is-on' : '')}>
        {/* Isotipo en outline que se dibuja solo grande y fino, por detrás de todo. Se forma como en el splash cuando se enciende el switch */}
        <svg className="bien__trazo" viewBox="-4 -4 258 177" aria-hidden>
          {/* Igual que el splash: los dos trazos se dibujan a la vez y luego el isotipo se rellena (tenue, para no competir con el texto) */}
          <path className="bien__relleno-a" d="M250 168.947L165.193 12.4064C156.228 -4.13546 132.491 -4.13546 123.526 12.4064L84.4778 84.4777C131.13 84.4777 168.947 122.304 168.947 168.955H249.991L250 168.947Z" />
          <path className="bien__relleno-b" d="M84.4777 84.4688C37.826 84.4688 0 122.286 0 168.947H38.7103L84.4777 84.4688Z" />
          <path className="bien__trazo-a" pathLength={1} d="M250 168.947L165.193 12.4064C156.228 -4.13546 132.491 -4.13546 123.526 12.4064L84.4778 84.4777C131.13 84.4777 168.947 122.304 168.947 168.955H247.6" />
          <path className="bien__trazo-b" pathLength={1} d="M84.4777 84.4688C37.826 84.4688 0 122.286 0 168.947H38.7103L83.1 87" />
        </svg>

        {/* Logo arriba y más pequeño */}
        <div className="bien__marca">
        <img className="bien__isotipo" src={`${A}isotipo.svg`} alt="" />
        <div className="bien__logo" aria-label="Caja Los Andes">
          <div className="pz" style={{ inset: '8.76% 68.38% 1.44% 0' }}><img src={`${A}isotype.svg`} alt="" /></div>
          {LOGO.map(([s, i], k) => <div key={s} className="pz bien__letra" style={{ inset: i, animationDelay: `${1400 + k * 35}ms` }}><img src={`${A}${s}.svg`} alt="" /></div>)}
        </div>
        <img className="bien__somos" src="/a/splash/somos-cchc.svg" alt="Somos CChC" />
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
