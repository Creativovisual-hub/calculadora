/* Confeti con los colores de marca (azul, navy, celeste). Sale desde un punto y cae girando. */
const COLORES = ['#094AFF', '#131252', '#06C2FA', '#58C0F7'];

export function confeti(x: number, y: number, cantidad = 90) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const raiz = document.querySelector('.app') ?? document.body;
  const caja = (raiz as HTMLElement).getBoundingClientRect();
  const capa = document.createElement('div');
  capa.className = 'confeti';
  raiz.appendChild(capa);
  const ox = x - caja.left, oy = y - caja.top;
  for (let i = 0; i < cantidad; i++) {
    const p = document.createElement('i');
    const w = 6 + Math.random() * 6, h = Math.random() < 0.5 ? w * 0.45 : w;
    p.style.cssText = `left:${ox}px;top:${oy}px;width:${w}px;height:${h}px;background:${COLORES[i % COLORES.length]};border-radius:${Math.random() < 0.3 ? '50%' : '2px'}`;
    capa.appendChild(p);
    const ang = (-90 + (Math.random() - 0.5) * 150) * Math.PI / 180;
    const vel = 160 + Math.random() * 260;
    const dx = Math.cos(ang) * vel, dy = Math.sin(ang) * vel;
    const caida = 380 + Math.random() * 320;
    const giro = (Math.random() - 0.5) * 1080;
    const dur = 1400 + Math.random() * 900;
    p.animate([
      { transform: 'translate(-50%,-50%) translate(0,0) rotate(0deg)', opacity: 1 },
      { transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) rotate(${giro * 0.4}deg)`, opacity: 1, offset: 0.35 },
      { transform: `translate(-50%,-50%) translate(${dx * 1.3}px,${dy + caida}px) rotate(${giro}deg)`, opacity: 0 },
    ], { duration: dur, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
  }
  setTimeout(() => capa.remove(), 2600);
}
