import { getApp } from '@react-native-firebase/app';
import {
  get,
  getDatabase,
  onValue,
  ref,
  remove,
  serverTimestamp,
  update,
} from '@react-native-firebase/database';

import { generateRoomCode, type Participant, type Room, type RoomCode } from './schema';

/**
 * Transporte de la sesion viva sobre Realtime Database. Etapa 0 solo reparte el
 * `cloudAnchorId` por codigo de sala; `activeStep` ya viaja en el nodo pero no
 * mueve nada en la escena hasta Etapa 3.
 *
 * Realtime Database y no Firestore para esto: la latencia de `onValue` es de
 * decenas de milisegundos y el coste va por ancho de banda, no por lectura. Un
 * `activeStep` que cambia cada pocos segundos frente a 15 alumnos son 15 lecturas
 * facturadas en Firestore y practicamente nada aqui.
 */

/** Con API key, ARCore borra el ancla a las 24 h. Ver docs/SETUP.md. */
const ANCHOR_TTL_MS = 24 * 60 * 60 * 1000;

const db = () => getDatabase(getApp());

const roomRef = (code: RoomCode) => ref(db(), `rooms/${code}`);

export async function createRoom(hostId: string, moduleId: string | null = null): Promise<Room> {
  // Reintenta ante colision de codigo. Con 10^6 combinaciones y unas pocas salas
  // vivas a la vez, la primera casi siempre sirve.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = generateRoomCode();
    const snapshot = await get(roomRef(code));
    if (snapshot.exists()) {
      continue;
    }

    const now = Date.now();
    const room: Room = {
      code,
      hostId,
      cloudAnchorId: null,
      moduleId,
      activeStep: 0,
      createdAt: now,
      anchorExpiresAt: null,
      participants: {},
    };
    await update(roomRef(code), room);
    return room;
  }

  throw new Error('No se pudo reservar un codigo de sala libre.');
}

/**
 * Publica el ancla para el resto de la clase. Es el unico paso que Etapa 0
 * necesita del backend.
 */
export async function publishCloudAnchor(code: RoomCode, cloudAnchorId: string): Promise<void> {
  await update(roomRef(code), {
    cloudAnchorId,
    anchorExpiresAt: Date.now() + ANCHOR_TTL_MS,
  });
}

export async function getRoom(code: RoomCode): Promise<Room | null> {
  const snapshot = await get(roomRef(code));
  return snapshot.exists() ? (snapshot.val() as Room) : null;
}

export async function joinRoom(
  code: RoomCode,
  participantId: string,
  displayName: string
): Promise<Room> {
  const room = await getRoom(code);
  if (!room) {
    throw new Error(`La sala ${code} no existe o ya se cerro.`);
  }

  const participant: Participant = {
    displayName,
    joinedAt: Date.now(),
    resolved: false,
  };
  await update(ref(db(), `rooms/${code}/participants/${participantId}`), participant);

  return room;
}

/**
 * Marca que este participante ya ve el objeto en el sitio correcto. Es la metrica
 * que mide la prueba de campo: cuantos de los presentes resuelven.
 */
export async function markResolved(code: RoomCode, participantId: string): Promise<void> {
  await update(ref(db(), `rooms/${code}/participants/${participantId}`), { resolved: true });
}

export async function setActiveStep(code: RoomCode, activeStep: number): Promise<void> {
  await update(roomRef(code), { activeStep });
}

export async function leaveRoom(code: RoomCode, participantId: string): Promise<void> {
  await remove(ref(db(), `rooms/${code}/participants/${participantId}`));
}

export async function closeRoom(code: RoomCode): Promise<void> {
  await remove(roomRef(code));
}

/** Devuelve la funcion de baja. Llamarla en el cleanup del efecto. */
export function subscribeToRoom(
  code: RoomCode,
  onChange: (room: Room | null) => void
): () => void {
  return onValue(roomRef(code), (snapshot) => {
    onChange(snapshot.exists() ? (snapshot.val() as Room) : null);
  });
}

/** Se exporta para las reglas de escritura; no se usa en Etapa 0. */
export const roomServerTimestamp = serverTimestamp;
