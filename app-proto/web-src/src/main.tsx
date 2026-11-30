import { createRoot } from 'react-dom/client';
import '@fontsource/figtree/400.css';
import '@fontsource/figtree/500.css';
import '@fontsource/figtree/600.css';
import '@fontsource/figtree/700.css';
import '@fontsource/figtree/800.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/nunito/500.css';
import '@fontsource/nunito/600.css';
import '@fontsource/plus-jakarta-sans/800.css';
import '@fortawesome/fontawesome-free/css/fontawesome.min.css';
import '@fortawesome/fontawesome-free/css/regular.min.css';
import '@fortawesome/fontawesome-free/css/solid.min.css';
import './styles.css';

/* Zona segura superior (hora, batería): si la app instalada en iPhone la informa en 0,
   se usa un respaldo según el alto de pantalla para que el header no quede bajo la hora. */
/* Alto real de la pantalla: en la app instalada iOS informa una pantalla más corta que la física
   (queda una franja blanca abajo). Se usa el alto físico y todo lo fijo se mide desde .app. */
(function altoApp() {
  const instalada = matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const ajustar = () => {
    const fisico = matchMedia('(orientation: portrait)').matches ? Math.max(screen.height, screen.width) : Math.min(screen.height, screen.width);
    const alto = instalada ? Math.max(innerHeight, fisico) : innerHeight;
    document.documentElement.style.setProperty('--alto-app', `${alto}px`);
  };
  ajustar();
  addEventListener('resize', ajustar);
  addEventListener('orientationchange', () => setTimeout(ajustar, 300));
})();

(function zonaSegura() {
  const p = document.createElement('div');
  p.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top);visibility:hidden;pointer-events:none';
  document.body.appendChild(p);
  const real = p.getBoundingClientRect().height;
  p.remove();
  const instalada = matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  if (instalada && ios && real < 20) {
    const alto = Math.max(screen.height, screen.width);
    const respaldo = alto >= 852 ? 59 : alto >= 812 ? 50 : 20; // Dynamic Island · notch · botón Home
    document.documentElement.style.setProperty('--safe-top', `${respaldo}px`);
  }
})();
import './motion.css';
import App from './App';

createRoot(document.getElementById('root')!).render(<App />);

// Sin zoom por pellizco (iOS ignora user-scalable en algunos casos); el doble toque lo bloquea touch-action
document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => { if ((e as TouchEvent & { scale?: number }).scale !== undefined && (e as TouchEvent & { scale?: number }).scale !== 1) e.preventDefault(); }, { passive: false });
