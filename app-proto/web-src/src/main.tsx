import { createRoot } from 'react-dom/client';
import '@fortawesome/fontawesome-free/css/fontawesome.min.css';
import '@fortawesome/fontawesome-free/css/regular.min.css';
import '@fortawesome/fontawesome-free/css/solid.min.css';
import './styles.css';

/* Alto real de la pantalla: en la app instalada iOS puede informar una pantalla más corta que la física
   (queda una franja blanca abajo). Se usa el alto físico y todo lo fijo se mide desde .app. */
(function altoApp() {
  const instalada = matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  // Solo iOS informa un alto menor al real. En Android sumar ese margen deja la barra inferior bajo los botones del sistema.
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const ajustar = () => {
    const fisico = matchMedia('(orientation: portrait)').matches ? Math.max(screen.height, screen.width) : Math.min(screen.height, screen.width);
    const alto = instalada && ios ? Math.max(innerHeight, Math.min(fisico, innerHeight + 80)) : innerHeight;
    document.documentElement.style.setProperty('--alto-app', `${alto}px`);
    document.documentElement.classList.toggle('es-android', /Android/i.test(navigator.userAgent));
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

// Se quitó la prueba de notificaciones: da de baja el service worker que haya quedado instalado
navigator.serviceWorker?.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
