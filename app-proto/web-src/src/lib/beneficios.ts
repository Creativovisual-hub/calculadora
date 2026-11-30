export type Cat = 'destacados' | 'salud' | 'vidasana' | 'crecer' | 'gastos' | 'apoyo' | 'panoramas' | 'viaje' | '50';

export const CATS: { k: Cat; t: string; l: string[] }[] = [
  { k: 'destacados', t: 'Destacados', l: ['Destacados'] },
  { k: 'salud', t: 'Salud', l: ['Salud'] },
  { k: 'vidasana', t: 'Vida sana', l: ['Vida sana'] },
  { k: 'crecer', t: 'Crecer y estudiar', l: ['Crecer y', 'estudiar'] },
  { k: 'gastos', t: 'Gastos diarios', l: ['Gastos', 'diarios'] },
  { k: 'apoyo', t: 'Apoyo y protección', l: ['Apoyo y', 'protección'] },
  { k: 'panoramas', t: 'Panoramas y cultura', l: ['Panoramas', 'y cultura'] },
  { k: 'viaje', t: 'Viaje y turismo', l: ['Viaje y', 'turismo'] },
  { k: '50', t: 'Somos 50+', l: ['Somos 50+'] },
];

export const SUBCATS: Partial<Record<Cat, string[]>> = {
  salud: ['Farmacias', 'Beneficios médicos', 'Salud dental', 'Salud visual y auditiva', 'Salud mental', 'Telemedicina'],
};
export const REGIONES = ['Arica y Parinacota', 'Tarapacá', 'Antofagasta', 'Atacama', 'Coquimbo', 'Valparaíso', 'Metropolitana', "O'Higgins", 'Maule', 'Ñuble', 'Biobío', 'La Araucanía', 'Los Ríos', 'Los Lagos', 'Aysén', 'Magallanes'];

export type Beneficio = {
  id: string; marca: string; nombre: string; titulo: string; desc: string;
  img?: string; logo?: string; mono?: { t: string; bg: string; fg: string };
  cat: Cat; sub?: string; regiones?: string[]; sello?: string;
  tipo: 'presencial' | 'online'; donde: string; vigencia: string; incluye: string;
};

const TODAS = REGIONES;
export const BENEFICIOS: Beneficio[] = [
  { id: 'salcobrand', marca: 'Salcobrand', nombre: 'Farmacias Salcobrand', titulo: '20% dcto.', desc: 'En medicamentos y artículos de cuidado personal.', img: 'det-salcobrand.jpg', logo: 'logo-salcobrand2.png', cat: 'salud', sub: 'Farmacias', regiones: TODAS, tipo: 'presencial', donde: 'Presencial y online', vigencia: '28-12-2026',
    incluye: 'Beneficio general para afiliados (trabajadores y pensionados): sin restricción de edad ni de eventos. Hasta 20% de descuento en medicamentos y artículos de cuidado personal.' },
  { id: 'cruzverde', marca: 'Cruz Verde', nombre: 'Farmacias Cruz Verde', titulo: '45% dcto.', desc: 'En medicamentos genéricos.', img: 'img-cruzverde.jpg', logo: 'logo-cruzverde.png', cat: 'salud', sub: 'Farmacias', regiones: TODAS, sello: 'Destacado', tipo: 'presencial', donde: 'Presencial', vigencia: '31-12-2026',
    incluye: '45% de descuento en medicamentos genéricos presentando tu RUT en caja.' },
  { id: 'drsimi', marca: 'Dr.Simi', nombre: 'Farmacias Similares', titulo: 'Despacho gratis', desc: 'En compras iguales o sobre $25.000 de martes a domingo.', img: 'img-drsimi.jpg', logo: 'logo-drsimi.png', cat: 'salud', sub: 'Farmacias', regiones: ['Metropolitana', 'Valparaíso'], sello: 'Más usado', tipo: 'online', donde: 'Online', vigencia: '30-06-2026',
    incluye: 'Despacho gratis en compras iguales o sobre $25.000, de martes a domingo, en la tienda online.' },
  { id: 'ahumada', marca: 'Ahumada', nombre: 'Farmacias Ahumada', titulo: '15% dcto.', desc: 'En productos de cuidado personal.', img: 'img-ahumada.jpg', logo: 'logo-ahumada.png', cat: 'salud', sub: 'Farmacias', regiones: ['Metropolitana', 'Biobío'], tipo: 'presencial', donde: 'Presencial', vigencia: '31-12-2026',
    incluye: '15% de descuento en productos de cuidado personal.' },
  { id: 'knop', marca: 'Knop', nombre: 'Farmacias Knop', titulo: '10% dcto.', desc: 'En productos naturales y fitoterapia.', img: 'img-knop.jpg', logo: 'logo-knop.png', cat: 'salud', sub: 'Farmacias', regiones: ['Metropolitana'], tipo: 'presencial', donde: 'Presencial', vigencia: '31-12-2026',
    incluye: '10% de descuento en productos naturales y fitoterapia.' },
  { id: 'liga', marca: 'Liga', nombre: 'Farmacias Liga', titulo: '12% dcto.', desc: 'En medicamentos con receta.', mono: { t: 'LI', bg: '#e1edf9', fg: '#0072ce' }, cat: 'salud', sub: 'Farmacias', regiones: ['Metropolitana', 'Los Lagos'], tipo: 'presencial', donde: 'Presencial', vigencia: '31-12-2026',
    incluye: '12% de descuento en medicamentos con receta.' },
  { id: 'galenicas', marca: 'Galénicas', nombre: 'Farmacias Galénicas', titulo: '10% dcto.', desc: 'En preparados magistrales.', mono: { t: 'GA', bg: '#f1e4f3', fg: '#6d2077' }, cat: 'salud', sub: 'Farmacias', regiones: ['Metropolitana', 'Valparaíso'], tipo: 'presencial', donde: 'Presencial', vigencia: '31-12-2026',
    incluye: '10% de descuento en preparados magistrales.' },
  { id: 'mediclic', marca: 'Mediclic', nombre: 'Mediclic', titulo: 'Copago $0', desc: 'Atención en medicina general por telemedicina.', img: 'img-mediclic.jpg', logo: 'logo-mediclic.png', cat: 'salud', sub: 'Telemedicina', regiones: TODAS, sello: 'Más usado', tipo: 'online', donde: 'Online', vigencia: '31-12-2026',
    incluye: 'Atención en medicina general por telemedicina con copago $0, las 24 horas.' },
  { id: 'redsalud', marca: 'RedSalud', nombre: 'RedSalud', titulo: 'Copago $0', desc: 'En Medicina General y 20 especialidades en telemedicina.', img: 'img-redsalud.jpg', logo: 'logo-redsalud.png', cat: 'salud', sub: 'Telemedicina', regiones: TODAS, tipo: 'online', donde: 'Online', vigencia: '31-12-2026',
    incluye: 'Copago $0 en Medicina General y 20 especialidades por telemedicina.' },
  { id: 'mutual', marca: 'Mutual de Seguridad', nombre: 'Mutual de Seguridad', titulo: 'Hasta 15% dcto.', desc: 'En el valor de copago.', img: 'img-mutual.jpg', logo: 'logo-mutual.png', cat: 'salud', sub: 'Beneficios médicos', regiones: TODAS, tipo: 'presencial', donde: 'Presencial', vigencia: '31-12-2026',
    incluye: 'Hasta 15% de descuento en el valor de copago de consultas y exámenes.' },
  { id: 'examedi', marca: 'Examedi', nombre: 'Examedi', titulo: 'Hasta 50% dcto.', desc: 'Exámenes de laboratorio, cardiología y vacunas a domicilio.', img: 'img-examedi.jpg', logo: 'logo-examedi.png', cat: 'salud', sub: 'Beneficios médicos', regiones: ['Metropolitana', 'Valparaíso'], sello: 'Destacado', tipo: 'online', donde: 'A domicilio', vigencia: '31-12-2026',
    incluye: 'Hasta 50% de descuento en exámenes de laboratorio, cardiología y vacunas a domicilio.' },
  { id: 'jetsmart', marca: 'JetSMART', nombre: 'JetSMART', titulo: 'Hasta 25% dcto.', desc: 'En vuelos nacionales y hasta 15% dcto en vuelos internacionales.', img: 'img-jetsmart.jpg', logo: 'logo-jetsmart.png', cat: 'viaje', tipo: 'online', donde: 'Online', vigencia: '31-12-2026',
    incluye: 'Hasta 25% de descuento en vuelos nacionales y hasta 15% en vuelos internacionales.' },
  { id: 'transvip', marca: 'TransVip', nombre: 'TransVip', titulo: '15% dcto.', desc: 'En reservas en app o web.', img: 'img-transvip.jpg', logo: 'logo-transvip.png', cat: 'viaje', tipo: 'online', donde: 'Online', vigencia: '31-12-2026',
    incluye: '15% de descuento en traslados reservados en la app o web de TransVip.' },
  { id: 'cinemark', marca: 'Cinemark', nombre: 'Cinemark', titulo: 'Desde $4.400', desc: 'En ticket para película 2D de jueves a domingo.', img: 'img-cinemark.jpg', logo: 'logo-cinemark.png', cat: 'panoramas', tipo: 'presencial', donde: 'Presencial', vigencia: '31-12-2026',
    incluye: 'Entradas desde $4.400 para películas 2D, de jueves a domingo.' },
  { id: 'smartfit', marca: 'Smart Fit', nombre: 'Smart Fit', titulo: 'Valor especial', desc: 'En Plan Black, acceso full a todas las sedes de Chile y Latinoamérica.', img: 'img-smartfit.jpg', logo: 'logo-smartfit.png', cat: 'vidasana', tipo: 'presencial', donde: 'Presencial', vigencia: '31-12-2026',
    incluye: 'Valor especial en Plan Black con acceso a todas las sedes de Chile y Latinoamérica.' },
  { id: 'samsung', marca: 'Samsung', nombre: 'Samsung · Tecnología', titulo: 'Hasta 50% dcto.', desc: 'En productos seleccionados de la tienda online.', img: 'det-samsung.jpg', logo: 'logo-samsung.png', cat: 'gastos', tipo: 'online', donde: 'Online', vigencia: '31-07-2026',
    incluye: 'Hasta 50% de descuento en productos seleccionados de la tienda online Samsung: celulares, tablets, televisores, electrodomésticos y accesorios.' },
];

export const MARCAS = [
  { id: 'salcobrand', logo: 'logo-salcobrand.png', t: 'Hasta 45%', m: 'Salcobrand' },
  { id: 'jetsmart', logo: 'logo-jetsmart.png', t: 'Hasta 25%', m: 'JetSMART' },
  { id: 'cinemark', logo: 'logo-cinemark.png', t: 'Desde $4.400', m: 'Cinemark' },
  { id: 'transvip', logo: 'logo-transvip.png', t: '15%', m: 'TransVip' },
  { id: 'smartfit', logo: 'logo-smartfit.png', t: 'Valor especial', m: 'Smart Fit' },
  { id: 'samsung', logo: 'logo-samsung.png', t: 'Hasta 50%', m: 'Samsung' },
];
export const DESTACADOS = ['jetsmart', 'transvip', 'cruzverde', 'examedi', 'samsung'];
export const MAS_USADOS = ['cinemark', 'smartfit', 'drsimi', 'mediclic'];

export const ben = (id: string) => BENEFICIOS.find((b) => b.id === id)!;
export const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
export const catDe = (k: Cat) => CATS.find((c) => c.k === k)!;
