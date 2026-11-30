import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, TextInput, TextInputProps, useWindowDimensions, View } from 'react-native';

/* Pantallas exportadas de Figma (2x) — página «proto» del archivo KYkGyj4aPR543B9RTYtMZq */
export const IMG = {
  H: require('../assets/s/H.jpg'), L11: require('../assets/s/L11.jpg'), L12: require('../assets/s/L12.jpg'), L15: require('../assets/s/L15.jpg'), L16: require('../assets/s/L16.jpg'),
  L21: require('../assets/s/L21.jpg'), L21b: require('../assets/s/L21b.jpg'), L22: require('../assets/s/L22.jpg'), L22e: require('../assets/s/L22e.jpg'),
  NOAF: require('../assets/s/NOAF.jpg'), A31: require('../assets/s/A31.jpg'), CAM: require('../assets/s/CAM.jpg'),
  LV1: require('../assets/s/LV1.jpg'), LV2: require('../assets/s/LV2.jpg'), LV3: require('../assets/s/LV3.jpg'), LV4: require('../assets/s/LV4.jpg'), LV5: require('../assets/s/LV5.jpg'), LV6: require('../assets/s/LV6.jpg'), LV7: require('../assets/s/LV7.jpg'),
  ID1: require('../assets/s/ID1.jpg'), ID2: require('../assets/s/ID2.jpg'), ID3: require('../assets/s/ID3.jpg'), ID4: require('../assets/s/ID4.jpg'), ID5: require('../assets/s/ID5.jpg'), ID6: require('../assets/s/ID6.jpg'), ID7: require('../assets/s/ID7.jpg'), ID8: require('../assets/s/ID8.jpg'), ID9: require('../assets/s/ID9.jpg'), ID10: require('../assets/s/ID10.jpg'),
  N1: require('../assets/s/N1.jpg'), N2: require('../assets/s/N2.jpg'), N3: require('../assets/s/N3.jpg'), N4: require('../assets/s/N4.jpg'),
  ID33: require('../assets/s/ID33.jpg'),
  C1: require('../assets/s/C1.jpg'), C2: require('../assets/s/C2.jpg'), C3: require('../assets/s/C3.jpg'), C4: require('../assets/s/C4.jpg'), C5: require('../assets/s/C5.jpg'), C6: require('../assets/s/C6.jpg'), C7: require('../assets/s/C7.jpg'),
  BIEN: require('../assets/s/BIEN.jpg'), WT1: require('../assets/s/WT1.jpg'), WT2: require('../assets/s/WT2.jpg'),
  PERM: require('../assets/s/PERM.jpg'), SKEL: require('../assets/s/SKEL.jpg'), MAPA: require('../assets/s/MAPA.jpg'), MODAL: require('../assets/s/MODAL.jpg'),
  LISTA: require('../assets/s/LISTA.jpg'), LMOD: require('../assets/s/LMOD.jpg'), SINP: require('../assets/s/SINP.jpg'), LSP: require('../assets/s/LSP.jpg'), BUSQ: require('../assets/s/BUSQ.jpg'), EMPTY: require('../assets/s/EMPTY.jpg'),
};
export type ImgKey = keyof typeof IMG;

/* Alto de cada pantalla en Figma (ancho 375) */
const H: Partial<Record<ImgKey, number>> = { H: 1259, L11: 810, MODAL: 779, BIEN: 834, C2: 730, C3: 730, C4: 730, C5: 730, C6: 730, C7: 730 };
export const heightOf = (k: ImgKey) => H[k] ?? 812;

export type Rect = [number, number, number, number];

/* Escala: coordenadas de Figma (375 de ancho) → pantalla real */
export function useK() {
  const { width } = useWindowDimensions();
  return Math.min(width, 520) / 375;
}

/* Pantalla = imagen exacta de Figma + capas interactivas encima */
export function Screen({ img, children, scrollRef, onTapAnywhere }: { img: ImgKey; children?: React.ReactNode; scrollRef?: React.RefObject<any>; onTapAnywhere?: () => void }) {
  const k = useK();
  const w = 375 * k, h = heightOf(img) * k;
  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF', alignItems: 'center' }}>
      <ScrollView ref={scrollRef} bounces={false} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ width: w }} contentContainerStyle={{ width: w, minHeight: '100%' }}>
        <View style={{ width: w, height: h }}>
          <Image source={IMG[img]} style={{ width: w, height: h }} resizeMode="stretch" fadeDuration={0} />
          {onTapAnywhere ? <Pressable accessibilityLabel="Cerrar" onPress={onTapAnywhere} style={{ position: 'absolute', left: 0, top: 0, width: w, height: h }} /> : null}
          {children}
        </View>
      </ScrollView>
    </View>
  );
}

/* Zona táctil invisible */
export function Hot({ r, onPress, label, pad = 6 }: { r: Rect; onPress: () => void; label?: string; pad?: number }) {
  const k = useK();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({ position: 'absolute', left: (r[0] - pad) * k, top: (r[1] - pad) * k, width: (r[2] + pad * 2) * k, height: (r[3] + pad * 2) * k, borderRadius: 14 * k, backgroundColor: pressed ? 'rgba(9,74,255,0.10)' : 'transparent' })}
    />
  );
}

/* Campo real encima de la caja dibujada: tapa el texto de ejemplo y escribe de verdad */
export function Field({ r, bg = '#FFFFFF', right = 44, inputRef, ...p }: { r: Rect; bg?: string; right?: number; inputRef?: React.RefObject<any> } & TextInputProps) {
  const k = useK();
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: (r[0] + 3) * k, top: (r[1] + 3) * k, width: (r[2] - 6 - right) * k, height: (r[3] - 6) * k, backgroundColor: bg, borderRadius: 10 * k, justifyContent: 'center' }}>
      <TextInput
        ref={inputRef}
        {...p}
        placeholderTextColor="#8A90A6"
        style={{ fontFamily: 'Figtree_500Medium', fontSize: 16 * k, color: '#131252', paddingHorizontal: 12 * k, paddingVertical: 0, height: '100%', outlineStyle: 'none' } as any}
      />
    </View>
  );
}

/* Spinner sobre un botón (estado de carga) */
export function Loading({ r }: { r: Rect }) {
  const k = useK();
  return (
    <View style={{ position: 'absolute', left: r[0] * k, top: r[1] * k, width: r[2] * k, height: r[3] * k, borderRadius: 999, backgroundColor: '#094AFF', alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color="#FFFFFF" />
    </View>
  );
}

export function useTimeout(fn: () => void, ms: number, deps: any[] = []) {
  const f = useRef(fn); f.current = fn;
  useEffect(() => { const t = setTimeout(() => f.current(), ms); return () => clearTimeout(t); }, deps);
}
