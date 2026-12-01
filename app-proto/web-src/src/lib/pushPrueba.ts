// Prueba aislada de notificación push: pide permiso, se suscribe con una clave VAPID efímera
// (creada en el teléfono) y le pide al servidor que envíe el aviso en 15 s.
import type { Beneficio } from './beneficios';

const b64u = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const LLAVE = 'push-prueba-vapid';

export const pushDisponible = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
export const esIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
export const instalada = () => matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

async function claves(): Promise<{ jwk: JsonWebKey; pub: ArrayBuffer }> {
  try {
    const g = JSON.parse(localStorage.getItem(LLAVE) || 'null');
    if (g?.jwk?.d) {
      const pub = Uint8Array.from(atob(g.pub.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)).buffer;
      return { jwk: g.jwk, pub };
    }
  } catch { /* sin almacenamiento */ }
  const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign']);
  const jwk = await crypto.subtle.exportKey('jwk', k.privateKey);
  const pub = await crypto.subtle.exportKey('raw', k.publicKey);
  try { localStorage.setItem(LLAVE, JSON.stringify({ jwk, pub: b64u(pub) })); } catch { /* sin almacenamiento */ }
  return { jwk, pub };
}

const mismaClave = (a: ArrayBuffer | null, b: ArrayBuffer) => !!a && b64u(a) === b64u(b);

export async function programarPush(b: Beneficio, segundos = 15): Promise<'servidor' | 'local'> {
  const permiso = await Notification.requestPermission();
  if (permiso !== 'granted') throw new Error('permiso');
  const reg = await navigator.serviceWorker.register('/sw.js');
  await navigator.serviceWorker.ready;
  const aviso = { id: b.id, titulo: `${b.marca}: ${b.titulo}`, cuerpo: `${b.desc} Toca para ver tu beneficio.`, imagen: b.img ? `/a/ben/${b.img}` : undefined };
  try {
    const { jwk, pub } = await claves();
    let sub = await reg.pushManager.getSubscription();
    if (sub && !mismaClave(sub.options.applicationServerKey, pub)) { await sub.unsubscribe(); sub = null; }
    sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pub });
    const r = await fetch('/api/push', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sub: sub.toJSON(), jwk, aviso, segundos }), keepalive: true });
    if (!r.ok) throw new Error(String(r.status));
    return 'servidor';
  } catch (e) {
    // Respaldo: aviso local (solo llega si la app sigue abierta)
    console.warn('push servidor', e);
    setTimeout(() => reg.showNotification(aviso.titulo, { body: aviso.cuerpo, icon: '/icon-192.png', tag: b.id, data: { url: `/?abrir=${b.id}` } }), segundos * 1000);
    return 'local';
  }
}
