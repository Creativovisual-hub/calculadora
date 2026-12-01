/* Sonidos de la app con Web Audio. iOS solo permite audio tras un toque: `desbloquearAudio` se llama
   en el toque (p. ej. «Ingresar») y deja el sonido decodificado para reproducirlo después.
   Web Audio respeta el modo silencio del iPhone. */
type Ctx = AudioContext;
let ctx: Ctx | null = null;
const buffers: Record<string, AudioBuffer | Promise<AudioBuffer | null>> = {};

export function desbloquearAudio(urls: string[] = []) {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = ctx ?? new AC();
    void ctx.resume();
    const b = ctx.createBuffer(1, 1, 22050); const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
    for (const u of urls) {
      if (buffers[u]) continue;
      buffers[u] = fetch(u).then((r) => r.arrayBuffer()).then((ab) => ctx!.decodeAudioData(ab)).then((buf) => (buffers[u] = buf)).catch(() => null);
    }
  } catch { /* sin audio */ }
}

export async function reproducir(url: string, volumen = 1) {
  if (!ctx) return;
  const buf = await buffers[url];
  if (!ctx || !buf) return;
  const src = ctx.createBufferSource(); const g = ctx.createGain();
  g.gain.value = volumen; src.buffer = buf; src.connect(g).connect(ctx.destination); src.start();
  navigator.vibrate?.(30);
}

export const SONIDO_BIENVENIDA = '/a/audio/bienvenida-cierre.mp3';
