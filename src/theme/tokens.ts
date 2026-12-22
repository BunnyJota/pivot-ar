/**
 * Tokens de Pivot. Marca fija (fondo, acento, Inter). Las medidas sirven a
 * Android (48dp, insets, anchos de ventana), no a un artboard de Figma.
 */

import type { TextStyle } from 'react-native';
import { Easing } from 'react-native-reanimated';

export const color = {
  background: '#030303',
  content: '#181818',
  subContent: '#373737',
  primary: '#8AFF3E',
  textBase: '#FCF9FC',
  textBody: '#A9A9A9',
  separator: '#4C4C4C',
  white: '#FFFFFF',
  danger: '#FF5A5A',
  /** Cuerpo sobre fondo negro en la pantalla de entrada. */
  textOnDark: '#E0E0E0',
  /** Texto legal, un paso por debajo de textBody. */
  textMuted: '#A2A2A2',
  /** Borde de las cards de la Library: casi invisible, solo separa del fondo. */
  cardBorder: 'rgba(187,180,180,0.1)',
  /** Placeholder del buscador. */
  placeholder: 'rgba(255,255,255,0.22)',
} as const;

/** Ritmo 4/8dp. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  screen: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  card: 10,
  field: 10,
  sheet: 30,
  pill: 900,
} as const;

export const layout = {
  navIcon: 24,
  /** Boton central de Pivot. Grande, pero a la escala de la barra. */
  navFab: 64,
  navFabIcon: 28,
  /** Aire entre el boton y la cuna: el arco se lee, sin abrir un canyon. */
  navFabGap: 6,
  /** Empalme interno de la cuna, de la arista plana al circulo. */
  navNotchCorner: 18,
  /** Esquinas superiores de la barra, los bordes del dock. */
  navOuterRadius: 20,
  /** Fila de iconos + etiqueta. Misma escala que el boton, para que la cuna no parta la barra. */
  navBar: 64,
  /** Minimo tactil de Android. */
  minTouch: 48,
  fieldHeight: 56,
  ctaHeight: 56,
  /** Ancho minimo de card antes de pasar de 2 a 3 columnas. */
  cardMinWidth: 152,
  gridGap: 16,
  pickerCardHeight: 112,
  pickerThumbWidth: 96,
  handleWidth: 48,
  handleHeight: 4,
} as const;

/**
 * Familias de Inter cargadas en el layout raiz. En Android el peso numerico se
 * ignora con fuentes propias: la variante se elige por familia, no por
 * fontWeight, asi que los roles de abajo no declaran peso.
 */
export const fontFamily = {
  light: 'Inter_300Light',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

type Role =
  | 'hero'
  | 'pageTitle'
  | 'sectionTitle'
  | 'modelTitle'
  | 'button'
  | 'link'
  | 'cardTitle'
  | 'body'
  | 'bodySm'
  | 'meta'
  | 'metaKey'
  | 'navLabel'
  | 'mono';

export const font: Record<Role, TextStyle> = {
  hero: { fontFamily: fontFamily.bold, fontSize: 32, letterSpacing: -0.64, lineHeight: 38 },
  pageTitle: { fontFamily: fontFamily.semibold, fontSize: 24, letterSpacing: -0.24, lineHeight: 30 },
  sectionTitle: { fontFamily: fontFamily.semibold, fontSize: 18, lineHeight: 24 },
  modelTitle: { fontFamily: fontFamily.bold, fontSize: 22, lineHeight: 28 },
  button: { fontFamily: fontFamily.semibold, fontSize: 16, lineHeight: 22 },
  link: { fontFamily: fontFamily.semibold, fontSize: 16, lineHeight: 22 },
  cardTitle: { fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fontFamily.regular, fontSize: 16, lineHeight: 24 },
  bodySm: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
  meta: { fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
  metaKey: { fontFamily: fontFamily.medium, fontSize: 13, lineHeight: 17 },
  navLabel: { fontFamily: fontFamily.light, fontSize: 12, lineHeight: 16 },
  mono: { fontFamily: fontFamily.medium, fontSize: 15, fontVariant: ['tabular-nums'] },
};

export const motion = {
  press: 120,
  toggle: 180,
  sheet: 300,
  easeOut: Easing.bezier(0.23, 1, 0.32, 1),
  easeInOut: Easing.bezier(0.77, 0, 0.175, 1),
  easeSheet: Easing.bezier(0.32, 0.72, 0, 1),
  settle: { duration: 400, dampingRatio: 1 },
  release: { duration: 300, dampingRatio: 0.8 },
} as const;

export const pressScale = 0.97;
