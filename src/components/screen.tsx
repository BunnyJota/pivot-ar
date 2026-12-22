import { type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { color, space } from '@/theme/tokens';

type Edge = 'top' | 'bottom';

type Props = {
  children: ReactNode;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

/**
 * Lienzo a borde de pantalla. El fondo pinta bajo recortes y barras; el
 * contenido se aparta con insets reales, no con padding de artboard.
 */
export default function Screen({
  children,
  edges = ['top', 'bottom'],
  style,
  contentStyle,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, style]}>
      <View
        style={[
          styles.body,
          edges.includes('top') ? { paddingTop: insets.top } : null,
          edges.includes('bottom') ? { paddingBottom: Math.max(insets.bottom, space.sm) } : null,
          contentStyle,
        ]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: color.background,
  },
  body: {
    flex: 1,
  },
});
