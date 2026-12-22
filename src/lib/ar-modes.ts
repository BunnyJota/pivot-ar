import type { PivotArMode } from '@/../modules/pivot-ar';

export type ArTestModule = {
  id: string;
  title: string;
  mode: PivotArMode;
  description: string;
  tracking: string;
  placement: string;
  surface: string;
  device: string;
};

/** Módulos AR que se pueden abrir desde las tarjetas de Inicio. */
export const AR_TEST_MODULES: ArTestModule[] = [
  {
    id: 'world-tracking',
    title: 'AR sin marcadores',
    mode: 'world',
    description: 'Coloca el cubo en tu espacio sin imprimir un marcador y recorre la escena desde cualquier ángulo.',
    tracking: 'World tracking con ARCore',
    placement: 'Anclaje local cuando el mapa visual es sólido',
    surface: 'Mesa, piso o pared con textura',
    device: 'Android compatible con ARCore',
  },
  {
    id: 'surface-detection',
    title: 'Superficie real',
    mode: 'surface',
    description: 'Detecta una mesa o el piso y coloca el cubo directamente sobre una superficie real.',
    tracking: 'Plane Detection · planos horizontales y verticales',
    placement: 'Anclaje local sobre el plano detectado',
    surface: 'Mesa, piso o pared con textura',
    device: 'Android compatible con ARCore',
  },
  {
    id: 'depth-occlusion',
    title: 'Oclusión con Depth API',
    mode: 'depth',
    description: 'Usa la profundidad de la escena para que objetos reales puedan ocultar partes del cubo.',
    tracking: 'Depth API + seguimiento de planos con ARCore',
    placement: 'Anclaje local después de un tracking estable',
    surface: 'Espacio real con objetos y textura visible',
    device: 'Android con Depth API o profundidad estimada',
  },
  {
    id: 'qr-image',
    title: 'Marcador QR',
    mode: 'image',
    description: 'Reconoce el QR de Pivot que acompaña la app y coloca el cubo sobre la imagen.',
    tracking: 'Augmented Images · QR de Pivot',
    placement: 'El cubo aparece cuando el QR completo es reconocido',
    surface: 'QR impreso, completo y bien iluminado',
    device: 'Android compatible con ARCore y cámara',
  },
  {
    id: 'face-tracking',
    title: 'Face AR',
    mode: 'face',
    description: 'Sigue un rostro con la cámara frontal para probar una experiencia facial con el cubo.',
    tracking: 'Augmented Faces · cámara frontal',
    placement: 'El cubo sigue el rostro detectado',
    surface: 'Rostro visible, centrado y bien iluminado',
    device: 'Android compatible con ARCore y cámara frontal',
  },
  {
    id: 'merge-cube',
    title: 'Merge Cube',
    mode: 'merge_cube',
    description: 'Módulo de prueba para validar el seguimiento sobre el Merge Cube físico antes de comprometer una fecha.',
    tracking: 'Seguimiento del marcador del cubo físico · en validación',
    placement: 'El cubo de prueba se coloca al reconocer el marcador',
    surface: 'Merge Cube físico visible y con buena luz',
    device: 'Android compatible con ARCore; viabilidad pendiente',
  },
];

export function getArTestModule(id: string | undefined): ArTestModule | null {
  return AR_TEST_MODULES.find((module) => module.id === id) ?? null;
}
