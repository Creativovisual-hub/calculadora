import type { Nav } from '../App';
import { Consejo, PantallaBlanca, PictoBiometria, TarjetaConsejos } from '../ui/Comun';

/* 3.1 · ¡Hola, María! recupera tu clave · o «activa tu clave» (afiliado sin clave, flujo de la vitrina) */
export function Recuperar({ nav, activar }: { nav: Nav; activar?: boolean }) {
  return (
    <PantallaBlanca
      onBack={nav.back}
      acciones={<>
        <button className="btn-primario" onClick={() => nav.push(activar ? 'crearClave' : 'biometria')}>Comenzar</button>
        <button className="btn-texto" onClick={nav.back}>Volver</button>
      </>}
    >
      <PictoBiometria />
      <h1 className="t-h1">¡Hola, María!<br />{activar ? 'activa' : 'recupera'} tu clave.</h1>
      <p className="t-body">Estás a un paso de disfrutar todos tus beneficios. Primero, verifiquemos tu identidad para {activar ? 'crear' : 'recuperar'} tu clave.</p>
      <TarjetaConsejos titulo="Antes de comenzar">
        <Consejo glifo="g-cedula.svg">Ten a mano tu cédula de identidad</Consejo>
        <Consejo glifo="g-luz.svg">Busca un lugar con buena luz</Consejo>
        <Consejo glifo="g-rostro.svg">Retira lentes, gorro o mascarilla</Consejo>
        <Consejo glifo="g-wifi.svg">Usa una buena conexión a internet</Consejo>
      </TarjetaConsejos>
    </PantallaBlanca>
  );
}

/* V5a · No afiliado */
export function NoAfiliado({ nav, rut }: { nav: Nav; rut: string }) {
  return (
    <PantallaBlanca onBack={nav.back} acciones={<button className="btn-primario" onClick={nav.home}>Volver al home</button>}>
      <PictoBiometria />
      <h1 className="t-h1">Aún no eres parte<br />de Caja Los Andes</h1>
      <p className="t-body">No encontramos una afiliación con el RUT {rut || '11.111.111-1'}. Pero tranquilo: hay muchas formas de sumarte al sistema de bienestar.</p>
      <TarjetaConsejos titulo="Si trabajas">
        <Consejo glifo="g-trabajo.svg" size={22}>Tu empleador puede afiliar a su empresa y así accedes con tu familia.</Consejo>
        <button className="btn-texto btn-texto--sm">Afiliar empresa</button>
        <p className="consejos__t">Si eres pensionado</p>
        <Consejo glifo="g-pensionado.svg" size={22}>Puedes afiliarte directamente y disfrutar de beneficios todo el año.</Consejo>
        <button className="btn-texto btn-texto--sm">Afiliar pensionado</button>
      </TarjetaConsejos>
    </PantallaBlanca>
  );
}
