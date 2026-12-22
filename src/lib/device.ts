import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

/**
 * El AVD no corre ARCore de verdad: montar `PivotArView` mata el proceso con
 * `FatalException` en `Session.update`. El flujo de Etapa 1 (Library → Pivot)
 * tiene que poder recorrerse igual, sin camara.
 */
export function isAndroidEmulator(): boolean {
  if (Platform.OS !== 'android') {
    return false;
  }

  const constants = Platform.constants as {
    Brand?: string;
    Fingerprint?: string;
    Manufacturer?: string;
    Model?: string;
  };
  const blob = [
    constants.Brand,
    constants.Manufacturer,
    constants.Model,
    constants.Fingerprint,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return /google_sdk|emulator|android sdk|sdk_gphone|goldfish|ranchu|generic_x86/.test(blob);
}

const PARTICIPANT_ID_KEY = 'pivot.participant-id';

/**
 * Identidad provisional del dispositivo, estable entre lanzamientos. Sustituye a
 * un uid de Firebase Auth, que llega en Etapa 1: sin ella no se puede distinguir
 * un participante de otro en `rooms/{code}/participants`.
 */
export async function getParticipantId(): Promise<string> {
  const stored = await AsyncStorage.getItem(PARTICIPANT_ID_KEY);
  if (stored) {
    return stored;
  }
  const id = `dev-${Math.random().toString(36).slice(2, 10)}`;
  await AsyncStorage.setItem(PARTICIPANT_ID_KEY, id);
  return id;
}
