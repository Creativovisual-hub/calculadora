// Prueba aislada de notificación push (Web Push, RFC 8291 + VAPID RFC 8292) sin dependencias.
// El cliente genera un par de claves VAPID efímero por prueba y lo envía junto a su suscripción,
// así no hay claves secretas guardadas en el repo ni en Vercel.
const crypto = require('crypto');

const HOSTS = [/\.push\.apple\.com$/, /^fcm\.googleapis\.com$/, /\.mozilla\.com$/, /\.notify\.windows\.com$/];
const b64u = (b) => Buffer.from(b).toString('base64url');
const desde64 = (s) => Buffer.from(s, 'base64url');
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

function cifrar(sub, texto) {
  const uaPub = desde64(sub.keys.p256dh);
  const auth = desde64(sub.keys.auth);
  const ecdh = crypto.createECDH('prime256v1');
  const asPub = ecdh.generateKeys();
  const secreto = ecdh.computeSecret(uaPub);
  const ikm = Buffer.from(crypto.hkdfSync('sha256', secreto, auth, Buffer.concat([Buffer.from('WebPush: info\0'), uaPub, asPub]), 32));
  const sal = crypto.randomBytes(16);
  const cek = Buffer.from(crypto.hkdfSync('sha256', ikm, sal, Buffer.from('Content-Encoding: aes128gcm\0'), 16));
  const nonce = Buffer.from(crypto.hkdfSync('sha256', ikm, sal, Buffer.from('Content-Encoding: nonce\0'), 12));
  const c = crypto.createCipheriv('aes-128-gcm', cek, nonce);
  const cuerpo = Buffer.concat([c.update(Buffer.concat([Buffer.from(texto), Buffer.from([2])])), c.final(), c.getAuthTag()]);
  const rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([sal, rs, Buffer.from([asPub.length]), asPub, cuerpo]);
}

function vapid(endpoint, jwk) {
  const aud = new URL(endpoint).origin;
  const cab = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const datos = b64u(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 3600, sub: 'https://caja-los-andes-proto.vercel.app' }));
  const llave = crypto.createPrivateKey({ key: jwk, format: 'jwk' });
  const firma = crypto.sign('sha256', Buffer.from(`${cab}.${datos}`), { key: llave, dsaEncoding: 'ieee-p1363' });
  const pub = Buffer.concat([Buffer.from([4]), desde64(jwk.x), desde64(jwk.y)]);
  return `vapid t=${cab}.${datos}.${b64u(firma)}, k=${b64u(pub)}`;
}

async function enviar(sub, jwk, aviso) {
  const r = await fetch(sub.endpoint, {
    method: 'POST',
    headers: { Authorization: vapid(sub.endpoint, jwk), TTL: '600', Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream' },
    body: cifrar(sub, JSON.stringify(aviso)),
  });
  return { status: r.status, texto: r.ok ? '' : (await r.text()).slice(0, 300) };
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST' });
  const { sub, jwk, aviso, segundos } = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  let host = '';
  try { host = new URL(sub.endpoint).hostname; } catch { /* inválido */ }
  if (!sub?.keys?.p256dh || !sub?.keys?.auth || !jwk?.d || !HOSTS.some((h) => h.test(host))) return res.status(400).json({ error: 'suscripción inválida' });
  const s = Math.min(Math.max(Number(segundos) || 15, 0), 20);
  const tarea = espera(s * 1000).then(() => enviar(sub, jwk, aviso)).catch((e) => ({ status: 0, texto: String(e) }));
  // Si Vercel permite seguir trabajando tras responder, contestamos al tiro (la app puede quedar en segundo plano)
  const ctx = globalThis[Symbol.for('@vercel/request-context')]?.get?.();
  if (ctx?.waitUntil) { ctx.waitUntil(tarea.then((r) => console.log('push', r))); return res.status(202).json({ ok: true, segundos: s }); }
  const r = await tarea;
  res.status(r.status >= 200 && r.status < 300 ? 200 : 502).json(r);
};

module.exports.cifrar = cifrar;
module.exports.vapid = vapid;
