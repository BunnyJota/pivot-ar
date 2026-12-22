import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Aceptar el aviso de privacidad de ARCore es requisito de Google antes del
 * primer host de un Cloud Anchor, no una cortesia. Ver docs/PRIVACY-ARCORE.md.
 *
 * La clave lleva version: si el texto del aviso cambia de forma material, se
 * sube el numero y se vuelve a pedir en lugar de heredar un consentimiento que
 * era sobre otra cosa.
 */
const CONSENT_KEY = 'pivot.arcore-consent.v1';

export const ARCORE_DATA_POLICY_URL = 'https://developers.google.com/ar/data-privacy';

export type ArcoreConsent = {
  acceptedAt: string;
  /** Quien pulso: el docente acepta en nombre de la clase. */
  role: 'teacher' | 'student';
};

export async function getArcoreConsent(): Promise<ArcoreConsent | null> {
  const raw = await AsyncStorage.getItem(CONSENT_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as ArcoreConsent;
  } catch {
    // Un valor corrupto se trata como ausencia de consentimiento, nunca como
    // consentimiento dado.
    await AsyncStorage.removeItem(CONSENT_KEY);
    return null;
  }
}

export async function grantArcoreConsent(role: ArcoreConsent['role']): Promise<ArcoreConsent> {
  const consent: ArcoreConsent = { acceptedAt: new Date().toISOString(), role };
  await AsyncStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
  return consent;
}

export async function revokeArcoreConsent(): Promise<void> {
  await AsyncStorage.removeItem(CONSENT_KEY);
}
