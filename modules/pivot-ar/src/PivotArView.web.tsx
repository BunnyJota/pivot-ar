import { StyleSheet, Text, View } from 'react-native';

import { color, font, radius, space } from '../../../src/theme/tokens';
import type { PivotArViewProps } from './PivotAr.types';

/**
 * Sustituto de la camara ARCore para revisar la IU en el navegador.
 * No es AR: es el escenario visual del visor.
 */
export default function PivotArView({ style }: PivotArViewProps) {
  return (
    <View style={[styles.stage, style]}>
      <View style={styles.grid} />
      <View style={styles.cube} />
      <Text style={styles.caption}>AR preview · camera on Android</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    backgroundColor: '#101010',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    ...StyleSheet.absoluteFill,
    borderColor: '#1f1f1f',
    borderWidth: 1,
  },
  cube: {
    width: 92,
    height: 92,
    borderRadius: radius.card,
    backgroundColor: color.subContent,
    borderWidth: 2,
    borderColor: color.primary,
    transform: [{ rotate: '18deg' }],
  },
  caption: {
    ...font.meta,
    color: color.textBody,
    marginTop: space.xl,
  },
});
