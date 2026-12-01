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

/* Alto real de la pantalla: en la app instalada iOS puede informar una pantalla más corta que la física
   (queda una franja blanca abajo). Se usa el alto físico y todo lo fijo se mide desde .app. */
(function altoApp() {
  const instalada = matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  const ajustar = () => {
    const fisico = matchMedia('(orientation: portrait)').matches ? Math.max(screen.height, screen.width) : Math.min(screen.height, screen.width);
    const alto = instalada ? Math.max(innerHeight, Math.min(fisico, innerHeight + 80)) : innerHeight;
    document.documentElement.style.setProperty('--alto-app', `${alto}px`);
  };
  ajustar();
  addEventListener('resize', ajustar);
  addEventListener('orientationchange', () => setTimeout(ajustar, 300));
})();
import './motion.css';
import App from './App';

createRoot(document.getElementById('root')!).render(<App />);

// Sin zoom por pellizco (iOS ignora user-scalable en algunos casos); el doble toque lo bloquea touch-action
document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => { if ((e as TouchEvent & { scale?: number }).scale !== undefined && (e as TouchEvent & { scale?: number }).scale !== 1) e.preventDefault(); }, { passive: false });
