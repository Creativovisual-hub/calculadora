import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { A31, Bienvenida, Bio, Busqueda, Clave, Crear, Home, ID33, Lista, Mapa, Modal, NoAfiliado, Perm, Rut, SinPermiso, Skel, WT1, WT2 } from './src/flujos';

export type RouteName =
  | 'home' | 'rut' | 'clave' | 'noAfiliado' | 'a31' | 'bio' | 'id33' | 'crear' | 'bienvenida' | 'wt1' | 'wt2'
  | 'perm' | 'skel' | 'mapa' | 'modal' | 'lista' | 'lmod' | 'sinp' | 'lsp' | 'busq';
type Params = { base?: 'L21' | 'L21b' };
type Route = { name: RouteName; params?: Params; key: number; dir: 1 | -1 | 0 };
export type Nav = {
  push: (n: RouteName, p?: Params) => void;
  replace: (n: RouteName, p?: Params) => void;
  reset: (n: RouteName) => void;
  pop: () => void;
  home: () => void;
};

/* Transición tipo app: entra desde la derecha al avanzar, desde la izquierda al volver */
function Slide({ dir, children }: { dir: 1 | -1 | 0; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(dir === 0 ? 1 : 0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }, []);
  return (
    <Animated.View style={{ flex: 1, opacity: dir === 0 ? 1 : v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }), transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [dir * 80, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}

let seq = 1;
export default function App() {
  const [fonts, fontError] = useFonts({ Figtree_500Medium: require('./assets/fonts/Figtree-Medium.ttf') });
  const [stack, setStack] = useState<Route[]>([{ name: 'home', key: 0, dir: 0 }]);
  const popFn = (s: Route[]) => (s.length > 1 ? [...s.slice(0, -2), { ...s[s.length - 2], key: seq++, dir: -1 as const }] : s);
  const nav = useMemo<Nav>(() => ({
    push: (name, params) => setStack((s) => [...s, { name, params, key: seq++, dir: 1 }]),
    replace: (name, params) => setStack((s) => [...s.slice(0, -1), { name, params, key: seq++, dir: 1 }]),
    reset: (name) => setStack([{ name, key: seq++, dir: 0 }]),
    pop: () => setStack(popFn),
    home: () => setStack((s) => [{ ...s[0], key: seq++, dir: -1 }]),
  }), []);
  const back = useCallback(() => { let h = false; setStack((s) => { if (s.length > 1) { h = true; return popFn(s); } return s; }); return h; }, []);
  useEffect(() => { const sub = BackHandler.addEventListener('hardwareBackPress', back); return () => sub.remove(); }, [back]);

  if (!fonts && !fontError) return <View style={{ flex: 1, backgroundColor: '#FFFFFF' }} />;
  const r = stack[stack.length - 1];
  const view: Record<RouteName, React.ReactNode> = {
    home: <Home nav={nav} />,
    rut: <Rut nav={nav} />,
    clave: <Clave nav={nav} base={r.params?.base ?? 'L21'} />,
    noAfiliado: <NoAfiliado nav={nav} />,
    a31: <A31 nav={nav} />,
    bio: <Bio nav={nav} />,
    id33: <ID33 nav={nav} />,
    crear: <Crear nav={nav} />,
    bienvenida: <Bienvenida nav={nav} />,
    wt1: <WT1 nav={nav} />,
    wt2: <WT2 nav={nav} />,
    perm: <Perm nav={nav} />,
    skel: <Skel nav={nav} />,
    mapa: <Mapa nav={nav} />,
    modal: <Modal nav={nav} img="MODAL" />,
    lista: <Lista nav={nav} img="LISTA" />,
    lmod: <Modal nav={nav} img="LMOD" />,
    sinp: <SinPermiso nav={nav} />,
    lsp: <Lista nav={nav} img="LSP" />,
    busq: <Busqueda nav={nav} />,
  };
  return (
    <SafeAreaProvider>
      {/* Las pantallas de Figma ya traen su barra de estado: se oculta la del sistema */}
      <StatusBar hidden />
      <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
        <Slide key={r.key} dir={r.dir}>{view[r.name]}</Slide>
      </View>
    </SafeAreaProvider>
  );
}
