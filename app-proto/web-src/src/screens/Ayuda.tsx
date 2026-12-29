const A = '/a/ayuda/';

/* Centro de ayuda (Figma · Page 19 · «Centro de ayuda · iOS · Rediseño»): dos canales, el sitio de ayuda y el call center */
export function CentroAyuda({ onVolver }: { onVolver: () => void }) {
  return (
    <div className="screen ay">
      <header className="suc__hdr nt-hdr">
        <button className="suc__back" aria-label="Volver al inicio" onClick={onVolver}><i className="fa-solid fa-arrow-left" /></button>
        <h1>Centro de ayuda</h1>
        <span className="suc__back" />
      </header>
      <main className="ay__cont">
        <h2 className="ay__t">¿Cómo te podemos ayudar hoy?</h2>
        <p className="ay__d">Resuelve tus dudas al instante o habla con nuestro equipo.</p>
        <a className="ay-canal ay-canal--link" href="https://www.cajalosandes.cl/centro-de-ayuda" target="_blank" rel="noopener noreferrer"
          aria-label="Centro de ayuda: encuentra respuestas al instante. Abre el sitio web">
          <span className="ay-canal__ico"><img src={`${A}pregunta.svg`} alt="" /></span>
          <span className="ay-canal__tx"><b>Centro de ayuda</b><span>Encuentra respuestas al instante</span></span>
          <img className="ay-canal__ext" src={`${A}externo.svg`} alt="" />
        </a>
        <section className="ay-canal ay-canal--call" aria-labelledby="ay-call">
          <div className="ay-canal__fila">
            <span className="ay-canal__ico"><img src={`${A}headset.svg`} alt="" style={{ width: 21 }} /></span>
            <span className="ay-canal__tx"><b id="ay-call">Call center</b><span className="ay-canal__hora"><img src={`${A}reloj.svg`} alt="" />Lun a Vie: 08:30 a 18:00 hrs</span></span>
          </div>
          <a className="ay-llamar" href="tel:6005100000" aria-label="Llamar al 600 510 0000"><img src={`${A}telefono.svg`} alt="" />600 510 0000</a>
        </section>
      </main>
    </div>
  );
}
