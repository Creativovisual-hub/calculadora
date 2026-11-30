import type { Nav } from '../App';

const ITEMS: { k: string; l: string; i: string; img?: string }[] = [
  { k: 'inicio', l: 'Inicio', i: 'fa-solid fa-house' },
  { k: 'beneficios', l: 'Beneficios', i: '', img: '/a/ben/tab-benef.svg' },
  { k: 'sucursales', l: 'Sucursales', i: 'fa-solid fa-location-dot' },
  { k: 'ayuda', l: 'Ayuda', i: 'fa-regular fa-circle-question' },
];

export function NavBar({ active, nav }: { active: string; nav: Nav }) {
  return (
    <div className="navbar-wrap">
      <nav className="navbar">
        {ITEMS.map((it) => (
          <button
            key={it.k}
            className={'nav-item' + (it.k === active ? ' on' : '')}
            aria-current={it.k === active ? 'page' : undefined}
            onClick={() => {
              if (it.k === active) return;
              if (it.k === 'inicio') nav.home();
              if (it.k === 'sucursales') nav.push('sucursales');
              if (it.k === 'beneficios') nav.push('beneficios');
            }}
          >
            {it.img ? <img className="nav-item__img" src={it.img} alt="" /> : <i className={it.i} />}
            <span>{it.l}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
