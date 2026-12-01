import { useEffect, useState } from 'react';
import type { Nav } from '../App';

const B = '/a/bio/';

/* Pasos del proveedor de biometría (liveness → cédula → chip NFC). Avanzan solos. */
type Paso =
  | { k: 'icono'; icono: string; titulo: string; sub?: string; boton?: string; size?: number }
  | { k: 'guia'; boton: 'off' | 'on' }
  | { k: 'cuenta'; n: number }
  | { k: 'analizando'; texto: string; nota?: string }
  | { k: 'ok'; texto: string; circulo?: boolean }
  | { k: 'cedula'; lado: 'frente' | 'reverso'; confirmar?: boolean }
  | { k: 'nfc'; escaneando?: boolean };

const PASOS: [Paso, number][] = [
  [{ k: 'icono', icono: 'fa-camera', titulo: 'ENCIENDE TU CÁMARA', sub: 'Necesitamos acceder a tu cámara para continuar.', boton: 'Continuar', size: 60 }, 1800],
  [{ k: 'guia', boton: 'off' }, 1500],
  [{ k: 'guia', boton: 'on' }, 1300],
  [{ k: 'cuenta', n: 3 }, 900],
  [{ k: 'cuenta', n: 2 }, 900],
  [{ k: 'cuenta', n: 1 }, 900],
  [{ k: 'analizando', texto: 'Analizando imagen' }, 1900],
  [{ k: 'ok', texto: 'Listo', circulo: true }, 1200],
  [{ k: 'icono', icono: 'fa-address-card', titulo: 'Prepara tu cédula de identidad', boton: 'Continuar' }, 1600],
  [{ k: 'cedula', lado: 'frente' }, 2000],
  [{ k: 'cedula', lado: 'frente', confirmar: true }, 1500],
  [{ k: 'analizando', texto: 'Analizando imagen' }, 1800],
  [{ k: 'ok', texto: 'Frente del documento escaneado' }, 1300],
  [{ k: 'icono', icono: 'fa-credit-card', titulo: 'Escanea el reverso de tu cédula de identidad', boton: 'Continuar' }, 1600],
  [{ k: 'cedula', lado: 'reverso' }, 2000],
  [{ k: 'cedula', lado: 'reverso', confirmar: true }, 1500],
  [{ k: 'analizando', texto: 'Analizando imagen' }, 1800],
  [{ k: 'ok', texto: 'Verificación Biométrica exitosa' }, 1300],
  [{ k: 'nfc' }, 2200],
  [{ k: 'nfc', escaneando: true }, 2300],
  [{ k: 'analizando', texto: 'Subiendo información NFC', nota: 'Toca la pantalla para enfocar...' }, 2000],
  [{ k: 'ok', texto: 'Escaneo de documento completado' }, 1400],
];

/* soloRostro: para confirmar cambios (Mi Perfil) basta la prueba de vida del rostro, sin cédula ni chip */
const FIN_ROSTRO = PASOS.findIndex(([p]) => p.k === 'ok');

export function Biometria({ nav, soloRostro, onFin }: { nav: Nav; soloRostro?: boolean; onFin?: () => void }) {
  const [i, setI] = useState(0);
  const ultimo = soloRostro ? FIN_ROSTRO : PASOS.length - 1;
  useEffect(() => {
    const t = setTimeout(() => (i < ultimo ? setI(i + 1) : onFin ? onFin() : nav.replace('identidadOk')), PASOS[i][1]);
    return () => clearTimeout(t);
  }, [i]);
  const [p0, ms] = PASOS[i];
  const p: Paso = soloRostro && p0.k === 'ok' ? { ...p0, texto: '¡Eres tú!' } : p0;
  return (
    <div className="screen bio">
      <div className="bio__stage" key={i}>
        <button className="bio__x" aria-label="Cancelar" onClick={nav.back}><i className="fa-solid fa-xmark" /></button>
        <Escena p={p} ms={ms} />
        <img className="bio__logo" src={`${B}logo.svg`} alt="Caja Los Andes" />
      </div>
    </div>
  );
}

function Escena({ p, ms }: { p: Paso; ms: number }) {
  switch (p.k) {
    case 'icono':
      return (
        <>
          <div className="bio__centro" style={{ top: p.sub ? 236 : 252 }}>
            <i className={`fa-solid ${p.icono} bio__icono`} style={{ fontSize: p.size ?? 60 }} />
            <p className={p.sub ? 'bio__titulo-m' : 'bio__titulo'}>{p.titulo}</p>
            {p.sub && <p className="bio__titulo-m">{p.sub}</p>}
          </div>
          {p.boton && <span className="bio__btn">{p.boton}</span>}
        </>
      );
    case 'guia':
      return (
        <>
          <p className="bio__h">Ubica tu rostro y presiona continuar</p>
          <img className="bio__guia" src={`${B}${p.boton === 'on' ? 'rostro-centro.png' : 'rostro-guia.png'}`} alt="" />
          <span className={'bio__btn' + (p.boton === 'off' ? ' is-off' : '')}>Continuar</span>
        </>
      );
    case 'cuenta':
      return (
        <>
          <img className="bio__ovalo-foto" src={`${B}rostro-ovalo.png`} alt="" />
          <div className="bio__ovalo-borde" />
          <div className="bio__banda">Permanece quieto {p.n}</div>
          <img className="bio__facetec" src={`${B}facetec.png`} alt="FaceTec" />
        </>
      );
    case 'analizando':
      return (
        <>
          <div className="bio__centro" style={{ top: 283 }}>
            <span className="bio__punto"><i /></span>
            <p className="bio__titulo">{p.texto}</p>
          </div>
          <div className="bio__barra"><i style={{ animationDuration: `${ms}ms` }} /></div>
          {p.nota && <p className="bio__nota">{p.nota}</p>}
        </>
      );
    case 'ok':
      return (
        <div className="bio__centro" style={{ top: 290 }}>
          <i className={`fa-solid ${p.circulo ? 'fa-circle-check' : 'fa-check'} bio__icono bio__ok`} style={{ fontSize: p.circulo ? 80 : 40 }} />
          <p className="bio__titulo">{p.texto}</p>
        </div>
      );
    case 'cedula':
      return (
        <>
          <span className="bio__chip">{p.confirmar ? 'Confirma si tu foto es legible' : `Escanea el ${p.lado === 'frente' ? 'frente' : 'reverso'} de tu carnet`}</span>
          <div className={'bio__marco' + (p.lado === 'reverso' ? ' is-azul' : '')}>
            <img src={`${B}marco-cedula.png`} alt="" />
          </div>
          {p.lado === 'frente'
            ? <img className="bio__cedula" src={`${B}cedula.png`} alt="Cédula, frente" />
            : <div className="bio__cedula is-reverso"><img src={`${B}cedula-reverso.png`} alt="Cédula, reverso" /></div>}
          {!p.confirmar && <div className="bio__scan" />}
          {p.confirmar ? (
            <div className="bio__dos">
              <span className="bio__btn-o">Reintentar</span>
              <span className="bio__btn bio__btn--flex">Confirmar</span>
            </div>
          ) : (
            <>
              <p className="bio__enfoca">Toca la pantalla para enfocar</p>
              <span className="bio__btn">Tomar foto</span>
            </>
          )}
        </>
      );
    case 'nfc':
      return p.escaneando ? (
        <div className="bio__nfc" style={{ top: 255 }}>
          <img className="is-pulso" src={`${B}nfc-escaneando.svg`} alt="" />
          <p className="bio__titulo">Escaneando...</p>
          <p className="bio__nfc-txt">Mantente quieto, no te muevas hasta que termine el proceso.</p>
        </div>
      ) : (
        <>
          <div className="bio__nfc" style={{ top: 188 }}>
            <img className="is-acerca" src={`${B}nfc.svg`} alt="" />
            <p className="bio__nfc-txt">Pega tu cédula a la parte trasera de tu celular para escanear el chip.</p>
          </div>
          <span className="bio__btn-o bio__btn-o--abajo">Cancelar</span>
        </>
      );
  }
}
