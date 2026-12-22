import { useWindowDimensions } from 'react-native';

import { layout, space } from '@/theme/tokens';

/** Columnas por ancho de ventana, no por modelo de telefono. */
export function useCatalogColumns(): number {
  const { width } = useWindowDimensions();
  const inner = Math.max(0, width - space.screen * 2);
  const unit = layout.cardMinWidth + layout.gridGap;
  return Math.max(2, Math.min(3, Math.floor((inner + layout.gridGap) / unit) || 2));
}

/** Cards de experiencia a ancho completo en telefono; dos en tablet. */
export function useStoreColumns(): number {
  const { width } = useWindowDimensions();
  return width >= 700 ? 2 : 1;
}
