import React, { useRef, useState } from 'react';
import { Linking } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Field, Hot, ImgKey, Loading, Rect, Screen, useK, useTimeout } from './kit';
import type { Nav } from '../App';

/* ---------- RUT ---------- */
function formatRut(raw: string) {
  const c = raw.replace(/[^0-9kK]/g, '').toUpperCase().slice(0, 9);
  if (c.length < 2) return c;
  const body = c.slice(0, -1).replace(/K/g, '');
  return body.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + '-' + c.slice(-1);
}
function rutValido(rut: string) {
  const c = rut.replace(/[^0-9kK]/g, '').toUpperCase();
  if (c.length < 8) return false;
  const body = c.slice(0, -1), dv = c.slice(-1);
  let sum = 0, m = 2;
  for (let i = body.length - 1; i >= 0; i--) { sum += +body[i] * m; m = m === 7 ? 2 : m + 1; }
  const r = 11 - (sum % 11);
  return (r === 11 ? '0' : r === 10 ? 'K' : String(r)) === dv;
}
const tap = () => Haptics.selectionAsync().catch(() => {});

/* ---------- Home público (H) ---------- */
export function Home({ nav }: { nav: Nav }) {
  return (
    <Screen img="H">
      <Hot r={[196, 69, 105, 32]} label="Ingresar" onPress={() => { tap(); nav.push('rut'); }} />
      <Hot r={[185, 1138, 84, 44]} label="Sucursales" onPress={() => { tap(); nav.push('perm'); }} />
    </Screen>
  );
}

/* ---------- 1.1 / 1.2 / 1.5 / 1.6 · Ingresa tu RUT ---------- */
const RUT: Record<string, { caja: Rect; btn?: Rect; suc: Rect }> = {
  L11: { caja: [24, 554, 327, 50], btn: [24, 628, 327, 48], suc: [24, 738, 160, 36] },
  L12: { caja: [24, 536, 327, 52], btn: [24, 612, 327, 48], suc: [24, 722, 160, 36] },
  L15: { caja: [24, 508, 327, 52], btn: [24, 612, 327, 48], suc: [24, 722, 160, 36] },
  L16: { caja: [24, 491, 327, 50], suc: [24, 719, 160, 36] },
};
export function Rut({ nav }: { nav: Nav }) {
  const [rut, setRut] = useState('');
  const [foco, setFoco] = useState(false);
  const [cargando, setCargando] = useState(false);
  const sv = useRef<any>(null);
  const k = useK();
  const ok = rutValido(rut);
  const error = !foco && rut.length > 0 && !ok;
  const img = cargando ? 'L16' : error ? 'L15' : ok ? 'L12' : 'L11';
  const L = RUT[img];
  const ingresar = () => {
    if (!ok) return;
    setCargando(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setTimeout(() => {
      setCargando(false);
      nav.push(rut.replace(/[^0-9]/g, '').startsWith('22222222') ? 'noAfiliado' : 'clave', { base: 'L21' });
    }, 1600);
  };
  return (
    <Screen img={img} scrollRef={sv}>
      <Field r={L.caja} right={8} value={rut} editable={!cargando}
        onChangeText={(v) => setRut(formatRut(v))}
        onFocus={() => { setFoco(true); setTimeout(() => sv.current?.scrollTo({ y: 260 * k, animated: true }), 250); }}
        onBlur={() => setFoco(false)}
        placeholder="Ej: 12.345.678-9" autoCapitalize="characters" autoCorrect={false} maxLength={12}
        keyboardType="default" returnKeyType="go" onSubmitEditing={ingresar} accessibilityLabel="RUT" />
      {L.btn ? <Hot r={L.btn} label="Ingresar" onPress={ingresar} /> : null}
      <Hot r={L.suc} label="Sucursales" onPress={() => nav.push('perm')} />
    </Screen>
  );
}

/* ---------- 2.1 / 2.2 · Ingresa tu clave ---------- */
export function Clave({ nav, base }: { nav: Nav; base: 'L21' | 'L21b' }) {
  const [clave, setClave] = useState('');
  const [ver, setVer] = useState(false);
  const [cargando, setCargando] = useState(false);
  const sv = useRef<any>(null);
  const k = useK();
  const img: ImgKey = !clave ? base : ver ? 'L22e' : 'L22';
  const lleno = !!clave;
  const ingresar = () => {
    if (!clave) return;
    setCargando(true);
    setTimeout(() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); nav.reset('bienvenida'); }, 900);
  };
  return (
    <Screen img={img} scrollRef={sv}>
      <Field r={[24, 524, 327, 52]} value={clave} onChangeText={setClave} secureTextEntry={!ver}
        onFocus={() => setTimeout(() => sv.current?.scrollTo({ y: 280 * k, animated: true }), 250)}
        placeholder="Ingresa tu clave" autoCapitalize="none" autoCorrect={false} textContentType="password"
        returnKeyType="go" onSubmitEditing={ingresar} accessibilityLabel="Clave" />
      <Hot r={[306, 532, 34, 34]} pad={4} label={ver ? 'Ocultar clave' : 'Ver clave'} onPress={() => { tap(); setVer(!ver); }} />
      <Hot r={[219, 456, 55, 20]} label="Cambiar RUT" onPress={nav.pop} />
      <Hot r={lleno ? [110, 600, 155, 22] : [110, 584, 155, 22]} label="Olvidé mi clave" onPress={() => nav.push('a31')} />
      {lleno ? <Hot r={[24, 646, 327, 48]} label="Ingresar" onPress={ingresar} /> : null}
      {cargando ? <Loading r={[24, 646, 327, 48]} /> : null}
      <Hot r={lleno ? [24, 756, 160, 36] : [24, 740, 160, 36]} label="Sucursales" onPress={() => nav.push('perm')} />
    </Screen>
  );
}

/* ---------- V5a · No afiliado ---------- */
export function NoAfiliado({ nav }: { nav: Nav }) {
  return (
    <Screen img="NOAF">
      <Hot r={[0, 44, 56, 48]} label="Volver" onPress={nav.pop} />
      <Hot r={[24, 730, 327, 48]} label="Volver al home" onPress={() => nav.reset('home')} />
    </Screen>
  );
}

/* ---------- 3.1 · ¡Hola, María! recupera tu clave ---------- */
export function A31({ nav }: { nav: Nav }) {
  return (
    <Screen img="A31">
      <Hot r={[0, 44, 56, 48]} label="Volver" onPress={nav.pop} />
      <Hot r={[24, 674, 327, 48]} label="Comenzar" onPress={() => { tap(); nav.push('bio'); }} />
      <Hot r={[24, 730, 327, 48]} label="Volver" onPress={nav.pop} />
    </Screen>
  );
}

/* ---------- Biometría: avanza sola (liveness → cédula → chip NFC) ---------- */
const BIO: [ImgKey, number][] = [
  ['CAM', 1800],
  ['LV1', 1800], ['LV2', 1700], ['LV3', 900], ['LV4', 900], ['LV5', 900], ['LV6', 1800], ['LV7', 1300],
  ['ID1', 1800], ['ID2', 2000], ['ID3', 1500], ['ID4', 1800], ['ID5', 1300], ['ID6', 1800], ['ID7', 2000], ['ID8', 1500], ['ID9', 1300], ['ID10', 1800],
  ['N1', 2000], ['N2', 2200], ['N3', 1800], ['N4', 1400],
];
export function Bio({ nav }: { nav: Nav }) {
  const [i, setI] = useState(0);
  const next = () => {
    if (BIO[i][0].match(/^(LV7|ID5|ID9|N4)$/)) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (i < BIO.length - 1) setI(i + 1); else nav.replace('id33');
  };
  useTimeout(next, BIO[i][1], [i]);
  return <Screen img={BIO[i][0]} />;
}

/* ---------- 3.3 · Identidad verificada ---------- */
export function ID33({ nav }: { nav: Nav }) {
  return (
    <Screen img="ID33">
      <Hot r={[24, 730, 327, 48]} label="Crear mi clave" onPress={() => { tap(); nav.replace('crear'); }} />
    </Screen>
  );
}

/* ---------- 4.x · Crea tu clave ---------- */
const CL: Record<string, { c1: Rect; c2: Rect; btn: Rect }> = {
  C1: { c1: [24, 261, 327, 52], c2: [24, 481, 327, 52], btn: [24, 726, 327, 48] },
  C2: { c1: [24, 265, 327, 52], c2: [24, 485, 327, 52], btn: [24, 648, 327, 48] },
  C3: { c1: [24, 265, 327, 52], c2: [24, 513, 327, 52], btn: [24, 648, 327, 48] },
  C4: { c1: [24, 268, 327, 52], c2: [24, 488, 327, 52], btn: [24, 648, 327, 48] },
  C5: { c1: [24, 268, 327, 52], c2: [24, 514, 327, 52], btn: [24, 648, 327, 48] },
  C6: { c1: [24, 263, 327, 52], c2: [24, 509, 327, 52], btn: [24, 648, 327, 48] },
  C7: { c1: [24, 263, 327, 52], c2: [24, 509, 327, 52], btn: [24, 648, 327, 48] },
};
export function Crear({ nav }: { nav: Nav }) {
  const [c1, setC1] = useState('');
  const [c2, setC2] = useState('');
  const [f, setF] = useState(0);
  const [ver, setVer] = useState(false);
  const [cargando, setCargando] = useState(false);
  const r2 = useRef<any>(null);
  const reglas = c1.length >= 8 && /[a-z]/.test(c1) && /[A-Z]/.test(c1) && /\d/.test(c1);
  const coinciden = !!c2 && c1 === c2;
  const img: ImgKey = cargando ? 'C7' : !c1 && !c2 ? 'C1' : reglas && coinciden ? (ver ? 'C6' : 'C5') : reglas && c2 ? 'C4' : c1 && !reglas && f !== 1 ? 'C3' : 'C2';
  const L = CL[img];
  return (
    <Screen img={img}>
      <Field r={L.c1} value={c1} onChangeText={setC1} secureTextEntry={!ver} onFocus={() => setF(1)} onBlur={() => setF(0)}
        placeholder="Ingresa tu clave" autoCapitalize="none" autoCorrect={false} textContentType="newPassword" returnKeyType="next" onSubmitEditing={() => r2.current?.focus()} accessibilityLabel="Clave" />
      <Hot r={[306, L.c1[1] + 9, 34, 34]} pad={4} label="Ver clave" onPress={() => setVer(!ver)} />
      <Field inputRef={r2} r={L.c2} value={c2} onChangeText={setC2} secureTextEntry={!ver} onFocus={() => setF(2)} onBlur={() => setF(0)}
        placeholder="Ingresa tu clave" autoCapitalize="none" autoCorrect={false} textContentType="newPassword" accessibilityLabel="Confirmar clave" />
      <Hot r={[306, L.c2[1] + 9, 34, 34]} pad={4} label="Ver clave" onPress={() => setVer(!ver)} />
      {reglas && coinciden && !cargando ? (
        <Hot r={L.btn} label="Continuar" onPress={() => {
          setCargando(true);
          setTimeout(() => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); nav.replace('clave', { base: 'L21b' }); }, 1500);
        }} />
      ) : null}
    </Screen>
  );
}

/* ---------- 5.3 · Bienvenida (switch) → walking tour ---------- */
export function Bienvenida({ nav }: { nav: Nav }) {
  useTimeout(() => nav.reset('wt1'), 3200);
  return <Screen img="BIEN" />;
}
export function WT1({ nav }: { nav: Nav }) {
  return (
    <Screen img="WT1">
      <Hot r={[200, 335, 100, 44]} label="Siguiente" onPress={() => { tap(); nav.reset('wt2'); }} />
      <Hot r={[48, 335, 80, 44]} label="Omitir" onPress={() => nav.reset('wt2')} />
    </Screen>
  );
}
export function WT2({ nav }: { nav: Nav }) {
  return (
    <Screen img="WT2">
      <Hot r={[185, 750, 84, 44]} label="Sucursales" onPress={() => { tap(); nav.push('perm'); }} />
      <Hot r={[16, 60, 140, 50]} label="Cerrar sesión (volver al inicio del prototipo)" onPress={() => nav.reset('home')} />
    </Screen>
  );
}

/* ---------- Sucursales ---------- */
const TAB_INICIO: Rect = [40, 750, 64, 44];
const BACK: Rect = [8, 96, 40, 36];
export function Perm({ nav }: { nav: Nav }) {
  const go = (ok: boolean) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); nav.replace(ok ? 'skel' : 'sinp'); };
  return (
    <Screen img="PERM">
      <Hot r={[48, 552, 277, 46]} pad={0} label="Permitir una vez" onPress={() => go(true)} />
      <Hot r={[48, 606, 277, 46]} pad={0} label="Permitir al usar la app" onPress={() => go(true)} />
      <Hot r={[48, 660, 277, 46]} pad={0} label="No permitir" onPress={() => go(false)} />
    </Screen>
  );
}
export function Skel({ nav }: { nav: Nav }) {
  useTimeout(() => nav.replace('mapa'), 1300);
  return <Screen img="SKEL" />;
}
export function Mapa({ nav }: { nav: Nav }) {
  return (
    <Screen img="MAPA">
      <Hot r={BACK} label="Volver" onPress={nav.pop} />
      <Hot r={[88, 167, 62, 36]} pad={2} label="Lista" onPress={() => { tap(); nav.replace('lista'); }} />
      <Hot r={[16, 425, 343, 40]} pad={2} label="Buscar sucursal" onPress={() => nav.push('busq')} />
      <Hot r={[16, 484, 343, 161]} pad={2} label="Mall Plaza Oeste" onPress={() => nav.push('modal')} />
      <Hot r={[16, 653, 343, 90]} pad={2} label="Sucursal" onPress={() => nav.push('modal')} />
      <Hot r={TAB_INICIO} label="Inicio" onPress={() => nav.home()} />
    </Screen>
  );
}
function abrirMapa() { Linking.openURL('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Caja Los Andes Mall Plaza Oeste')).catch(() => {}); }
export function Modal({ nav, img }: { nav: Nav; img: 'MODAL' | 'LMOD' }) {
  const y = img === 'MODAL' ? 278 : 277;
  return (
    <Screen img={img} onTapAnywhere={nav.pop}>
      <Hot r={[230, y + 198, 110, 40]} pad={2} label="Cómo llegar" onPress={abrirMapa} />
      <Hot r={[315, y + 8, 40, 40]} pad={2} label="Cerrar" onPress={nav.pop} />
    </Screen>
  );
}
export function Lista({ nav, img }: { nav: Nav; img: 'LISTA' | 'LSP' }) {
  return (
    <Screen img={img}>
      <Hot r={BACK} label="Volver" onPress={nav.pop} />
      {img === 'LISTA' ? <Hot r={[24, 167, 62, 36]} pad={2} label="Mapa" onPress={() => { tap(); nav.replace('mapa'); }} /> : null}
      <Hot r={[16, 269, 343, 40]} pad={2} label="Buscar sucursal" onPress={() => nav.push('busq')} />
      {[324, 485, 646].map((y) => <Hot key={y} r={[16, y, 343, 153]} pad={2} label="Sucursal" onPress={() => nav.push('lmod')} />)}
      <Hot r={TAB_INICIO} label="Inicio" onPress={() => nav.home()} />
    </Screen>
  );
}
export function SinPermiso({ nav }: { nav: Nav }) {
  return (
    <Screen img="SINP">
      <Hot r={BACK} label="Volver" onPress={nav.pop} />
      <Hot r={[24, 672, 327, 48]} pad={2} label="Ir a Configuración" onPress={() => Linking.openSettings().catch(() => {})} />
      <Hot r={[24, 734, 327, 44]} pad={2} label="Continuar sin ubicación" onPress={() => { tap(); nav.replace('lsp'); }} />
    </Screen>
  );
}
export function Busqueda({ nav }: { nav: Nav }) {
  const [q, setQ] = useState('Mall pl');
  const n = q.trim().toLowerCase();
  const hay = !n || 'mall plaza oeste'.startsWith(n) || 'mall plaza oeste'.includes(n);
  return (
    <Screen img={hay ? 'BUSQ' : 'EMPTY'}>
      <Hot r={BACK} label="Volver" onPress={nav.pop} />
      <Field r={[16, 266, 300, 44]} bg={hay ? '#FAFAFB' : '#FFFFFF'} right={0} value={q} onChangeText={setQ} autoFocus placeholder="Buscar sucursal o comuna" autoCorrect={false} returnKeyType="search" accessibilityLabel="Buscar sucursal" />
      {hay ? <Hot r={[16, 404, 343, 161]} pad={2} label="Mall Plaza Oeste" onPress={() => nav.push('lmod')} /> : null}
      <Hot r={TAB_INICIO} label="Inicio" onPress={() => nav.home()} />
    </Screen>
  );
}
