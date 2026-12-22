import { getApps } from '@react-native-firebase/app';

/**
 * Firebase se configura de forma nativa desde google-services.json, que no esta en
 * el repositorio (ver docs/SETUP.md). Un build sin ese fichero compila igual pero
 * arranca sin app por defecto.
 *
 * Todo lo que toque Firestore, Auth o Storage pasa por aqui primero: sin esta
 * comprobacion la app crashea al arrancar en un build sin credenciales, que es
 * exactamente el build que alguien nuevo en el proyecto va a hacer primero.
 */
export function isFirebaseReady(): boolean {
  try {
    return getApps().length > 0;
  } catch {
    return false;
  }
}

/**
 * ID de cliente web de OAuth, necesario para canjear el token de Google por una
 * credencial de Firebase. Sale de la consola de Google Cloud, no del
 * google-services.json, y se inyecta como variable de entorno publica.
 */
export const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? null;
