import type { Nav } from '../App';

const ITEMS = [
  { k: 'inicio', l: 'Inicio', i: 'fa-solid fa-house' },
  { k: 'beneficios', l: 'Beneficios', i: 'fa-solid fa-gift' },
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
            <i className={it.i} />
            <span>{it.l}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
