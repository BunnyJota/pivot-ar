import { requireNativeView } from 'expo';

import type { PivotArViewProps } from './PivotAr.types';

const NativeView = requireNativeView<PivotArViewProps>('PivotAr');

/**
 * Superficie de camara AR. Debe estar montada antes de llamar a `hostRoom` o
 * `joinRoom`: la sesion de ARCore vive en esta vista, no en el modulo.
 *
 * Solo una instancia a la vez. Montar dos deja la segunda como activa.
 */
export default function PivotArView({ arMode = 'surface', ...props }: PivotArViewProps) {
  return <NativeView arMode={arMode} {...props} />;
}
