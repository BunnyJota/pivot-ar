import cardThumb from '@/assets/images/model-placeholder.png';
import type { Model } from './schema';

/**
 * Modelo de catalogo con lo que la UI necesita ademas del documento de
 * Firestore: id, thumbnail resuelto y si es muestra (sin Firebase).
 */
export type CatalogModel = Model & {
  id: string;
  thumbnail: number | { uri: string } | null;
  isSample: boolean;
};

const SAMPLE_BASE = {
  key: 'cubo_de_compania',
  storagePath: '',
  format: 'glb' as const,
  sizeBytes: 8_703_181,
  authorId: 'sample',
  authorName: 'Pivot',
  visibility: 'private' as const,
  createdAt: 0,
  thumbnailPath: null,
  thumbnail: cardThumb,
  isSample: true as const,
  vertices: 203,
};

/**
 * Seis experiencias distintas, mismo GLB de diagnostico. El tipo y el desglose
 * cambian; no hay un catalogo de piezas reales todavia.
 */
export const SAMPLE_MODELS: CatalogModel[] = [
  {
    ...SAMPLE_BASE,
    id: 'sample-objeto',
    title: 'Objeto en mesa',
    category: 'Objeto',
    description:
      'Un objeto 3D que se coloca en una superficie. Gíralo aquí; en el aula mide unos 30 cm. El archivo de muestra es el cubo de diagnóstico.',
  },
  {
    ...SAMPLE_BASE,
    id: 'sample-leccion',
    title: 'Lección por pasos',
    category: 'Lección',
    description:
      'Tipo Lección: un objeto y, más adelante, pasos que el profesor avanza. Esta muestra tiene un solo paso.',
  },
  {
    ...SAMPLE_BASE,
    id: 'sample-experiencia',
    title: 'Experiencia compartida',
    category: 'Experiencia',
    description:
      'Pensada para varias personas en el mismo sitio. El ancla compartida llega en la Etapa 3; hoy cada teléfono lo coloca en su mesa.',
  },
  {
    ...SAMPLE_BASE,
    id: 'sample-patrimonio',
    title: 'Pieza de patrimonio',
    category: 'Patrimonio',
    description:
      'Un objeto para inspeccionar en el aula. No es una pieza real de museo: es la muestra del tipo Patrimonio.',
  },
  {
    ...SAMPLE_BASE,
    id: 'sample-ciencia',
    title: 'Modelo de ciencias',
    category: 'Ciencia',
    description:
      'Tipo Ciencia. Hasta que haya modelos reales, el GLB es el mismo cubo de diagnóstico que el resto de la muestra.',
  },
  {
    ...SAMPLE_BASE,
    id: 'sample-guia',
    title: 'Guía en el espacio',
    category: 'Guía',
    description:
      'Tipo Guía: recorrer un objeto por pasos. Hoy no hay pasos publicados, solo el objeto.',
  },
];

/**
 * Filtro en cliente. El catalogo de la Etapa 1 son decenas de documentos, no
 * miles: bajar la coleccion una vez y filtrar en memoria es mas rapido y mas
 * barato que una consulta por pulsacion.
 */
export function filterModels(
  models: CatalogModel[],
  search: string,
  type?: string | null
): CatalogModel[] {
  const needle = search.trim().toLowerCase();
  return models.filter((model) => {
    if (type && (model.category ?? '') !== type) {
      return false;
    }
    if (!needle) {
      return true;
    }
    return [model.title, model.category, model.authorName]
      .filter((field): field is string => Boolean(field))
      .some((field) => field.toLowerCase().includes(needle));
  });
}
