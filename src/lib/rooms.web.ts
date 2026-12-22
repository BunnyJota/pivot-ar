import type { Room, RoomCode } from './schema';

const unavailable = () => {
  throw new Error('Classroom rooms run on Android. This is a UI preview in the browser.');
};

export async function createRoom(): Promise<Room> {
  return unavailable();
}

export async function publishCloudAnchor(): Promise<void> {
  return unavailable();
}

export async function getRoom(_code?: RoomCode): Promise<Room | null> {
  return null;
}

export async function joinRoom(): Promise<Room> {
  return unavailable();
}

export async function markResolved(): Promise<void> {
  return unavailable();
}

export async function setActiveStep(): Promise<void> {
  return unavailable();
}

export async function leaveRoom(): Promise<void> {
  return unavailable();
}

export async function closeRoom(): Promise<void> {
  return unavailable();
}

export function subscribeToRoom(_code: RoomCode, onChange: (room: Room | null) => void): () => void {
  onChange(null);
  return () => undefined;
}

export const roomServerTimestamp = () => Date.now();
