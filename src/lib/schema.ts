/**
 * Esquema de datos de Pivot. Es la fuente de verdad de las formas que cruzan la
 * red; ver docs/DATA-SCHEMA.md para el reparto entre Firestore y Realtime
 * Database y el porque.
 *
 * Etapa 0 solo usa `Room.cloudAnchorId`. El resto se declara ya para que las
 * etapas siguientes no renombren campos con datos en produccion.
 */

//region Realtime Database — la sesion viva

/** Codigo de sala de 6 digitos. Es la clave del nodo en Realtime Database. */
export type RoomCode = string;

export type Participant = {
  displayName: string;
  joinedAt: number;
  /** Si este participante ya resolvio el ancla compartida. */
  resolved: boolean;
};

export type Room = {
  code: RoomCode;
  hostId: string;
  /** null mientras el docente todavia no ha anclado. */
  cloudAnchorId: string | null;
  moduleId: string | null;
  /** Indice en `Module.steps`. Etapa 3 lo conecta a la escena. */
  activeStep: number;
  createdAt: number;
  /** Epoch ms en que caduca el ancla. Con API key: createdAt + 24 h. */
  anchorExpiresAt: number | null;
  participants: Record<string, Participant>;
};

//endregion

//region Firestore — lo persistente

export type UserRole = 'teacher' | 'student';

export type User = {
  displayName: string;
  email: string;
  role: UserRole;
  /** Agrupa por centro educativo. Necesario para el consentimiento institucional. */
  schoolId: string | null;
  /** Consentimiento de ARCore auditable, no solo local. Ver docs/PRIVACY-ARCORE.md. */
  arcoreConsent: {
    acceptedAt: number;
    /** Version del texto aceptado, para saber si hay que volver a preguntar. */
    textVersion: string;
  } | null;
  createdAt: number;
};

export type ModelFormat = 'glb' | 'usdz';

export type Visibility = 'private' | 'school' | 'public';

export type Model = {
  /** Clave que consume `PivotAr.placeModel`. Sin espacios ni acentos. */
  key: string;
  title: string;
  /** Ruta en Firebase Storage, no URL: la URL firmada se pide al descargar. */
  storagePath: string;
  format: ModelFormat;
  sizeBytes: number;
  authorId: string;
  /** Nombre visible del autor. Se copia al crear para no leer dos documentos. */
  authorName: string;
  visibility: Visibility;
  createdAt: number;
  /** Lo que la pantalla de detalle muestra bajo el titulo. */
  description: string | null;
  /** Agrupador libre: "Historia", "Ciencias"... Se muestra como "Name". */
  category: string | null;
  /** Conteo de vertices del glb, para que el profesor prevea si va a ir fluido. */
  vertices: number | null;
  /** Ruta en Storage de la vista previa. null = sin imagen todavia. */
  thumbnailPath: string | null;
};

export type Vector3 = { x: number; y: number; z: number };

export type StepTransform = {
  position?: Vector3;
  rotation?: Vector3;
  scaleToMeters?: number;
};

/** Modo de seguimiento que solicita un modulo para su sesion PivotAR. */
export type ArMode = 'world' | 'surface' | 'depth' | 'image' | 'face' | 'merge_cube';

export type ModuleStep = {
  title: string;
  body: string;
  /** Modelo visible en este paso. null = paso solo de texto. */
  modelKey: string | null;
  transform: StepTransform | null;
  durationSec: number | null;
};

export type Module = {
  title: string;
  subject: string;
  gradeLevel: string;
  authorId: string;
  /** Un modo por modulo; el modelo 3D es independiente del seguimiento. */
  arMode: ArMode;
  /** Orden significativo: el indice es `Room.activeStep`. */
  steps: ModuleStep[];
  visibility: Visibility;
  createdAt: number;
  updatedAt: number;
};

//endregion

export const ROOM_CODE_LENGTH = 6;

/**
 * Codigo de 6 digitos legible en voz alta. No es un secreto: es un identificador
 * efimero para una sala que solo vive una clase. La seguridad real viene de las
 * reglas de Realtime Database, no de adivinar el codigo.
 */
export function generateRoomCode(): RoomCode {
  let code = '';
  for (let i = 0; i < ROOM_CODE_LENGTH; i += 1) {
    code += Math.floor(Math.random() * 10).toString();
  }
  return code;
}

export function isValidRoomCode(value: string): boolean {
  return new RegExp(`^\\d{${ROOM_CODE_LENGTH}}$`).test(value);
}
