import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import ComunidadIcon from '@/assets/icons/nav-comunidad.svg';
import EscanearIcon from '@/assets/icons/nav-escanear.svg';
import HomeIcon from '@/assets/icons/nav-home.svg';
import PivotIcon from '@/assets/icons/nav-pivot.svg';
import TiendaIcon from '@/assets/icons/nav-tienda.svg';
import PressableScale from '@/components/pressable-scale';
import { color, font, fontFamily, layout, space } from '@/theme/tokens';

const SIDE_ICONS: Record<string, React.FC<{ width: number; height: number; color: string }>> = {
  library: HomeIcon,
  tienda: TiendaIcon,
  comunidad: ComunidadIcon,
  escanear: EscanearIcon,
};

type TabBarProps = {
  state: { index: number; routes: { key: string; name: string }[] };
  descriptors: Record<string, { options: { title?: string } }>;
  navigation: { navigate: (name: string) => void };
};

export function tabBarHeight(bottomInset: number): number {
  return layout.navBar + Math.max(bottomInset, space.md);
}

/** Reserva inferior para listas cuando la barra flota sobre la pantalla. */
export function tabBarContentPadding(bottomInset: number): number {
  return tabBarHeight(bottomInset) + space.xl;
}

/** El panel de Pivot se apoya en el borde superior de la barra, no en el boton. */
export function tabBarOverlayClearance(bottomInset: number): number {
  return tabBarHeight(bottomInset);
}

function fmt(value: number): string {
  return value.toFixed(2);
}

/** Cubic bezier segments that follow a circular arc. Avoids SVG `A`, which Android draws as a chord. */
function arcCubics(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  sweep: number
): string {
  const segs = Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 3) - 1e-6));
  const step = sweep / segs;
  const k = (4 / 3) * Math.tan(step / 4);
  const parts: string[] = [];
  for (let i = 0; i < segs; i += 1) {
    const a0 = startAngle + step * i;
    const a1 = a0 + step;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const c1x = x0 - k * r * Math.sin(a0);
    const c1y = y0 + k * r * Math.cos(a0);
    const c2x = x1 + k * r * Math.sin(a1);
    const c2y = y1 - k * r * Math.cos(a1);
    parts.push(`C ${fmt(c1x)} ${fmt(c1y)} ${fmt(c2x)} ${fmt(c2y)} ${fmt(x1)} ${fmt(y1)}`);
  }
  return parts.join(' ');
}

function angle(cx: number, cy: number, x: number, y: number): number {
  return Math.atan2(y - cy, x - cx);
}

/** Sweep from a0 to a1 whose midpoint sits deeper into the bar (larger y). */
function sweepDeeper(a0: number, a1: number, cy: number, r: number): number {
  let delta = a1 - a0;
  while (delta <= -Math.PI * 2) {
    delta += Math.PI * 2;
  }
  while (delta > Math.PI * 2) {
    delta -= Math.PI * 2;
  }
  const other = delta > 0 ? delta - Math.PI * 2 : delta + Math.PI * 2;
  const yMain = cy + r * Math.sin(a0 + delta / 2);
  const yOther = cy + r * Math.sin(a0 + other / 2);
  return yMain >= yOther ? delta : other;
}

/**
 * Una sola silueta: esquinas superiores redondas, cuna circular y empalmes
 * tangentes. Cubicas, no arcos SVG: en Android `A` aplana la cuna.
 */
export function notchedBarPath(
  width: number,
  height: number,
  notchRadius: number,
  fillet: number,
  outerRadius: number
): string {
  const w = Math.max(width, 1);
  const h = Math.max(height, 1);
  const r = Math.max(notchRadius, 1);
  const f = Math.max(Math.min(fillet, r), 1);
  const o = Math.min(outerRadius, h / 2, w / 6);
  const cx = w / 2;
  const halfOpening = Math.sqrt(r * (r + 2 * f));
  const lx = cx - halfOpening;
  const rx = cx + halfOpening;
  const dist = r + f;
  const leftContactX = cx + ((lx - cx) * r) / dist;
  const leftContactY = (f * r) / dist;
  const rightContactX = cx + ((rx - cx) * r) / dist;
  const rightContactY = leftContactY;

  const leftFilletStart = -Math.PI / 2;
  const leftFilletEnd = angle(lx, f, leftContactX, leftContactY);
  const notchStart = angle(cx, 0, leftContactX, leftContactY);
  const notchEnd = angle(cx, 0, rightContactX, rightContactY);
  const rightFilletStart = angle(rx, f, rightContactX, rightContactY);
  const rightFilletEnd = -Math.PI / 2;

  // Contorno exterior: la parte superior va derecha; el corte del notch se
  // trata como un agujero (sub-path) para que no quede fondo relleno debajo
  // del botón de Pivot. Con fill-rule evenodd el agujero se come la tapa.
  const outer = [
    `M 0 ${fmt(h)}`,
    `L 0 ${fmt(o)}`,
    arcCubics(o, o, o, Math.PI, Math.PI / 2),
    `L ${fmt(lx)} 0`,
    `L ${fmt(rx)} 0`,
    arcCubics(w - o, o, o, -Math.PI / 2, Math.PI / 2),
    `L ${fmt(w)} ${fmt(h)}`,
    'Z',
  ].join(' ');

  const notchHole = [
    `M ${fmt(lx)} 0`,
    arcCubics(lx, f, f, leftFilletStart, leftFilletEnd - leftFilletStart),
    arcCubics(cx, 0, r, notchStart, sweepDeeper(notchStart, notchEnd, 0, r)),
    arcCubics(rx, f, f, rightFilletStart, rightFilletEnd - rightFilletStart),
    'Z',
  ].join(' ');

  return `${outer} ${notchHole}`;
}

export default function TabBar({ state, descriptors, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const bottom = Math.max(insets.bottom, space.sm);
  const barFill = layout.navBar + bottom;
  const notchR = layout.navFab / 2 + layout.navFabGap;
  const path = useMemo(
    () => notchedBarPath(width, barFill, notchR, layout.navNotchCorner, layout.navOuterRadius),
    [width, barFill, notchR]
  );

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrap, { height: barFill, marginTop: -barFill }]}>
      <View pointerEvents="none" style={styles.shell}>
        <Svg width={width} height={barFill} viewBox={`0 0 ${width} ${barFill}`}>
          <Path d={path} fill={color.content} fillRule="evenodd" />
        </Svg>
      </View>

      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const label = descriptors[route.key]?.options.title ?? route.name;
          const tint = focused ? color.primary : color.textBody;

          if (route.name === 'pivot') {
            return (
              <View
                key={route.key}
                style={[styles.fabSlot, { width: layout.navFab + layout.navFabGap * 2 + space.md }]}
              />
            );
          }

          const Icon = SIDE_ICONS[route.name];

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              android_ripple={{ color: color.separator, borderless: true }}
              onPress={() => {
                if (focused) {
                  return;
                }
                Haptics.selectionAsync();
                navigation.navigate(route.name);
              }}
              style={styles.item}>
              {Icon ? <Icon width={layout.navIcon} height={layout.navIcon} color={tint} /> : null}
              <Text
                style={[styles.label, { color: tint }]}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.82}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View pointerEvents="box-none" style={styles.fabLayer}>
        <PressableScale
          accessibilityRole="tab"
          accessibilityState={{
            selected: state.routes[state.index]?.name === 'pivot',
          }}
          accessibilityLabel="Pivot"
          haptic="medium"
          containerStyle={styles.fab}
          style={styles.fabHit}
          onPress={() => {
            if (state.routes[state.index]?.name === 'pivot') {
              return;
            }
            navigation.navigate('pivot');
          }}>
          <PivotIcon
            width={layout.navFabIcon}
            height={layout.navFabIcon}
            color={color.background}
          />
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'visible',
    backgroundColor: 'transparent',
    zIndex: 8,
    elevation: 0,
  },
  shell: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: layout.navBar,
    paddingHorizontal: space.sm,
  },
  item: {
    flex: 1,
    minHeight: layout.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
  },
  fabSlot: {
    flexGrow: 0,
    flexShrink: 0,
  },
  fabLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -(layout.navFab / 2),
    alignItems: 'center',
    zIndex: 2,
  },
  fab: {
    width: layout.navFab,
    height: layout.navFab,
    borderRadius: layout.navFab / 2,
    backgroundColor: color.primary,
    elevation: 0,
    overflow: 'hidden',
  },
  fabHit: {
    width: layout.navFab,
    height: layout.navFab,
    borderRadius: layout.navFab / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...font.navLabel,
    fontFamily: fontFamily.medium,
    textAlign: 'center',
    paddingHorizontal: 1,
  },
});
