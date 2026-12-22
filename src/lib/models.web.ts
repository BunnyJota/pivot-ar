import { SAMPLE_MODELS, type CatalogModel } from './catalog';

export type { CatalogModel } from './catalog';
export { filterModels } from './catalog';

export async function listModels(): Promise<CatalogModel[]> {
  return SAMPLE_MODELS;
}

export async function getModel(id: string): Promise<CatalogModel | null> {
  return SAMPLE_MODELS.find((model) => model.id === id) ?? null;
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

export function toModelKey(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function uploadModel(): Promise<CatalogModel> {
  throw new Error('Uploading models is only available on the Android app.');
}
