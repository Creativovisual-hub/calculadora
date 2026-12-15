import { useLayoutEffect, useRef, useState } from 'react';

export type Tab = 'inicio' | 'beneficios' | 'sucursales' | 'ayuda';
const ITEMS: { k: Tab; l: string; i: string; img?: string }[] = [
  { k: 'inicio', l: 'Inicio', i: 'fa-solid fa-house' },
  { k: 'beneficios', l: 'Beneficios', i: '', img: '/a/ben/tab-benef.svg' },
  { k: 'sucursales', l: 'Sucursales', i: 'fa-solid fa-location-dot' },
  { k: 'ayuda', l: 'Ayuda', i: 'fa-regular fa-circle-question' },
];

/* Barra inferior única de la app (fuera de las pantallas): queda fija mientras cambia el contenido
   y la píldora azul se desliza hasta la pestaña activa, como en una app nativa. */
export function NavBar({ active, visible, onTab }: { active: Tab; visible: boolean; onTab: (t: Tab) => void }) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const medir = () => { const b = refs.current[active]; if (b) setPill({ x: b.offsetLeft, w: b.offsetWidth }); };
    medir();
    // Las pestañas se reparten el ancho: si cambia (rotar, otra pantalla) la píldora se vuelve a medir
    const ro = new ResizeObserver(medir);
    const b = refs.current[active]; if (b?.parentElement) ro.observe(b.parentElement);
    return () => ro.disconnect();
  }, [active, visible]);
  return (
    <div className={'navbar-wrap' + (visible ? '' : ' is-oculta')} aria-hidden={!visible}>
      <nav className="navbar">
        {pill && <span className="navbar__pill" style={{ transform: `translateX(${pill.x}px)`, width: pill.w }} />}
        {ITEMS.map((it) => (
          <button
            key={it.k}
            ref={(el) => { refs.current[it.k] = el; }}
            className={'nav-item' + (it.k === active ? ' on' : '')}
            aria-current={it.k === active ? 'page' : undefined}
            tabIndex={visible ? 0 : -1}
            onClick={() => onTab(it.k)}
          >
            {it.img ? <img className="nav-item__img" src={it.img} alt="" /> : <i className={it.i} />}
            <span>{it.l}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
