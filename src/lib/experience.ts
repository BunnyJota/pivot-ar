import type { CatalogModel } from './catalog';

/** Tipos de proyecto. Los estantes (Guardados, Míos, 3ro) no van aquí. */
export const PROJECT_TYPES = [
  'Lección',
  'Objeto',
  'Experiencia',
  'Guía',
  'Patrimonio',
  'Ciencia',
  'Arte',
  'Maker',
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

export type BreakdownRow = {
  label: string;
  value: string;
};

export type ExperienceHeadline = {
  type: string;
  tracking: string;
  status: string;
};

const SHARED_TYPES = new Set<string>(['Lección', 'Experiencia', 'Guía']);
const STEPPED_TYPES = new Set<string>(['Lección', 'Guía']);

export function formatBytes(bytes: number): string {
  if (!bytes) {
    return 'Sin archivo';
  }
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

export function visibilityLabel(visibility: CatalogModel['visibility']): string {
  if (visibility === 'school') {
    return 'Del colegio';
  }
  if (visibility === 'public') {
    return 'Pública';
  }
  return 'Privada';
}

export function experienceHeadline(model: CatalogModel): ExperienceHeadline {
  return {
    type: model.category ?? 'Objeto',
    tracking: 'ARCore · world tracking',
    status: model.isSample ? 'Muestra' : visibilityLabel(model.visibility),
  };
}

function anchorCopy(model: CatalogModel): string {
  if (SHARED_TYPES.has(model.category ?? '')) {
    return model.isSample
      ? 'Pensada para ancla compartida. La sala llega en la Etapa 3; hoy se coloca en tu mesa.'
      : 'Cloud Anchor: la clase ve el mismo sitio. Caduca a las 24 h.';
  }
  return 'Individual: cada teléfono coloca el objeto en su superficie.';
}

function stepsCopy(model: CatalogModel): string {
  if (STEPPED_TYPES.has(model.category ?? '')) {
    return model.isSample
      ? 'Tipo con pasos. Esta muestra tiene un solo objeto.'
      : 'Por pasos, dirigidos desde la sala.';
  }
  return 'Objeto único, sin pasos.';
}

/**
 * Lo que se vende en Pivot no es una foto: es una experiencia de realidad
 * aumentada. Estas filas salen del modelo, no de precios ni de stock inventado.
 */
export function describeExperience(model: CatalogModel): BreakdownRow[] {
  const verts =
    model.vertices != null ? `${model.vertices.toLocaleString('es-DO')} vértices` : 'Sin conteo';
  const file = `${model.format.toUpperCase()} · ${formatBytes(model.sizeBytes)} · ${verts}`;

  return [
    { label: 'Qué es', value: `${model.category ?? 'Objeto'} de realidad aumentada` },
    { label: 'Seguimiento', value: 'World tracking con ARCore. No es face tracking ni un cubo físico.' },
    { label: 'Anclaje', value: anchorCopy(model) },
    { label: 'Superficie', value: 'Mesa o piso con textura. Una pared lisa no ancla.' },
    { label: 'Escala', value: 'Unos 30 cm en el aula.' },
    { label: 'Pasos', value: stepsCopy(model) },
    { label: 'Archivo 3D', value: file },
    { label: 'Dispositivo', value: 'Android con ARCore. Luz y textura se ven en el visor.' },
  ];
}

/** Tipos presentes en el catalogo, oficiales primero, el resto al final. */
export function catalogTypes(models: CatalogModel[]): string[] {
  const present = new Set(
    models.map((model) => model.category).filter((value): value is string => Boolean(value))
  );
  const ordered: string[] = [];
  for (const type of PROJECT_TYPES) {
    if (present.has(type)) {
      ordered.push(type);
      present.delete(type);
    }
  }
  for (const type of present) {
    ordered.push(type);
  }
  return ordered;
}
