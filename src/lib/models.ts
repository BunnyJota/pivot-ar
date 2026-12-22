import { getApp } from '@react-native-firebase/app';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  setDoc,
} from '@react-native-firebase/firestore';
import { getDownloadURL, getStorage, putFile, ref } from '@react-native-firebase/storage';

import { SAMPLE_MODELS, type CatalogModel } from './catalog';
import { isFirebaseReady } from './firebase';
import type { Model } from './schema';

export type { CatalogModel } from './catalog';
export { filterModels } from './catalog';

/**
 * Catalogo de modelos 3D. Firestore guarda los metadatos y Storage los binarios;
 * ver docs/DATA-SCHEMA.md.
 *
 * Sin Firebase configurado devuelve el catalogo de muestra en lugar de fallar,
 * para que la app se pueda recorrer completa en un build sin credenciales. Las
 * pantallas reciben `isSample` y lo dicen en la interfaz.
 */

const modelsCollection = () => collection(getFirestore(getApp()), 'models');

async function resolveThumbnail(path: string | null): Promise<string | null> {
  if (!path) {
    return null;
  }
  try {
    return await getDownloadURL(ref(getStorage(getApp()), path));
  } catch {
    // Un thumbnail que no resuelve degrada al placeholder; no rompe la lista.
    return null;
  }
}

async function toCatalogModel(id: string, data: Model): Promise<CatalogModel> {
  const url = await resolveThumbnail(data.thumbnailPath);
  return {
    ...data,
    id,
    thumbnail: url ? { uri: url } : null,
    isSample: false,
  };
}

export async function listModels(): Promise<CatalogModel[]> {
  if (!isFirebaseReady()) {
    return SAMPLE_MODELS;
  }

  const snapshot = await getDocs(query(modelsCollection(), orderBy('createdAt', 'desc')));
  return Promise.all(snapshot.docs.map((entry) => toCatalogModel(entry.id, entry.data() as Model)));
}

export async function getModel(id: string): Promise<CatalogModel | null> {
  if (!isFirebaseReady()) {
    return SAMPLE_MODELS.find((model) => model.id === id) ?? null;
  }

  const snapshot = await getDoc(doc(modelsCollection(), id));
  if (!snapshot.exists()) {
    return null;
  }
  return toCatalogModel(snapshot.id, snapshot.data() as Model);
}

export type UploadInput = {
  localUri: string;
  title: string;
  description: string;
  category: string;
  sizeBytes: number;
  authorId: string;
  authorName: string;
};

/** Convierte un titulo en una clave apta para `PivotAr.placeModel`. */
export function toModelKey(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Sube el binario y registra el metadato. El orden importa: si el registro falla,
 * queda un huerfano en Storage que se puede limpiar, mientras que un documento
 * apuntando a un archivo inexistente rompe la Library de todos.
 */
export async function uploadModel(input: UploadInput): Promise<CatalogModel> {
  if (!isFirebaseReady()) {
    throw new Error(
      'Este build no tiene Firebase configurado, asi que no hay donde subir el archivo. Ver docs/SETUP.md.'
    );
  }

  const key = toModelKey(input.title);
  if (!key) {
    throw new Error('El titulo no produce una clave valida. Usa al menos una letra o numero.');
  }

  const storagePath = `models/${key}-${Date.now()}.glb`;
  await putFile(ref(getStorage(getApp()), storagePath), input.localUri);

  const record: Model = {
    key,
    title: input.title.trim(),
    storagePath,
    format: 'glb',
    sizeBytes: input.sizeBytes,
    authorId: input.authorId,
    authorName: input.authorName,
    visibility: 'private',
    createdAt: Date.now(),
    description: input.description.trim() || null,
    category: input.category.trim() || null,
    vertices: null,
    thumbnailPath: null,
  };

  const reference = doc(modelsCollection());
  await setDoc(reference, record);

  return { ...record, id: reference.id, thumbnail: null, isSample: false };
}
